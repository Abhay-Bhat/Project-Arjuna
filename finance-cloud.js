// Only authenticated ciphertext and random key wrappers cross the vault API.
const PrivateSync = (() => {
  const V = FinanceVault,
    enc = new TextEncoder();
  let sdk, initializing;
  const requireOk = (ok, message) => {
    if (!ok) throw Error(message);
  };
  const unwrap = (raw) =>
    crypto.subtle.importKey("raw", V.raw(raw), "AES-GCM", false, ["encrypt", "decrypt"]);
  const digest = async (s) =>
    Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(s))))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  async function connect(onLock, existingClient) {
    requireOk(cloudConfig.url && cloudConfig.publishableKey, "Supabase is not configured.");
    if (!sdk && existingClient) sdk = existingClient;
    if (!sdk) {
      initializing ??= createCloudClient().catch((e) => {
        initializing = null;
        throw e;
      });
      sdk = await initializing;
    }
    const {
      data: { user },
    } = await sdk.auth.getUser();
    requireOk(
      user?.email_confirmed_at && user.email,
      "Sign in on Home with your confirmed account, then return to Finance.",
    );
    const who = { id: user.id, hash: await digest(user.email.toLowerCase()) };
    const record = await read(who);
    const {
      data: { subscription },
    } = sdk.auth.onAuthStateChange((event, session) => {
      if (
        event === "SIGNED_OUT" ||
        session?.user?.id !== who.id ||
        session?.user?.email !== user.email
      )
        onLock();
    });
    return { who, record, subscription };
  }
  async function read(who) {
    const { data, error } = await sdk
      .from("finance_vaults")
      .select("owner,email_digest,revision,envelope")
      .eq("owner", who.id)
      .maybeSingle();
    requireOk(!error, "Cloud vault unavailable. Check the connection and database setup.");
    requireOk(
      data && data.owner === who.id && data.email_digest === who.hash,
      "No private vault is assigned to this account.",
    );
    return { version: data.revision, current: data.envelope, copies: [], last: Date.now() };
  }
  const aad = (who, box) => "arjuna:finance:2:" + who.hash + ":" + box.tag;
  async function unlock(who, record, password, rescue) {
    const box = record.current,
      tag = aad(who, box);
    const wrap = rescue ? await unwrap(rescue) : await V.derive(password, box.salt);
    const secret = await V.open(
      wrap,
      rescue ? box.rescue : box.login,
      tag + (rescue ? ":recovery" : ":login"),
    );
    const k = { who, key: await unwrap(secret), tag };
    const doc = await decode(k, record);
    return { k, doc };
  }
  // Never persist the recovery secret, password, session or decrypted document.
  // A stored CryptoKey is usable only after the server returns this owner's envelope.
  async function browserKey(who, record, operation = "read", key) {
    const id = who.id + "|" + aad(who, record.current);
    const db = await new Promise((resolve, reject) => {
      const req = indexedDB.open("arjuna-finance-device-v1", 1);
      req.onupgradeneeded = () => req.result.createObjectStore("keys");
      req.onerror = () => reject(req.error);
      req.onsuccess = () => resolve(req.result);
    });
    try {
      return await new Promise((resolve, reject) => {
        const tx = db.transaction("keys", operation === "read" ? "readonly" : "readwrite");
        const store = tx.objectStore("keys");
        const request =
          operation === "save"
            ? store.put({ key, login: record.current.login?.body }, id)
            : operation === "forget"
              ? store.delete(id)
              : store.get(id);
        tx.oncomplete = () => resolve(request.result);
        tx.onabort = () => reject(tx.error);
      });
    } finally {
      db.close();
    }
  }
  async function remembered(who, record) {
    const item = await browserKey(who, record);
    if (!item?.key || item.login !== record.current.login?.body) return null;
    const k = { who, key: item.key, tag: aad(who, record.current), trusted: true };
    return { k, doc: await decode(k, record) };
  }
  const decode = (k, r) => V.open(k.key, r.current.box, k.tag + ":" + r.version);
  function merge(base, local, remote) {
    const result = structuredClone(remote);
    const byId = (rows) => new Map(rows.map((r) => [r.id, r]));
    const b = byId(base.rows),
      l = byId(local.rows),
      r = byId(remote.rows);
    const conflicts = [];
    for (const id of new Set([...b.keys(), ...l.keys()])) {
      const before = b.get(id),
        ours = l.get(id),
        theirs = r.get(id);
      if (same(before, ours) || same(ours, theirs)) continue;
      if (!same(before, theirs)) {
        conflicts.push({ id, ours, theirs });
        continue;
      }
      if (ours) r.set(id, ours);
      else r.delete(id);
    }
    result.rows = [...r.values()];
    for (const field of ["settings", "reminders", "batches"]) {
      if (same(base[field], local[field])) continue;
      if (!same(base[field], remote[field]) && !same(local[field], remote[field]))
        conflicts.push({ field, ours: local[field], theirs: remote[field] });
      else result[field] = local[field];
    }
    result.audit.push(...local.audit.filter((a) => !base.audit.some((x) => x.id === a.id)));
    return { result, conflicts };
  }
  async function save(k, previous, base, next, validate, alive) {
    let record = previous;
    for (let i = 0; i < 4; i++) {
      alive();
      const revision = record.version + 1;
      const envelope = {
        ...record.current,

        box: await V.seal(k.key, next, k.tag + ":" + revision),
      };
      requireOk(
        same(
          await decode(k, { current: envelope, version: revision }),
          JSON.parse(JSON.stringify(next)),
        ),
        "Encryption verification failed.",
      );
      alive();
      const { data, error } = await sdk
        .from("finance_vaults")
        .update({ revision, envelope })
        .eq("owner", k.who.id)
        .eq("revision", record.version)
        .select("revision");
      requireOk(!error, "Cloud save failed. Check your connection and try again.");
      if (data?.length === 1) {
        return {
          record: { version: revision, current: envelope, copies: [], last: Date.now() },
          doc: next,
        };
      }
      record = await read(k.who);
      requireOk(
        record.current.login?.body === previous.current.login?.body,
        "Vault credentials changed. Unlock again.",
      );
      const remote = await decode(k, record);
      const { result, conflicts } = merge(base, next, remote);
      if (conflicts.length) return { conflicts, result, remote, record };
      validate(result.rows, remote, result);
      base = remote;
      next = result;
    }
    throw Error("Vault busy. Retry after the other device finishes.");
  }
  return { connect, read, unlock, decode, save, merge, digest, browserKey, remembered };
})();
if (typeof module !== "undefined") module.exports = PrivateSync;
