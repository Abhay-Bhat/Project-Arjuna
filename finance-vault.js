// Local only. The owner handle and the version are authenticated with the ciphertext.
const FinanceVault = (() => {
  const enc = new TextEncoder(),
    dec = new TextDecoder();
  const bytes = (n) => crypto.getRandomValues(new Uint8Array(n));
  function b64(buffer) {
    const a = new Uint8Array(buffer);
    let s = "";
    for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192));
    return btoa(s);
  }
  function raw(s) {
    return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  }
  async function derive(secret, salt) {
    const base = await crypto.subtle.importKey("raw", enc.encode(secret), "PBKDF2", false, [
      "deriveKey",
    ]);
    return crypto.subtle.deriveKey(
      { name: "PBKDF2", salt: raw(salt), iterations: 600000, hash: "SHA-256" },
      base,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"],
    );
  }
  async function seal(key, data, tag) {
    const iv = bytes(12);
    const body = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv, additionalData: enc.encode(tag) },
      key,
      enc.encode(JSON.stringify(data)),
    );
    return { iv: b64(iv), body: b64(body) };
  }
  async function open(key, box, tag) {
    try {
      return JSON.parse(
        dec.decode(
          await crypto.subtle.decrypt(
            { name: "AES-GCM", iv: raw(box.iv), additionalData: enc.encode(tag) },
            key,
            raw(box.body),
          ),
        ),
      );
    } catch {
      throw Error("Authentication failed or damaged backup. Check your credentials.");
    }
  }
  async function keys(owner, password, phrase, header) {
    if (!owner || password.length < 12 || phrase.length < 12 || password === phrase)
      throw Error("Use two distinct secrets of at least 12 characters.");
    const salt = header?.salt || b64(bytes(16));
    const login = await derive(password, salt);
    const token = header ? await open(login, header.check, "login:" + owner) : b64(bytes(32));
    const check = header?.check || (await seal(login, token, "login:" + owner));
    const key = await derive(phrase + ":" + token, salt);
    return { owner, key, salt, check };
  }
  const identity = async (user, name) =>
    b64(
      await crypto.subtle.digest(
        "SHA-256",
        enc.encode(JSON.stringify([user || "local", name.trim().toLowerCase()])),
      ),
    );
  async function pack(k, doc, version, purpose = "vault") {
    const { owner, salt, check, key } = k;
    return {
      schema: 1,
      owner,
      salt,
      check,
      version,
      purpose,
      ...(await seal(key, doc, [owner, version, purpose, 1].join(":"))),
    };
  }
  async function unpack(k, file, purpose = "vault") {
    if (file.schema !== 1 || file.owner !== k.owner || file.purpose !== purpose)
      throw Error("Wrong profile or file type.");
    return open(k.key, file, [file.owner, file.version, purpose, 1].join(":"));
  }
  function connect(name, create = false) {
    return new Promise((ok, fail) => {
      const req = indexedDB.open(name);
      req.onupgradeneeded = () => {
        if (!create) {
          req.transaction.abort();
          return;
        }
        req.result.createObjectStore("sealed");
      };
      req.onsuccess = () => ok(req.result);
      req.onerror = () => fail(Error("Could not open local records."));
    });
  }
  const name = "arjuna-private-finance-v1";
  async function list() {
    if (!indexedDB.databases)
      throw Error("Use a current desktop browser with IndexedDB database enumeration.");
    return (await indexedDB.databases()).map((d) => d.name);
  }
  async function read(owner) {
    if (!(await list()).includes(name)) return null;
    const db = await connect(name);
    try {
      return await new Promise((ok, fail) => {
        const r = db.transaction("sealed").objectStore("sealed").get(owner);
        r.onsuccess = () => ok(r.result || null);
        r.onerror = () => fail(r.error);
      });
    } finally {
      db.close();
    }
  }
  async function capture() {
    const snapshot = {
      created: new Date().toISOString(),
      theme: localStorage.getItem("arjuna-theme"),
      stores: {},
    };
    const existing = await list();
    for (const id of [
      "arjuna-skillforge-2027",
      "skillforge-learning",
      "arjuna-certifications",
      "arjuna-mission",
    ]) {
      if (!existing.includes(id)) continue;
      const db = await connect(id);
      try {
        const names = Array.from(db.objectStoreNames);
        const tx = db.transaction(names);
        snapshot.stores[id] = Object.fromEntries(
          await Promise.all(
            names.map(
              (s) =>
                new Promise((ok, fail) => {
                  const r = tx.objectStore(s).getAll();
                  r.onsuccess = () => ok([s, r.result]);
                  r.onerror = () => fail(r.error);
                }),
            ),
          ),
        );
      } finally {
        db.close();
      }
    }
    return snapshot;
  }
  async function verifyBeforeCreate(k, file) {
    const restored = await unpack(k, file, "baseline");
    const current = await capture();
    if (
      JSON.stringify(restored.stores) !== JSON.stringify(current.stores) ||
      restored.theme !== current.theme
    )
      throw Error("The workspace changed. Make a new baseline backup.");
    // Isolated restore of the serialized object stores, never replay into the real profile.
    for (const tables of Object.values(restored.stores))
      for (const [table, rows] of Object.entries(tables)) {
        const index = new Map(
          rows.map((r) => [
            JSON.stringify(table === "history" ? [r.id, r.version] : r.id),
            structuredClone(r),
          ]),
        );
        if (
          index.size !== rows.length ||
          JSON.stringify([...index.values()]) !== JSON.stringify(rows)
        )
          throw Error("Baseline recovery failed.");
      }
    return restored;
  }
  async function commit(k, doc, prior, options = {}) {
    const version = (prior?.version || 0) + 1;
    if (!prior) await verifyBeforeCreate(k, options.baseline);
    const file = await pack(k, doc, version);
    if (JSON.stringify(await unpack(k, file)) !== JSON.stringify(doc))
      throw Error("Round-trip check failed.");
    if (file.body.length > 24000000) throw Error("Vault exceeds the local size limit.");
    const db = await connect(name, true);
    try {
      return await new Promise((ok, fail) => {
        const tx = db.transaction("sealed", "readwrite"),
          store = tx.objectStore("sealed"),
          req = store.get(k.owner);
        req.onsuccess = () => {
          const old = req.result;
          if ((old?.current?.iv || null) !== (prior?.current?.iv || null)) {
            tx.abort();
            return;
          }
          const now = Date.now(),
            last = old?.last || 0;
          const due = now - last >= 86400000 || options.snapshot;
          const copies = options.rotate ? [] : old?.copies || [];
          const record = {
            version,
            current: file,
            last: due ? now : last,
            copies: due
              ? [options.snapshot && old && !options.rotate ? old.current : file, ...copies].slice(
                  0,
                  7,
                )
              : copies,
          };
          store.put(record, k.owner);
          tx.oncomplete = () => ok(record);
        };
        tx.onabort = () =>
          fail(Error("Save failed or a newer revision exists. Lock and reopen before retrying."));
      });
    } finally {
      db.close();
    }
  }
  async function remove(k, prior) {
    const db = await connect(name);
    try {
      await new Promise((ok, fail) => {
        const tx = db.transaction("sealed", "readwrite"),
          s = tx.objectStore("sealed"),
          r = s.get(k.owner);
        r.onsuccess = () => {
          if (r.result?.current.iv !== prior.current.iv) tx.abort();
          else s.delete(k.owner);
        };
        tx.oncomplete = ok;
        tx.onabort = () => fail(Error("Vault changed. Reopen first."));
      });
    } finally {
      db.close();
    }
  }
  return {
    identity,
    keys,
    pack,
    unpack,
    capture,
    read,
    commit,
    remove,
    verifyBeforeCreate,
    b64,
    raw,
    derive, seal, open, bytes,
  };
})();
if (typeof module !== "undefined") module.exports = FinanceVault;
