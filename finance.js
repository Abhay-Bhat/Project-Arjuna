const Finance = (() => {
  const M = Money,
    V = FinanceVault,
    S = FinanceSchema,
    P = Planning,
    F = FinanceFiles;
  const { decimal: D, text: T, known, requireValue: check, active } = M;
  const e = escapeText,
    main = document.querySelector("main"),
    q = (s, root = document) => root.querySelector(s);
  const day = () =>
    new Intl.DateTimeFormat("sv-SE", { timeZone: doc?.settings.zone || "Asia/Dubai" }).format(
      new Date(),
    );
  const pick = (name, label, list, v = "", required = false) =>
    "<label>" +
    e(label) +
    '<select name="' +
    name +
    '" ' +
    (required ? "required" : "") +
    ">" +
    list
      .map((x) => {
        const [key, t] = Array.isArray(x) ? x : [x, x];
        return (
          '<option value="' +
          e(key) +
          '" ' +
          (v === key ? "selected" : "") +
          ">" +
          e(t) +
          "</option>"
        );
      })
      .join("") +
    "</select></label>";
  const input = (k, l, v = "", type = "text", attrs = "") =>
    "<label>" +
    e(l) +
    '<input name="' +
    k +
    '" type="' +
    type +
    '" value="' +
    e(v) +
    '" ' +
    attrs +
    "></label>";
  const button = (a, t, v = "", primary = false) =>
    '<button type="button" data-fin="' +
    a +
    '" data-key="' +
    e(v) +
    '" ' +
    (primary ? 'class="primary"' : "") +
    ">" +
    e(t) +
    "</button>";
  const note = (t) => '<p class="fnote">' + e(t) + "</p>";
  const panel = (t, body) => '<section class="fpanel"><h2>' + e(t) + "</h2>" + body + "</section>";
  const deltaTone = (value) =>
    masked || !known(value) || D(T(value, 2)) === 0n ? "" : value > 0n ? "up" : "down";
  const tile = (title, value, hint = "", delta = null) =>
    '<div class="ftile' +
    (deltaTone(delta) ? " " + deltaTone(delta) : "") +
    '"><small>' +
    (identities.has(title) ? emblem(title, false) : "") +
    e(title) +
    "</small><strong>" +
    e(value) +
    "</strong>" +
    note(hint) +
    "</div>";
  const tiles = (...xs) => '<div class="ftiles">' + xs.join("") + "</div>";
  const tools = (...xs) => '<div class="actions">' + xs.join("") + "</div>";
  const table = (titles, rows) =>
    '<div class="fscroll" tabindex="0" role="region" aria-label="' +
    e(titles[0]) +
    ' records"><table><thead><tr>' +
    titles.map((h) => '<th scope="col">' + e(h) + "</th>").join("") +
    "</tr></thead><tbody>" +
    rows.map((r) => "<tr>" + r.map((c) => "<td>" + c + "</td>").join("") + "</tr>").join("") +
    "</tbody></table></div>";
  const amount = (v, c = doc.settings.base) =>
    !known(v)
      ? "Unknown"
      : masked
        ? "•••• " + c
        : c + " " + T(v, 2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const show = (v) => (!known(v) ? "Unknown" : masked ? "••••" : String(v));
  const uuid = () => crypto.randomUUID(),
    stamp = () => new Date().toISOString();
  let doc,
    key,
    prior,
    epoch = 0,
    masked = true,
    tab = "Summary",
    asof = "",
    period = "Monthly",
    sort = "Newest",
    filter = "",
    pageNo = 0,
    timer,
    scheduler,
    channel,
    busy = false;
  // Committed documents are replaced, never mutated in-place by the editor.
  const indexes = new WeakMap();
  function liveIndex() {
    if (!indexes.has(doc)) {
      const list = active(doc.rows);
      indexes.set(doc, { list, byId: new Map(list.map((r) => [r.id, r])) });
    }
    return indexes.get(doc);
  }
  const rows = () => liveIndex().list;
  const find = (id) => liveIndex().byId.get(id);
  const hiddenAccountRow = (r) =>
    r.archivedAt || (r.kind === "Recurring" && find(r.account)?.archivedAt);
  const of = (k) => rows().filter((r) => r.kind === k && !hiddenAccountRow(r));
  const accountName = (id) => {
    const a = find(id);
    return a?.archivedAt ? a.label + " (deleted)" : a?.label;
  };
  const sources = [
    [
      "India",
      "Income tax transition · review tax year",
      "2026-04-01",
      "https://www.incometaxindia.gov.in/documents/81799/11848482/Updated-FQAs-on-Interplay%26Transitions.pdf#page=90",
    ],
    [
      "India",
      "RBI deposits and accounts · consolidated 2026-09-02",
      null,
      "https://www.rbi.org.in/Scripts/BS_ViewMasDirections.aspx?id=10198",
    ],
    [
      "UAE",
      "FTA tax certificate service · procedural reference",
      null,
      "https://www.tax.gov.ae/en/services/issuance.of.tax.certificates.aspx",
    ],
  ];
  function empty() {
    return {
      schema: 1,
      settings: {
        base: "AED",
        zone: "Asia/Dubai",
        stale: 31,
        widgets: ["Position", "Cash flow", "Goals", "Alerts"],
        daily: true,
      },
      rows: sources.map(([jurisdiction, label, effective, url]) => ({
        id: uuid(),
        kind: "Rule",
        date: "2026-12-26",
        currency: "AED",
        version: 1,
        created: stamp(),
        label,
        jurisdiction,
        effective,
        url,
        status: "Pending",
        source: "Official source registry",
        checked: "2026-12-26",
        approval: "Pending",
      })),
      audit: [],
      batches: [],
    };
  }
  function send(name, data) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      data instanceof Blob
        ? data
        : new Blob([typeof data === "string" ? data : JSON.stringify(data)]),
    );
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  }
  function fail(err) {
    const msg =
      err instanceof SyntaxError ? "Invalid file format." : err.message || "Operation failed.";
    if (dialog.open && q("#error")) q("#error").textContent = msg;
    else notify(msg);
  }
  const file = (name, label, accept, mandatory = true) =>
    input(name, label, "", "file", 'accept="' + accept + '" ' + (mandatory ? "required" : ""));
  async function json(f) {
    check(f?.size > 0 && f.size < 36000000, "Select a file below 36 MB.");
    return JSON.parse(await f.text());
  }
  function form(title, body, ok, caption = "Save") {
    modal(
      title,
      '<form class="fform" autocomplete="off">' +
        body +
        '<button class="primary">' +
        e(caption) +
        "</button></form>",
    );
    const f = q("form", dialog),
      token = epoch;
    f.onsubmit = async (ev) => {
      ev.preventDefault();
      const submit = q(".primary", f);
      submit.disabled = true;
      try {
        check(token === epoch, "Session changed. Reopen the form.");
        const fd = new FormData(f);
        await ok(Object.fromEntries(fd), fd);
        if (f.isConnected) dialog.close();
      } catch (err) {
        if (epoch === token) fail(err);
      } finally {
        submit.disabled = false;
      }
    };
  }
  function preflight(items) {
    check(Array.isArray(items) && items.length <= 20000, "Invalid vault size.");
    M.validate(items);
    const live = active(items);
    for (const r of live) {
      S.normalize(r);
      if (r.kind === "Trade")
        check(
          r.currency === live.find((x) => x.id === r.account)?.currency,
          "Trade currency must match.",
        );
      for (const [field, kinds] of Object.entries(S.refs))
        if (r[field])
          check(kinds.includes(live.find((x) => x.id === r[field])?.kind), "Invalid dependency.");
    }
    P.travel(
      live.filter((r) => r.kind === "Travel" && r.country === "India"),
      2026,
      true,
    );
  }
  function revise(row, old) {
    const clean = S.normalize(row);
    if (row.kind === "Entry" && old && clean.status === "Posted") {
      if (old.status !== "Posted") clean.postedAt = stamp();
      else if (old.postedAt) clean.postedAt = old.postedAt;
    }
    if (old?.balanceAt && row.kind === "Snapshot") clean.balanceAt = old.balanceAt;
    const now = stamp();
    return {
      ...clean,
      id: old?.id || uuid(),
      version: (old?.version || 0) + 1,
      created: old?.created || now,
      changed: now,
      seed: old?.seed,
      batch: old?.batch,
      attachment: row.attachment || old?.attachment,
      history: old
        ? [...(old.history || []), { ...old, history: undefined, attachment: undefined }]
        : [],
    };
  }
  let subscription,
    cloudTimer,
    refreshing = false;
  async function openPrivate() {
    const token = epoch;
    if (!localStorage.getItem(authKey))
      return modal(
        "Sign in first",
        note("Sign in to your verified account on Home, then come back to Finance.") +
          '<a href="./index.html">Open Home</a>',
      );
    notify("Checking the signed-in account…");
    const conn = await PrivateSync.connect(() => {
      if (epoch === token) lock();
    });
    if (token !== epoch || key) {
      conn.subscription.unsubscribe();
      return;
    }
    subscription?.unsubscribe();
    subscription = conn.subscription;
    const { record, who } = conn;
    const cached = await PrivateSync.remembered(who, record).catch(() => null);
    session(token);
    if (cached) {
      preflight(cached.doc.rows);
      start(cached.k, record, cached.doc);
      notify("Portfolio revealed");
      return;
    }
    function pair(useFile) {
      form(
        "Connect this browser",
        note(
          "Your account is verified. Unlock your encrypted portfolio once on this browser. Only trust a private device.",
        ) +
          (useFile
            ? file("rescue", "Select Wallet.recovery.key", ".key")
            : input(
                "secret",
                "Existing Finance password",
                "",
                "password",
                'required autocomplete="current-password"',
              )) +
          (record.current.login
            ? '<button type="button" id="switchMethod">' +
              (useFile ? "Use existing password" : "Use recovery key") +
              "</button>"
            : "") +
          '<label><input name="trust" type="checkbox"> Trust this browser for future visits</label>' +
          note(
            "This saves a non-exportable key in this browser. Anyone using your signed-in browser can reveal values. Forget this browser to remove the key.",
          ),
        async (v) => {
          if (useFile)
            check(v.rescue?.size > 0 && v.rescue.size < 128, "Choose your recovery key file.");
          const { k, doc: value } = await PrivateSync.unlock(
            who,
            record,
            v.secret,
            useFile ? (await v.rescue.text()).trim() : null,
          );
          session(token);
          preflight(value.rows);
          if (v.trust) {
            await PrivateSync.browserKey(who, record, "save", k.key);
            session(token);
            k.trusted = true;
          }
          start(k, record, value);
          notify("Portfolio revealed");
        },
        "Reveal portfolio",
      );
      if (record.current.login) q("#switchMethod").onclick = () => pair(!useFile);
    }
    pair(!record.current.login);
  }
  function syncLabel(online = navigator.onLine) {
    return online ? "Synced · v" + prior.version : "Sync paused · check connection";
  }
  function connectionStatus(online) {
    const badge = q("#wallet-sync");
    if (badge && key?.who) badge.textContent = syncLabel(online);
  }
  async function syncRead(manual = false) {
    if (!key?.who) return;
    if (busy || dialog.open || refreshing || document.hidden) {
      if (manual)
        notify(refreshing ? "Already checking for updates." : "Finish your edit before syncing.");
      return;
    }
    const token = epoch,
      k = key,
      version = prior.version;
    refreshing = true;
    const control = q('[data-fin="syncNow"]');
    if (control && manual) {
      control.disabled = true;
      control.textContent = "Checking…";
    }
    const canApply = () =>
      token === epoch && key === k && !busy && !dialog.open && version === prior.version;
    try {
      const remote = await PrivateSync.read(k.who);
      if (!canApply()) {
        if (manual && token === epoch) notify("View changed. Sync again after editing.");
        return;
      }
      check(remote.version >= version, "Server revision is older. No changes applied.");
      if (
        remote.current.login?.body !== prior.current.login?.body ||
        remote.current.tag !== prior.current.tag
      ) {
        lock();
        notify("Credentials changed. Reveal the wallet again.");
        return;
      }
      if (remote.version === version && !manual) {
        connectionStatus(true);
        return;
      }
      const fresh = await PrivateSync.decode(k, remote);
      if (!canApply()) {
        if (manual && token === epoch) notify("View changed. Sync again after editing.");
        return;
      }
      preflight(fresh.rows);
      doc = fresh;
      prior = remote;
      render();
      if (manual)
        notify(
          (remote.version === version ? "Already up to date" : "Latest changes loaded") +
            " · v" +
            remote.version +
            " · totals as of " +
            asof,
        );
    } catch (err) {
      if (token === epoch) {
        connectionStatus(false);
        if (manual)
          throw Error(
            "Sync failed. Your current view was kept. Check your connection and sign-in, then retry.",
          );
      }
      throw err;
    } finally {
      refreshing = false;
      if (control?.isConnected && manual) {
        control.disabled = false;
        control.textContent = "Sync now";
      }
    }
  }
  async function cloudSave(next, token, base = doc, ref = prior) {
    const out = await PrivateSync.save(
      key,
      ref,
      base,
      next,
      (items, b, a) => {
        preflight(items);
        checkClosed(b, a);
      },
      () => session(token),
    );
    session(token);
    if (out.conflicts) {
      const explain = (x) =>
        !x
          ? "Removed"
          : masked
            ? "Masked"
            : JSON.stringify(x, (n, v) =>
                ["history", "attachment", "seed"].includes(n) ? undefined : v,
              );
      form(
        "Edits on another device",
        note(
          "Review both versions. Choose which one to keep for each conflict. Closing discards the unsaved edit.",
        ) +
          out.conflicts
            .map(({ ours, theirs }, i) =>
              panel(
                "Conflict " + (i + 1),
                note("This device · " + explain(ours)) +
                  note("Saved · " + explain(theirs)) +
                  pick(
                    "choice" + i,
                    "Keep",
                    [
                      ["", "Choose…"],
                      ["mine", "This device"],
                      ["remote", "Saved version"],
                    ],
                    "",
                    true,
                  ),
              ),
            )
            .join(""),
        async (v) => {
          const merged = structuredClone(out.result);
          out.conflicts.forEach(({ id, field, ours, theirs }, i) => {
            if (v["choice" + i] !== "mine") return;
            if (field) merged[field] = ours;
            else {
              merged.rows = merged.rows.filter((r) => r.id !== id);
              if (ours)
                merged.rows.push(
                  theirs
                    ? {
                        ...ours,
                        version: theirs.version + 1,
                        history: [
                          ...(ours.history || []),
                          { ...theirs, history: undefined, attachment: undefined },
                        ],
                      }
                    : ours,
                );
            }
          });
          preflight(merged.rows);
          checkClosed(out.remote, merged);
          merged.audit.push({
            at: stamp(),
            id: uuid(),
            action: "Conflict reviewed",
            version: out.record.version + 1,
          });
          await cloudSave(merged, token, out.remote, out.record);
        },
        "Save choices",
      );
      return;
    }
    doc = out.doc;
    prior = out.record;
    render();
    notify("Encrypted and synced");
  }
  function checkClosed(before, after) {
    for (const month of before.settings.closed || []) {
      const frozen = (d) =>
        d.rows
          .filter((r) => r.kind === "Entry" && r.date.startsWith(month))
          .sort((a, b) => a.id.localeCompare(b.id));
      check(
        JSON.stringify(frozen(before)) === JSON.stringify(frozen(after)),
        "Reopen " + month + " in Daily wallet before changing its transactions.",
      );
    }
  }
  async function change(action, fn, options = {}) {
    check(key && doc && !busy, "Finish the current save first.");
    busy = true;
    const generation = epoch;
    try {
      const next = structuredClone(doc);
      fn(next);
      checkClosed(doc, next);
      preflight(next.rows);
      next.audit.push({ id: uuid(), at: stamp(), action, version: prior.version + 1 });
      if (key.who) return await cloudSave(next, generation);
      const saved = await V.commit(key, next, prior, options);
      if (epoch !== generation) return;
      prior = saved;
      doc = next;
      render();
      notify("Saved locally");
      channel?.postMessage("refresh");
    } finally {
      busy = false;
    }
  }
  function lock() {
    allTransactions = true;
    epoch++;
    subscription?.unsubscribe();
    subscription = null;
    clearInterval(cloudTimer);
    totalsCache = null;
    key = prior = doc = null;
    masked = true;
    filter = "";
    pageNo = 0;
    tab = "Summary";
    region = "All";
    range = "Month";
    fromDate = "";
    quoteMessage = "";
    clearTimeout(timer);
    clearInterval(scheduler);
    dialog.close();
    dialog.replaceChildren();
    document.querySelector("output").hidden = true;
    document.querySelector("output").textContent = "";
    if (document.body.dataset.page === "financials") render();
  }
  function touch() {
    clearTimeout(timer);
    if (key) timer = setTimeout(lock, 300000);
  }
  function start(k, record, value) {
    key = k;
    prior = record;
    doc = value;
    masked = !k.who;
    if (k.who) tab = "Wallet";
    asof = day();
    touch();
    if (doc.reminders && window.Notification?.permission === "granted" && warnings().length) {
      try {
        new Notification("Personal Mission Control", {
          body: "You have items to review.",
          tag: "review",
        });
      } catch {
        /* In-app inbox remains available. */
      }
    }
    if (k.who) {
      cloudTimer = setInterval(
        () =>
          syncRead().catch(() => {
            if (key?.who) notify("Cloud unavailable. Reconnect before saving.");
          }),
        20000,
      );
      render();
      return;
    }
    scheduler = setInterval(() => {
      if (doc?.settings.daily && Date.now() - prior.last >= 86400000 && !busy)
        change("Scheduled backup", () => {}, { snapshot: true }).catch(fail);
    }, 60000);
    render();
  }
  const credentials = () =>
    input("name", "Local profile name", "", "text", 'required maxlength="60"') +
    input(
      "password",
      "Local login password",
      "",
      "password",
      'minlength="12" required autocomplete="off"',
    ) +
    input(
      "phrase",
      "Separate Finance passphrase",
      "",
      "password",
      'minlength="12" required autocomplete="off"',
    );
  function session(token) {
    check(token === epoch, "Session expired.");
  }
  function authenticate(mode) {
    if (subscription) {
      lock();
    }
    check(!configured || state.account, "Sign in before opening a vault.");
    const token = epoch;
    form(
      mode === "create"
        ? "Set up a local vault"
        : mode === "restore"
          ? "Recover a profile"
          : "Unlock Finance",
      note(
        "Two different secrets, 12 characters or more. Use a password manager. Lost secrets cannot be reset.",
      ) +
        credentials() +
        (mode === "restore" ? file("backup", "Encrypted Finance backup", ".vault") : ""),
      async (v) => {
        check(v.name.trim(), "Choose a profile.");
        const owner = await V.identity(state.account?.id, v.name);
        const saved = await V.read(owner);
        session(token);
        if (mode === "login") {
          check(saved, "Profile unavailable on this device.");
          const k = await V.keys(owner, v.password, v.phrase, saved.current);
          const value = await V.unpack(k, saved.current);
          session(token);
          preflight(value.rows);
          start(k, saved, value);
          setTimeout(() => {
            if (key === k) updateQuotes().catch(fail);
          }, 0);
          return;
        }
        check(!saved, "Profile exists. Unlock it to review a restore.");
        const copy = mode === "restore" ? await json(v.backup) : null;
        const k = await V.keys(owner, v.password, v.phrase, copy);
        const initial = copy ? await V.unpack(k, copy) : empty();
        preflight(initial.rows);
        const baseline = await V.pack(k, await V.capture(), 0, "baseline");
        session(token);
        send("workspace-before-finance.vault", baseline);
        form(
          "Verify your backup",
          note(
            "Store the downloaded file privately. Select it again to compare the recovered local records with their originals. Existing study records will not be changed.",
          ) + file("file", "Workspace backup", ".vault"),
          async (v) => {
            const savedCopy = await json(v.file);
            session(token);
            check(savedCopy.iv === baseline.iv, "Choose the newly downloaded backup.");
            const record = await V.commit(k, initial, null, { baseline: savedCopy });
            session(token);
            start(k, record, initial);
          },
          "Verify and open",
        );
      },
      mode === "login" ? "Unlock" : "Create encrypted workspace backup",
    );
  }
  function restore(copy) {
    const token = epoch;
    form(
      "Restore checkpoint",
      note(
        "Use the credentials active when this copy was saved. Recovery requires the same profile. The previous version stays in encrypted history.",
      ) +
        input("password", "Original login", "", "password", "required") +
        input("phrase", "Original Finance phrase", "", "password", "required") +
        (copy ? "" : file("backup", "Encrypted backup", ".vault")),
      async (v) => {
        const envelope = copy || (await json(v.backup));
        const k = await V.keys(key.owner, v.password, v.phrase, envelope);
        const recovered = await V.unpack(k, envelope);
        session(token);
        preflight(recovered.rows);
        form(
          "Review recovery",
          note(
            "Verified " +
              recovered.rows.length +
              " records. Restore this version? A recovery copy of the current version will be retained.",
          ),
          () => change("Approved restore", (d) => Object.assign(d, recovered), { snapshot: true }),
          "Restore verified copy",
        );
      },
      "Verify",
    );
  }
  function rotate() {
    const token = epoch;
    form(
      "Change both secrets",
      note(
        "Keep older credentials with your older backups. A new encrypted backup will download.",
      ) +
        input("password", "New login password", "", "password", "required") +
        input("phrase", "New Finance phrase", "", "password", "required"),
      async (v) => {
        const k = await V.keys(key.owner, v.password, v.phrase);
        session(token);
        check(!busy, "Wait for the active write.");
        busy = true;
        try {
          const next = structuredClone(doc);
          next.audit.push({ id: uuid(), at: stamp(), action: "Key rotation" });
          const saved = await V.commit(k, next, prior, { rotate: true, snapshot: true });
          session(token);
          key = k;
          prior = saved;
          doc = next;
          send("rotated.vault", saved.current);
          channel?.postMessage("refresh");
          render();
        } finally {
          busy = false;
        }
      },
    );
  }
  function field(k, name, v) {
    const label =
        name === "costBasis" && ["PPF", "EPF"].includes(k)
          ? "Total paid in before tracked transfers"
          : name === "contribution"
            ? "Contribution (deposits only)"
            : S.title(k, name),
      x = v[name] ?? "";
    if (k === "Entry" && ["category", "subcategory", "method"].includes(name))
      return suggest(
        name,
        label,
        name === "category" ? categories : name === "subcategory" ? subcategories : [],
        x,
      );
    if (name === "currency") return pick(name, label, ["AED", "INR"], x || doc.settings.base);
    if (name === "status") return pick(name, label, S.stat(k), x);
    if (name === "date") return input(name, "As of / event date", x || day(), "date", "required");
    if (S.dates.includes(name)) return input(name, label, x, "date");
    if (S.refs[name]) {
      const choices = rows().filter(
        (r) =>
          (!hiddenAccountRow(r) || (k === "Entry" && r.id === x)) &&
          S.refs[name].includes(r.kind) &&
          (!(k === "Entry" && name === "account") || ["Account", "Card"].includes(r.kind)) &&
          r.id !== v.id &&
          (!["lot"].includes(name) || r.action === "Buy"),
      );
      return pick(
        name,
        label,
        [["", "Choose…"], ...choices.map((r) => [r.id, r.label + " · " + r.currency])],
        x,
      );
    }
    if (S.choices[name])
      return pick(name, label, [["", "Unspecified"], ...S.choices[name].map((t) => [t, t])], x);
    return input(
      name,
      label,
      x || (name === "source" ? "Manual" : ""),
      name === "url" ? "url" : "text",
      S.numbers.includes(name)
        ? 'inputmode="decimal" placeholder="Unknown"'
        : name === "label" || name === "source"
          ? "required"
          : "maxlength=600",
    );
  }
  const simpleNames = {
    Account: "Bank accounts",
    Snapshot: "Balances",
    Entry: "Transactions",
    Budget: "Budget",
    FX: "Exchange rates",
  };
  const help = {
    Account:
      "Give the account a nickname such as Salary account. Choose the currency on your statement. Leave out account numbers.",
    Snapshot:
      "Enter the balance shown by your bank on this date. This is a total, not money earned. Skip this step if you don’t know the balance.",
    Entry:
      "Record one payment you made or money you received. Choose the account and enter a positive amount. For transfers or card repayments, use the full form.",
    Budget:
      "Enter one amount you expect to earn or spend each month, such as rent. This is a plan and won’t record a payment.",
    FX: "Enter how many Indian rupees one UAE dirham buys on the selected date. Use a quote you trust.",
  };
  const sectionHelp = {
    ...help,
    Employment:
      "Keep your salary package, allowances and notice period here. Record each salary payment under Transactions.",
    Dependency:
      "Link two items that rely on each other, such as a card secured by a deposit. Skip this if nothing is linked.",
    Recurring:
      "Set up a repeating item such as rent. Confirm each occurrence when it happens so it can become a transaction.",
    Reconciliation:
      "Check your records against a bank statement. Enter the statement dates, opening balance and closing balance to find differences.",
    Remittance:
      "Keep the sending amount, received amount and fees for money sent abroad. Use Transactions → Full form for the actual transfer between accounts.",
    Card: "Add a credit card once with its limit, billing cycle and due date. Use only the last four digits for identification.",
    Statement:
      "Track one credit card bill at a time. Enter the amount billed, minimum due, due date and amount paid as available.",
    Loan: "Estimate loan payments using the principal, annual interest rate and term in months. Add any planned extra payment.",
    FD: "For a fixed deposit, copy the principal, rate, compounding terms and maturity date from the deposit receipt.",
    PPF: "Track a Public Provident Fund account. Use the annual statement for the opening balance, contributions and maturity date.",
    EPF: "Track an Employees’ Provident Fund account, employer, service dates and pension or transfer details.",
    Equity:
      "List individual shares you hold. Use Trade for purchases and sales, and Balances → Full form for a dated market value.",
    Fund: "Register a mutual fund and any scheduled contributions. Add individual purchases and sales under Trade.",
    International:
      "Record overseas investments, broker and country details for later review. Skip this if you only invest domestically.",
    Gold: "Estimate resale value from weight, purity, pure gold price and resale costs. Use the same weight unit for the price and quantity.",
    Property: "List land or buildings you own. For a future purchase, start with Goal instead.",
    "Other asset":
      "Use this for valuables outside the listed categories. Enter an actual valuation under Balances → Full form when you know it.",
    Trade:
      "Record a purchase, sale or distribution for an investment you already added. Copy quantities, prices and fees from your broker.",
    IPS: "Write an investment policy statement. Set your preferred investment mix and how far it can drift before you review it.",
    Exposure:
      "Record how much of an investment is tied to one issuer. Use this to spot overlap between funds.",
    Goal: "Describe something you are saving for. Enter a target amount and deadline. Add a minimum or stretch amount if helpful.",
    Allocation:
      "Set aside part of an eligible asset for a goal. Add the goal and balance first. Approval reserves the amount in your plan without moving money.",
    Scenario:
      "Try a what-if plan, such as a change in salary or a career break. Assumptions here do not change your actual balances.",
    Commitment:
      "Track an upcoming cost such as an exam fee. Mark whether your budget already includes it to avoid counting it twice.",
    Gate: "List a condition you want to meet before a decision, such as having enough savings for a break. Record evidence when you check it.",
    Decision: "Keep a record of a choice, why you made it and when to revisit it.",
    Policy:
      "Copy the cover, premium, payment dates and exclusions from an insurance policy. Leave uncertain cover blank.",
    Rider:
      "Add optional insurance cover attached to an existing policy, including its extra premium and expiry date.",
    Nominee:
      "Track whose nomination you need to verify. This record does not change a nomination with your provider.",
    Travel:
      "Record the country and dates of a stay for day counting. Keep travel evidence for a professional residency review.",
    Tax: "Collect income, tax withheld and refunds by financial year for your adviser. This does not file a return.",
    Rule: "Save an official source, when it applies and when you checked it. Record professional confirmation separately.",
    Compliance:
      "Track paperwork or reviews with a deadline, such as updating account details. Add supporting evidence when available.",
    Document:
      "Keep a reference or a small PDF or image with an expiry date. Avoid uploading credentials or full identity numbers.",
    Review: "Schedule a regular financial checkup and record what you reviewed.",
    Reminder: "Add a one-off due date you want to see in your review inbox.",
    Journal: "Write a note about a financial event or lesson without changing balances.",
    Summary:
      "Start here to see your totals and the next suggested step. Open detailed planning only when you need it.",
    Reports:
      "Review a period or export a copy for yourself or an adviser. Keep exported files private.",
    Settings:
      "Choose currency and dashboard preferences, load your private plan, manage backups or change your secrets.",
    Trash: "Restore deleted records or remove them permanently from the current vault.",
  };
  const sectionName = (k) =>
    simpleNames[k] ||
    {
      Summary: "Overview",
      FD: "Fixed deposits (FD)",
      IPS: "Investment policy (IPS)",
      Gate: "Readiness checks",
      Entry: "Transactions",
    }[k] ||
    k;
  function directory() {
    const sections = {
      "Everyday money": ["Summary", ...Object.keys(simpleNames)],
      ...S.groups,
      "Manage your data": ["Reports", "Settings", "Trash"],
    };
    return panel(
      "Where should I enter this?",
      note(
        "Start with Bank accounts and Balances. Use only the sections that match your situation. Select a name to open it.",
      ) +
        Object.entries(sections)
          .map(
            ([group, keys], i) =>
              '<details class="fguide" ' +
              (i === 0 ? "open" : "") +
              "><summary>" +
              e(group) +
              "</summary>" +
              keys
                .filter((k) => !i || !simpleNames[k])
                .map(
                  (k) =>
                    "<div>" + button("go", sectionName(k), k) + note(sectionHelp[k]) + "</div>",
                )
                .join("") +
              "</details>",
          )
          .join(""),
    );
  }
  function trash() {
    const deleted = doc.rows
      .filter((r) => (r.deleted && !r.removedWith) || r.archivedAt)
      .sort((a, b) => (b.deleted || b.archivedAt).localeCompare(a.deleted || a.archivedAt));
    return panel(
      "Trash",
      note(
        sectionHelp.Trash +
          " Removed accounts keep their linked transactions in the ledger. Restore an account to bring back its balances and schedules.",
      ) +
        (!deleted.length
          ? note("Trash is empty.")
          : masked
            ? button("mask", "Reveal to manage deleted records")
            : table(
                ["Record", "Section", "Record date", "Deleted (UTC)", "Actions"],
                deleted.map((r) => [
                  e(r.label),
                  e(sectionName(r.kind)),
                  e(r.date),
                  e((r.deleted || r.archivedAt).slice(0, 10)),
                  tools(
                    button("recover", "Restore", r.id),
                    r.archivedAt
                      ? note("Kept for linked history")
                      : button("purge", "Delete permanently", r.id),
                  ),
                ]),
              )),
    );
  }
  function linkedTo(list, all) {
    const ids = new Set(list.map((r) => r.id));
    return all.filter((r) => !ids.has(r.id) && Object.keys(S.refs).some((k) => ids.has(r[k])));
  }
  function explainLinks(links) {
    return modal(
      "Linked records",
      note(
        "Keep these links intact by removing or changing the listed records first. Items in Trash must be restored and edited or permanently deleted before their parent can be permanently deleted.",
      ) +
        table(
          ["Section", "Record", "Date"],
          links.map((r) => [
            e(sectionName(r.kind)) + (r.deleted ? " (Trash)" : ""),
            e(show(r.label)),
            e(r.date),
          ]),
        ),
    );
  }
  const bankAccounts = () => of("Account").filter((r) => r.status !== "Closed" && r.currency);
  function quickFields(k) {
    const accounts = bankAccounts();
    if (k === "Entry") return walletFields();
    const onAccount = ["Snapshot", "Entry"].includes(k);
    const parts = [];
    if (onAccount)
      parts.push(
        pick(
          "account",
          "Bank account",
          [["", "Choose an account"], ...accounts.map((a) => [a.id, a.label + " · " + a.currency])],
          accounts.length === 1 ? accounts[0].id : "",
          true,
        ),
      );
    if (k === "Budget" || k === "Entry")
      parts.push(
        pick(
          "flow",
          k === "Budget" ? "I expect to" : "I",
          [
            ["", "Choose one"],
            ["Expense", k === "Budget" ? "Spend" : "Paid"],
            ["Income", k === "Budget" ? "Earn" : "Received"],
          ],
          "",
          true,
        ),
      );
    if (!["Snapshot", "FX"].includes(k))
      parts.push(
        input(
          "label",
          k === "Account" ? "Account nickname" : "What is it for?",
          "",
          "text",
          "required",
        ),
      );
    if (k === "Budget" || k === "Account") parts.push(field(k, "currency", {}));
    if (k !== "Account")
      parts.push(
        input(
          k === "FX" ? "rate" : "amount",
          {
            Snapshot: "Bank balance",
            Budget: "Monthly amount",
            FX: "INR per AED",
            Entry: "Amount",
          }[k],
          "",
          "text",
          'required inputmode="decimal"',
        ),
      );
    if (onAccount || k === "FX")
      parts.push(
        input(
          "date",
          k === "Entry" ? "Transaction date" : k === "FX" ? "Quote date" : "Balance date",
          day(),
          "date",
          "required",
        ),
      );
    if (k === "Entry")
      parts.push(
        input("fee", "Bank fee, if any", "", "text", 'inputmode="decimal"'),
        input("fx", "INR per AED if converting (optional)", "", "text", 'inputmode="decimal"'),
      );
    return note(help[k]) + '<div class="ffields">' + parts.join("") + "</div>";
  }
  function quickRecord(k, v) {
    const account =
      k === "Entry" ? find(v.account) : bankAccounts().find((a) => a.id === v.account);
    if (k === "Entry" || k === "Snapshot") check(account, "Choose an active bank account.");
    if (k === "Budget" || k === "Entry")
      check(D(v.amount) > 0n, "Enter a positive amount. Choose the direction above.");
    if (k === "FX") check(D(v.rate) > 0n, "Enter a positive exchange rate.");
    return {
      ...v,
      label: v.label || (k === "Snapshot" ? "Bank balance" : "INR per AED"),
      date: v.date || day(),
      currency: account?.currency || v.currency || doc.settings.base,
      status: k === "Entry" ? v.status || "Posted" : "Reported",
      source: "Manual",
      frequency: k === "Budget" ? "Monthly" : undefined,
    };
  }
  let allTransactions = true,
    range = "Month",
    fromDate = "",
    region = "All",
    selectedCategory = "",
    quoteMessage = "";
  const shift = (date, n) => new Date(Date.parse(date) + n * 86400000).toISOString().slice(0, 10);
  function windowStart() {
    if (range === "Custom") return fromDate && fromDate <= asof ? fromDate : asof;
    if (range === "Day") return asof;
    if (range === "Week") return shift(asof, -((new Date(asof).getUTCDay() + 6) % 7));
    if (range === "Year") return asof.slice(0, 4) + "-01-01";
    if (range === "Quarter")
      return (
        asof.slice(0, 5) +
        String(1 + 3 * Math.floor((+asof.slice(5, 7) - 1) / 3)).padStart(2, "0") +
        "-01"
      );
    return asof.slice(0, 7) + "-01";
  }
  const categories = [
    "Shopping",
    "Daily expenses",
    "Recurring bills",
    "Healthcare",
    "Family",
    "Education",
    "Travel",
    "Lifestyle",
    "Financial charges",
    "Miscellaneous",
  ];
  const subcategories = [
    "Clothing",
    "Electronics",
    "Online purchases",
    "Groceries",
    "Food",
    "Transport",
    "Fuel",
    "Personal care",
    "Rent",
    "Electricity",
    "Internet",
    "Mobile",
    "Subscriptions",
    "Medicines",
    "Consultations",
    "Family support",
    "Gifts",
    "Courses",
    "Flights",
    "Dining",
    "Fees",
  ];
  function investmentOptions() {
    const map = new Map();
    for (const r of rows().filter(
      (r) =>
        [...S.refs.investment, "EPF", "PPF", "FD"].includes(r.kind) &&
        r.status !== "Closed" &&
        r.aggregate !== "Yes",
    )) {
      const name =
        "Invest · " + r.label + " · " + r.currency + (r.maturity ? " · " + r.maturity : "");
      let key = name,
        n = 1;
      while (map.has(key)) key = name + " (" + ++n + ")";
      map.set(key, r);
    }
    return map;
  }
  function suggest(name, label, options, value = "") {
    const list = [
      ...new Set([
        ...(name === "category" ? investmentOptions().keys() : []),
        ...options,
        ...of("Entry")
          .map((r) => r[name])
          .filter(Boolean),
      ]),
    ];
    return (
      input(name, label, value, "text", 'list="wallet-' + name + '" maxlength="120"') +
      '<datalist id="wallet-' +
      name +
      '">' +
      list.map((x) => '<option value="' + e(x) + '"></option>').join("") +
      "</datalist>"
    );
  }
  let loadingQuotes = false;
  async function updateQuotes(manual = false) {
    if (!key || loadingQuotes || dialog.open || busy || masked) return;
    const token = epoch;
    loadingQuotes = true;
    try {
      const assets = rows().filter(
        (a) => ["Fund", "Equity", "Gold"].includes(a.kind) && a.status !== "Closed",
      );
      const asAt = day();
      if (manual) notify("Checking public quotes…");
      const { fx, quotes } = await FinanceQuotes.read(assets, asAt);
      if (token !== epoch || busy || dialog.open || masked) return;
      const updates = [];
      function propose(kind, account, date, label, source, currency, fields) {
        const old = of(kind).find((r) => r.date === date && (r.account || null) === account);
        if (old && (!old.source.startsWith("Market · ") || old.override === "Yes")) return;
        if (old && Object.entries(fields).every(([k, v]) => old[k] === v)) return;
        updates.push(
          revise(
            {
              kind,
              date,
              account,
              label,
              source: "Market · " + source,
              currency,
              status: "Reported",
              override: "No",
              ...fields,
            },
            old,
          ),
        );
      }
      if (fx)
        propose("FX", null, fx.date, "INR per AED", fx.source, "AED", {
          rate: Number(fx.rate).toFixed(8),
        });
      for (const point of quotes) {
        const a = find(point.id);
        if (!a || point.date < a.date || a.version !== assets.find((x) => x.id === a.id)?.version)
          continue;
        const units = M.holdingAt(rows(), a, point.date).units;
        const fine =
          a.kind !== "Gold" ? M.unit : (D(a.purity) ?? (a.karat ? M.div(D(a.karat), 24n) : null));
        if (!units || !fine || fine > M.unit) continue;
        const price = D(point.price);
        propose("Snapshot", a.id, point.date, a.label, point.source, a.currency, {
          amount: T(M.mul(M.mul(units, fine), price)),
          unitPrice: point.price,
        });
      }
      quoteMessage =
        (fx ? "FX · " + fx.source + " · " + fx.date : "FX unavailable") +
        ". " +
        quotes.length +
        " of " +
        assets.length +
        " prices received. Manual values win for the same date. Missing quotes keep the last value.";
      if (updates.length)
        await change("Refresh public market quotes", (d) => {
          d.rows = d.rows.filter((r) => !updates.some((u) => u.id === r.id)).concat(updates);
        });
      else if (manual) render();
      if (manual) notify(quoteMessage);
    } finally {
      loadingQuotes = false;
    }
  }
  function walletFields() {
    const choices = of("Account")
      .concat(of("Card"))
      .filter((r) => r.aggregate !== "Yes" && (r.status !== "Closed" || r.retain === "Yes"))
      .map((r) => [r.id, r.label + " · " + r.currency]);
    return (
      note(
        "Choose an investment in Category to link the payment. Enter both amounts for cross-currency transfers.",
      ) +
      '<div class="ffields">' +
      pick(
        "flow",
        "Transaction type",
        [
          ["", "Select…"],
          ...S.choices.flow.map((x) => [
            x,
            x === "Expense" ? "Expense · paid" : x === "Income" ? "Income · received" : x,
          ]),
        ],
        "",
        true,
      ) +
      pick(
        "account",
        "Account or card",
        [["", "Select…"], ...choices],
        choices.length === 1 ? choices[0][0] : "",
        true,
      ) +
      input("label", "Description", "", "text", "required") +
      input("amount", "Amount", "", "text", 'required inputmode="decimal"') +
      input("date", "Date", day(), "date", "required") +
      suggest("category", "Category or investment", categories) +
      suggest("subcategory", "Subcategory", subcategories) +
      '</div><details><summary>Payment details</summary><div class="ffields">' +
      input("merchant", "Merchant") +
      suggest("method", "Payment method", ["Cash", "Card", "Bank transfer", "UPI"]) +
      input("notes", "Notes") +
      '</div></details><div id="walletTo" class="ffields" hidden>' +
      pick("to", "Receiving account or deposit", [
        ["", "Select…"],
        ...choices,
        ...rows()
          .filter(
            (r) =>
              ["EPF", "PPF", "FD", ...S.refs.investment].includes(r.kind) &&
              r.status !== "Closed" &&
              r.aggregate !== "Yes",
          )
          .map((r) => [r.id, r.kind + " · " + r.label + " · " + r.currency]),
      ]) +
      note("Selecting shares or funds switches to Investment purchase. Enter the units bought.") +
      input("received", "Amount received in destination currency") +
      "</div>" +
      '<div id="walletDebt" class="ffields" hidden>' +
      field("Entry", "counterpart", {}) +
      "</div>" +
      '<div id="walletHolding" class="ffields" hidden>' +
      field("Entry", "investment", {}) +
      input("quantity", "Units bought or sold (grams for gold)") +
      input("disposedCost", "Cost of units sold, if known") +
      "</div>" +
      "<details><summary>Fees, status, references and receipt</summary>" +
      pick("status", "Status", ["Posted", "Planned"], "Posted") +
      field("Entry", "external", {}) +
      field("Entry", "link", {}) +
      input("fee", "Fee in account currency") +
      input("fx", "INR per AED · defaults to dated quote") +
      file("file", "Receipt · image or PDF up to 1 MB", ".pdf,.jpg,.jpeg,.png", false) +
      "</details>" +
      '<label><input name="repeat" type="checkbox"> Repeat with my confirmation</label><div id="walletRepeat" class="ffields" hidden>' +
      pick("frequency", "Repeat", ["Monthly", "Quarterly", "Annual"], "Monthly") +
      input("due", "Next payment date", "", "date") +
      "</div>"
    );
  }
  function transactionImpact(before, after, old, r) {
    const affected = new Set(
      [
        old?.account,
        old?.to,
        old?.investment,
        old?.counterpart,
        r.account,
        r.to,
        r.investment,
        r.counterpart,
      ].filter(Boolean),
    );
    const lookup = (w) => new Map(w.items.map((i) => [i.a.id, i]));
    const next = M.worth(after, doc.settings.base, asof, doc.settings.stale);
    const previous = lookup(before),
      current = lookup(next);
    const lines = [...affected].map((id) => {
      const a = find(id),
        i = current.get(id),
        was = previous.get(id);
      let reason = "";
      if (!i) reason = "Excluded from this position. Check the start date and account status.";
      else if (r.status !== "Posted") reason = "Planned only. Any previous posting is reversed.";
      else if (r.date > asof) reason = "After the current reporting date.";
      else if (!known(i.native))
        reason = "Enter a dated statement balance. No opening balance is assumed.";
      else if (id === r.investment)
        reason = "Units after posting: " + (known(i.units) ? T(i.units, 4) : "unknown");
      else if (id !== r.account && id !== r.to && id !== r.counterpart)
        reason = "Previous link removed";
      else if (!M.afterStatement(r, i.snap))
        reason =
          "Covered by the statement on " +
          i.snap.date +
          ". This payment will not be counted twice.";
      else
        reason = ["Loan", "Card"].includes(a.kind) ? "Outstanding debt" : "Balance after posting";
      return [
        e(a.label),
        e(amount(was?.native, a.currency)),
        e(amount(i?.native, a.currency)),
        e(reason),
      ];
    });
    return panel(
      "Balance changes through " + asof,
      table(["Account", "Before", "After", "Effect"], lines) +
        note(
          "Known net worth " +
            amount(before.net) +
            " → " +
            amount(next.net) +
            " · Unallocated " +
            amount(before.free) +
            " → " +
            amount(next.free),
        ) +
        (r.flow?.startsWith("Investment ") && !r.investment
          ? note("Only cash will change. Select a holding and units to update an investment.")
          : "") +
        (["Borrowing", "Lending"].includes(r.flow) && !r.counterpart
          ? note("Only cash changes. Link a loan or receivable to update both sides.")
          : ""),
    );
  }
  const cashKinds = ["Account", "Card", "Loan"];
  const cashPosition = (i) => cashKinds.includes(i.a.kind);
  function walletBalances() {
    if (masked) return "";
    const items = stats().w.items.filter(cashPosition);
    const tones = [
      "#1276d9",
      "#008877",
      "#ac4ac5",
      "#d67219",
      "#ce3f65",
      "#6557cf",
      "#088eb6",
      "#49873d",
    ];
    return (
      '<div class="fund-strip">' +
      items
        .map(({ a, native }, index) => {
          const icon =
            a.kind === "Account" && /cash|wallet/i.test(a.accountType || a.label) ? "Cash" : a.kind;
          const hint = !known(native)
            ? "Add statement balance"
            : a.kind === "Card" && known(a.limit)
              ? (native === 0n
                  ? "No debt · available "
                  : native < 0n
                    ? "Credit balance · available "
                    : "Debt · available ") + amount(D(a.limit) - native, a.currency)
              : a.kind === "Account"
                ? a.status === "Closed"
                  ? "Closed · retained"
                  : a.lien === "Yes"
                    ? "Pledged"
                    : a.accountType || "Balance"
                : "Outstanding debt";
          return (
            '<button type="button" style="--accent:' +
            tones[index % tones.length] +
            '" data-fin="accountHistory" data-key="' +
            e(a.id) +
            '" title="' +
            e(a.label) +
            '">' +
            emblem(icon, false) +
            "<span>" +
            e(a.label) +
            "</span><strong>" +
            e(amount(native, a.currency)) +
            "</strong><small>" +
            e(hint) +
            "</small></button>"
          );
        })
        .join("") +
      '<button type="button" class="new-account" data-fin="addAccount">＋ Add account</button></div>'
    );
  }
  function balanceTrend(start) {
    const days = Math.max(0, Math.round((Date.parse(asof) - Date.parse(start)) / dayMs));
    const count = Math.min(30, days);
    const ledger = rows().filter((r) =>
      [
        "Account",
        "Card",
        "Loan",
        "Other asset",
        "FD",
        "PPF",
        "EPF",
        "Entry",
        "FX",
        "Snapshot",
      ].includes(r.kind),
    );
    const pts = Array.from({ length: count + 1 }, (_, n) => {
      const date = shift(start, count ? Math.round((n * days) / count) : 0);
      const w = M.worth(ledger, doc.settings.base, date, doc.settings.stale);
      const accounts = w.items.filter(cashPosition),
        amounts = accounts.map((i) => i.amount).filter(known);
      return {
        date,
        n: amounts.length ? M.sum(amounts) : null,
        partial: accounts.length !== amounts.length,
      };
    });
    const valid = pts.filter((p) => known(p.n));
    if (!valid.length)
      return panel(
        "Balance trend",
        note("Enter a dated balance on an account to start this chart."),
      );
    const vals = valid.map((p) => Number(p.n)),
      lo = Math.min(...vals),
      hi = Math.max(...vals);
    let active = false,
      path = "",
      dots = "";
    pts.forEach(({ date, n }, i) => {
      if (!known(n)) {
        active = false;
        return;
      }
      const x = 10 + (340 * i) / Math.max(1, count),
        y = hi === lo ? 63 : 108 - (90 * (Number(n) - lo)) / (hi - lo);
      path += (active ? "L" : "M") + x + " " + y + " ";
      active = true;
      dots +=
        '<circle cx="' +
        x +
        '" cy="' +
        y +
        '" r="3"><title>' +
        date +
        " · " +
        e(amount(n)) +
        "</title></circle>";
    });
    const last = pts.at(-1);
    return panel(
      "Balance trend",
      '<strong class="balance-total">' +
        e(amount(last.n)) +
        "</strong>" +
        note(
          "Bank and cash less credit card and loan debt" +
            (pts.some((p) => p.partial) ? " · partial balances" : ""),
        ) +
        '<svg class="balance-plot" viewBox="0 0 360 125" role="img" aria-label="Account balances through ' +
        asof +
        '"><path d="M10 18H350M10 63H350M10 108H350" stroke="var(--line)" stroke-dasharray="4 4"/><path d="' +
        path +
        '" stroke="currentColor" stroke-width="2.5" fill="none"/>' +
        dots +
        '</svg><div class="plot-labels"><span>' +
        start +
        "</span><span>" +
        asof +
        "</span></div>" +
        "<details><summary>View figures</summary>" +
        table(
          ["Date", "Known balance"],
          pts.map((p) => [p.date, e(amount(p.n))]),
        ) +
        "</details>",
    );
  }
  function pulse(s, previous) {
    const scale = [
      s.income,
      s.expense,
      s.saved,
      previous.income,
      previous.expense,
      previous.saved,
    ].reduce((max, n) => Math.max(max, Math.abs(Number(n))), 1);
    return panel(
      "Cash flow",
      '<div class="pulse">' +
        [
          ["Received", "income", "#0ab487"],
          ["Spent", "expense", "#f27c47"],
          ["Saved", "saved", "#4788f7"],
        ]
          .map(([label, k, color]) => {
            const n = s[k],
              prior = previous[k],
              pct = (100 * Math.abs(Number(n))) / scale;
            return (
              '<div><svg viewBox="0 0 104 62" aria-hidden="true"><path d="M7 54a45 45 0 0 1 90 0" stroke="var(--line)"/>' +
              (known(n) && n !== 0n
                ? '<path d="M7 54a45 45 0 0 1 90 0" pathLength="100" stroke="' +
                  (n < 0n ? "#e14e65" : color) +
                  '" stroke-dasharray="' +
                  pct +
                  ' 100"/>'
                : "") +
              "</svg><small>" +
              label +
              "</small><strong>" +
              e(amount(n)) +
              "</strong><small>" +
              e(known(prior) && known(n) ? (n > prior ? "+" : "") + amount(n - prior) : "—") +
              "</small></div>"
            );
          })
          .join("") +
        "</div>" +
        note(
          s.missing
            ? "Partial totals. Review missing exchange rates."
            : "Changes vs. preceding period of equal length. Arcs share a scale.",
        ),
    );
  }
  function duplicateReview() {
    if (masked) return "";
    const groups = M.duplicateGroups(rows());
    if (!groups.length) return "";
    return (
      '<details class="finance-tasks"><summary>Possible duplicate payments · ' +
      groups.length +
      " groups</summary>" +
      note(
        "Same account, date, description, amount and flow. Both count until you review them. Keep separate purchases. Move only a confirmed duplicate to Trash.",
      ) +
      tools(
        ...groups.map((g) =>
          button("reviewMatches", g[0].date + " · " + g[0].label + " (" + g.length + ")", g[0].id),
        ),
      ) +
      "</details>"
    );
  }
  function accountHistory(id) {
    const item = stats().w.items.find((i) => i.a.id === id && cashPosition(i));
    check(!masked && item, "Reveal an active account first.");
    const { a, native } = item;
    const entries = of("Entry").filter((r) => [r.account, r.to, r.counterpart].includes(id));
    modal(
      a.label,
      note(
        (a.kind === "Account" ? "Balance" : "Outstanding debt") +
          " on " +
          asof +
          " · " +
          amount(native, a.currency),
      ) +
        tools(
          a.status === "Closed"
            ? ""
            : button(
                "accountEntry",
                a.kind === "Loan" ? "+ Record borrowing" : "+ Transaction",
                id,
                true,
              ),
          button("edit", "Edit " + a.kind.toLowerCase(), id),
        ) +
        "<h3>Transactions · all dates (" +
        entries.length +
        ")</h3>" +
        (entries.length ? txnList(entries) : note("No transactions for this account yet.")),
    );
  }
  function txnList(list) {
    return list.length
      ? table(
          ["Date", "Details", "Account", "Category", "Amount", "Actions"],
          list
            .slice()
            .sort((a, b) => b.date.localeCompare(a.date))
            .map((r) => [
              e(r.date) +
                (r.status !== "Posted"
                  ? note(r.status)
                  : r.date > asof
                    ? note("After reporting date")
                    : ""),
              e(show(r.label)) + " · " + e(r.flow),
              e(show(accountName(r.account))) +
                (r.to ? " → " + e(show(accountName(r.to))) : "") +
                (r.investment || r.counterpart
                  ? " · " + e(show(accountName(r.investment || r.counterpart)))
                  : ""),
              masked ? e(show(r.category)) : emblem(r.category || "Uncategorised"),
              (masked ? "" : emblem(r.flow, false)) +
                e(amount(D(r.amount), r.currency)) +
                (r.to && find(r.to)?.currency !== r.currency
                  ? note("Received " + amount(D(r.received), find(r.to)?.currency))
                  : "") +
                (D(r.fee) ? note("Fee " + amount(D(r.fee), r.currency)) : ""),
              tools(
                button("edit", "Edit", r.id),
                button("delete", "Delete", r.id),
                r.attachment ? button("attachment", "Receipt", r.id) : "",
              ),
            ]),
        )
      : note("No transactions for this period.");
  }
  const inPeriod = () =>
    of("Entry").filter((r) => r.status === "Posted" && r.date >= windowStart() && r.date <= asof);
  function wallet() {
    const start = windowStart(),
      length = 1 + (Date.parse(asof) - Date.parse(start)) / dayMs;
    const base = doc.settings.base,
      s = M.savings(rows(), base, start, asof),
      prev = M.savings(rows(), base, shift(start, -length), shift(start, -1));
    const month = asof.slice(0, 7),
      end = new Date(Date.UTC(+month.slice(0, 4), +month.slice(5), 0)).getUTCDate();
    const list = allTransactions ? of("Entry") : inPeriod(),
      counts = {};
    for (const r of of("Entry"))
      if (r.status === "Posted") counts[r.date] = (counts[r.date] || 0) + 1;
    const cal =
      '<div class="walletcal">' +
      ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((n) => "<small>" + n + "</small>").join("") +
      "<span></span>".repeat((new Date(month + "-01").getUTCDay() + 6) % 7) +
      Array.from({ length: end }, (_, i) => {
        const d = month + "-" + String(i + 1).padStart(2, "0");
        return button(
          "day",
          String(i + 1) + (counts[d] && !masked ? " · " + counts[d] : ""),
          d,
          d === asof,
        );
      }).join("") +
      "</div>";
    const due = of("Recurring").filter(
      (r) => r.due && r.due <= day() && !["Complete", "Deferred"].includes(r.status),
    );
    return (
      walletBalances() +
      '<div class="account-period">' +
      tools(
        button("prevPeriod", "‹ Previous"),
        pick("range", "Period", ["Day", "Week", "Month", "Quarter", "Year", "Custom"], range),
        range === "Custom" ? input("fromDate", "From", start, "date") : "",
        note(start + " – " + asof),
        button("nextPeriod", "Next ›"),
        button("today", "Today"),
      ) +
      "</div>" +
      duplicateReview() +
      (!masked
        ? '<div class="account-analytics">' +
          pulse(s, prev) +
          balanceTrend(start) +
          expenses(s) +
          "</div>"
        : "") +
      '<div class="account-lower">' +
      panel("Spending calendar · " + month, cal + note("Select a day to see its transactions.")) +
      (!masked ? trend() : "") +
      "</div>" +
      panel(
        "Transactions",
        tools(
          button("ledgerRange", "All dates", "all", allTransactions),
          button("ledgerRange", "Selected period", "period", !allTransactions),
          button("go", "History & imports", "Entry"),
          button("go", "Recurring", "Recurring"),
          button("go", "Reconcile", "Reconciliation"),
          button(
            "closeMonth",
            (doc.settings.closed || []).includes(month) ? "Reopen month" : "Close month",
          ),
        ) +
          (due.length
            ? note("Due for review") +
              tools(...due.map((r) => button("confirm", show(r.label) + " · " + r.due, r.id)))
            : "") +
          txnList(list),
      ) +
      actionItems({ ...stats().w, items: stats().w.items.filter(cashPosition) }) +
      tools(
        button("go", "Bank accounts", "Account"),
        button("go", "Statements & balances", "Snapshot"),
        button("go", "Credit cards", "Card"),
        button("go", "Loans", "Loan"),
        button("go", "Exchange rates", "FX"),
      )
    );
  }
  const symbols = {
    cash: "M2 5h20v14H2zM12 8a4 4 0 1 0 .01 0M5 9h1m12 6h1",
    book: "M2 5q5-2 10 1 5-3 10-1v14q-5-2-10 1-5-3-10-1zM12 6v14",
    heart: "M12 21 3 12C-2 5 7 1 12 7c5-6 14-2 9 5z",
    health: "M9 3h6v6h6v6h-6v6H9v-6H3V9h6z",
    rings: "M9 6a7 7 0 1 0 .01 0M15 6a7 7 0 1 0 .01 0M10 3h4",
    pension: "M2 17h20M6 17a6 6 0 0 1 12 0M12 3v4M3 7l3 3m15-3-3 3M6 21h12",
    transfer: "M3 7h17l-4-4m5 14H4l4 4",
    bill: "M5 3h14v18l-4-2-3 2-3-2-4 2zM9 8h6m-6 4h6",
    coins:
      "M3 6a6 3 0 1 0 12 0 6 3 0 1 0-12 0v9q0 3 5 3M3 11q0 3 5 3m3 0a5 3 0 1 0 10 0 5 3 0 1 0-10 0v5q5 4 10 0v-5",
    bank: "M2 9L12 3l10 6H2Zm2 12h16M6 12v6m6-6v6m6-6v6",
    chart: "M3 19h18M5 16v-4m6 4V8m6 8V4M3 9l6-5 4 1 6-3",
    fund: "M10 3a9 9 0 1 0 11 11H10ZM14 3v7h7a9 9 0 0 0-7-7Z",
    vault: "M4 3h16v18H4ZM4 7h16M8 12h8M8 16h4",
    gold: "M3 18l3-8h12l3 8H3ZM8 10l2-5h5l2 5",
    card: "M3 5h18v14H3ZM3 10h18M6 15h4",
    shop: "M4 8h16l1 13H3ZM9 10V6a3 3 0 0 1 6 0v4",
    home: "M2 11L12 3l10 8M5 10v11h14V10M10 21v-7h4v7",
    in: "M19 5 5 19M5 6v13h13",
    out: "M5 19 19 5M6 5h13v13",
    globe: "M3 12h18M12 3a9 9 0 1 0 .01 0M12 3q-8 9 0 18 8-9 0-18",
    goal: "M12 3a9 9 0 1 0 .01 0M12 8a4 4 0 1 0 .01 0M12 12l9-9",
    wallet: "M20 8V5H3v15h17v-5M3 8h18v7h-7V9",
  };
  const identities = new Map(
    Object.entries({
      Account: ["#0d9488", "bank", "Bank & cash"],
      Cash: ["#11956b", "cash"],
      Education: ["#2877d5", "book"],
      Retirement: ["#c46712", "pension"],
      Marriage: ["#cb4986", "rings"],
      Healthcare: ["#c6334a", "health"],
      Family: ["#b74c90", "heart"],
      Travel: ["#1891ab", "globe"],
      Lifestyle: ["#8360cf", "shop"],
      Transfer: ["#258baf", "transfer"],
      Investment: ["#2679c9", "chart"],
      "Financial charges": ["#d26d26", "bill"],
      "Net worth": ["#159679", "coins"],
      "Partial net worth": ["#159679", "coins"],
      "Account balances": ["#2187bb", "bank"],
      Investments: ["#6553ce", "chart"],
      Debt: ["#d34d64", "card"],
      "Available for goals": ["#11946a", "goal"],
      Equity: ["#3979ef", "chart", "Stocks"],
      Fund: ["#9265e8", "fund", "Mutual funds"],
      FD: ["#0891b2", "vault", "Fixed deposits"],
      PPF: ["#ce56a2", "vault", "PPF"],
      EPF: ["#5b63db", "bank", "EPF"],
      Card: ["#e35064", "card", "Credit cards"],
      Loan: ["#d65b24", "card", "Loans"],
      Gold: ["#d49a15", "gold", "Gold"],
      International: ["#1aa097", "globe", "International"],
      Property: ["#76a326", "home", "Property"],
      Shopping: ["#cc559d", "shop"],
      "Daily expenses": ["#ea842c", "wallet"],
      "Recurring bills": ["#8055da", "bill"],
      Expense: ["#e05551", "out"],
      Income: ["#07996c", "in"],
      Received: ["#07996c", "in"],
      Spent: ["#e05551", "out"],
      Savings: ["#417deb", "goal"],
      Summary: ["#0d9488", "fund"],
      Wallet: ["#df8037", "wallet"],
      Assets: ["#3979ef", "chart"],
      Plan: ["#9265e8", "goal"],
      Reports: ["#0891b2", "vault"],
      Guide: ["#8997ae", "vault"],
    }),
  );
  function identity(name) {
    const text = String(name || "Other");
    return (
      identities.get(text) ||
      [...identities].find(([label]) => label.toLowerCase() === text.toLowerCase())?.[1] || [
        "hsl(" +
          Array.from(text).reduce((v, c) => (v * 31 + c.codePointAt(0)) % 360, 0) +
          " 62% 48%)",
        "wallet",
      ]
    );
  }
  function emblem(name, label = true) {
    const [color, icon, title] = identity(name);
    return (
      '<span class="money-mark" style="--tone:' +
      color +
      '"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
      symbols[icon] +
      '"/></svg>' +
      (label ? e(title || name) : "") +
      "</span>"
    );
  }
  function leaders(items) {
    const ranked = items
      .filter((i) => i.amount > 0n && !["Loan", "Card"].includes(i.a.kind))
      .sort((a, b) => Number(b.amount - a.amount));
    const total = M.sum(ranked.map((i) => i.amount));
    return panel(
      "Largest holdings",
      ranked.length
        ? '<div class="money-rank">' +
            ranked
              .slice(0, 5)
              .map(({ a, amount: n }) => {
                const share = (100 * Number(n)) / Number(total);
                return (
                  '<button data-fin="edit" data-key="' +
                  e(a.id) +
                  '" style="--tone:' +
                  identity(a.kind)[0] +
                  '">' +
                  emblem(a.kind, false) +
                  "<span>" +
                  e(a.label) +
                  "</span><strong>" +
                  e(amount(n)) +
                  "</strong><small>" +
                  share.toFixed(1) +
                  '%</small><i><b style="width:' +
                  share +
                  '%"></b></i></button>'
                );
              })
              .join("") +
            "</div>" +
            note(
              "Share of positive asset values in " +
                doc.settings.base +
                ". Select a holding to edit it.",
            )
        : note("Add dated balances or exchange rates to compare holdings."),
    );
  }
  function allocation(items) {
    const assets = items.filter((i) => !["Loan", "Card"].includes(i.a.kind));
    const missing = assets.filter((i) => !known(i.amount)).length;
    return (
      '<div class="walletgrid">' +
      chart(
        "Asset allocation",
        assets.map((i) => [i.a.kind, i.amount]),
        "assetGroup",
      ) +
      leaders(assets) +
      "</div>" +
      (missing
        ? note(missing + " holdings without a converted value are excluded from the charts.")
        : "")
    );
  }
  function chart(title, items, action) {
    const groups = new Map();
    for (const [name, n] of items) if (n > 0n) groups.set(name, (groups.get(name) || 0n) + n);
    if (masked || !groups.size)
      return panel(
        title,
        note(masked ? "Reveal to view the breakdown." : "No positive values to chart yet."),
      );
    const total = M.sum([...groups.values()]);
    let cursor = 0;
    const colors = [],
      legend = [];
    for (const [name, n] of [...groups].sort((a, b) => Number(b[1] - a[1]))) {
      const fraction = (Number(n) / Number(total)) * 100;
      const color = identity(name)[0];
      colors.push(color + " " + cursor + "% " + (cursor + fraction) + "%");
      cursor += fraction;
      legend.push(
        '<button type="button" data-fin="' +
          action +
          '" data-key="' +
          e(name) +
          '">' +
          emblem(name) +
          " <strong>" +
          fraction.toFixed(1) +
          "%</strong> · " +
          e(amount(n)) +
          "</button>",
      );
    }
    return panel(
      title,
      '<div class="walletchart"><div class="money-donut"><div class="ring" aria-hidden="true" style="background:conic-gradient(' +
        colors.join(",") +
        ')"></div><span>' +
        groups.size +
        "<small>" +
        (groups.size === 1 ? "category" : "categories") +
        '</small></span></div><div class="walletlegend">' +
        legend.join("") +
        "</div></div>",
    );
  }
  function expenses(summary) {
    const credits = [...summary.categories].filter(([, n]) => n < 0n);
    return (
      "<div>" +
      chart("Net spending by category", [...summary.categories], "category") +
      (masked
        ? ""
        : note(
            "Includes fees and subtracts refunds by category. Net credits are listed separately.",
          ) +
          tools(
            ...credits.map(([name, n]) =>
              button("category", name + " · credit " + amount(-n), name),
            ),
          ) +
          (summary.missing
            ? note(
                "Partial totals. Add transaction exchange rates for " +
                  summary.missing +
                  " missing conversions.",
              )
            : "")) +
      "</div>"
    );
  }
  function trend() {
    const pts = [];
    for (let n = 5; n >= 0; n--) {
      const end = n
        ? new Date(Date.UTC(+asof.slice(0, 4), +asof.slice(5, 7) - n, 0)).toISOString().slice(0, 10)
        : asof;
      const s = M.savings(rows(), doc.settings.base, end.slice(0, 7) + "-01", end);
      pts.push({ end, ...s });
    }
    const max = Math.max(
      1,
      ...pts.map((p) => Number(p.expense)),
      ...pts.map((p) => Number(p.income)),
    );
    return panel(
      "Monthly cash flow",
      note("Income in green · expenses in orange. Select a month to view transactions.") +
        '<div class="walletbars">' +
        pts
          .map(
            (p) =>
              '<button data-fin="month" data-key="' +
              p.end +
              '"><span>' +
              [p.income, p.expense]
                .map(
                  (x) =>
                    '<i style="height:' +
                    Math.max(0, (Number(x) / max) * 100) +
                    '%" title="' +
                    e(amount(x)) +
                    '"></i>',
                )
                .join("") +
              "</span>" +
              p.end.slice(0, 7) +
              "</button>",
          )
          .join("") +
        "</div>",
    );
  }
  function charts() {
    if (masked) return "";
    const { w, b, s } = stats();
    return (
      '<div class="walletgrid">' +
      chart(
        "Asset mix · known values",
        w.items.map((i) => [i.a.kind, i.amount]),
        "assetGroup",
      ) +
      trend() +
      "</div>" +
      (known(s.expense) && known(b.expense) && s.expense > b.expense
        ? note("Spending is above your monthly plan. Review Wallet before closing the month.")
        : "")
    );
  }
  function investmentGroups(items) {
    const groups = new Map();
    for (const i of items) {
      if (!groups.has(i.a.kind)) groups.set(i.a.kind, []);
      groups.get(i.a.kind).push(i);
    }
    return [...groups]
      .map(([kind, list]) => {
        const units = kind !== "Gold" && S.refs.investment.includes(kind),
          gold = kind === "Gold",
          fd = kind === "FD";
        const priced = list.map((i) => i.amount).filter(known);
        const total = priced.length ? amount(M.sum(priced)) : "No converted value";
        const summary =
          emblem(kind) +
          " · " +
          list.length +
          " · " +
          total +
          (priced.length < list.length ? " (partial)" : "");
        const columns = [
          "Holding",
          ...(units ? ["Units"] : gold ? ["Weight"] : fd ? ["Maturity"] : []),
          "Invested",
          "Current value",
          "Gain / loss",
          fd ? "Return at maturity" : "Return",
          "Actions",
        ];
        const body = table(
          columns,
          list.map((i) => {
            const { a, cost, native } = i;
            const gain = known(cost) && known(native) ? native - cost : null;
            const rate = fd
              ? P.maturityReturn(cost, D(a.maturityValue))
              : known(gain) && cost > 0n
                ? M.div(gain * 100n * M.unit, cost)
                : null;
            const missing = !known(cost) ? "Enter invested cost" : "Update value";
            return [
              "<strong>" +
                e(show(a.label)) +
                "</strong>" +
                note(
                  [
                    a.identifier,
                    i.snap?.date,
                    i.stale ? "Stale" : "",
                    a.settlement,
                    a.lien === "Yes" ? "Pledged" : "",
                  ]
                    .filter(Boolean)
                    .map(show)
                    .join(" · "),
                ),
              ...(units
                ? [e(show(known(i.units) ? T(i.units).replace(/\.?0+$/, "") : null))]
                : gold
                  ? [e(show(known(i.units) ? T(i.units).replace(/\.?0+$/, "") : null)) + " g"]
                  : fd
                    ? [e(show(a.maturity)) + note(amount(D(a.maturityValue), a.currency))]
                    : []),
              known(cost)
                ? e(amount(cost, a.currency))
                : button(
                    "addCost",
                    ["Property", "Other asset"].includes(kind) ? "Review" : "Add cost",
                    a.id,
                  ),
              button("value", amount(native, a.currency), a.id) +
                (a.currency !== doc.settings.base ? note(amount(i.amount)) : ""),
              known(gain)
                ? '<span class="money-delta ' +
                  deltaTone(gain) +
                  '">' +
                  e(amount(gain, a.currency)) +
                  "</span>"
                : e(missing),
              known(rate)
                ? '<span class="money-delta ' +
                  deltaTone(rate) +
                  '">' +
                  e(show(T(rate, 2) + "%")) +
                  "</span>"
                : cost === 0n
                  ? "No cost base"
                  : "Pending",
              tools(button("edit", "Edit", a.id), button("history", "History", a.id)),
            ];
          }),
        );
        return (
          '<details open class="holding-group"><summary>' +
          summary +
          "</summary>" +
          body +
          "</details>"
        );
      })
      .join("");
  }
  function lossDrivers(items) {
    if (masked) return "";
    const losses = items
      .filter((i) => known(i.native) && known(i.cost) && i.native < i.cost)
      .sort((a, b) => Number(a.native - a.cost - (b.native - b.cost)));
    if (!losses.length) return "";
    return (
      '<div class="loss-drivers"><h3>Holdings below cost</h3>' +
      losses
        .map(
          ({ a, native, cost, snap, stale }) =>
            "<div>" +
            button("edit", a.label, a.id) +
            "<strong>" +
            e(amount(native - cost, a.currency)) +
            "</strong>" +
            note(
              (identity(a.kind)[2] || a.kind) +
                " · " +
                amount(cost, a.currency) +
                " invested · " +
                amount(native, a.currency) +
                " value · " +
                (snap?.date || "Undated") +
                (stale ? " · stale" : ""),
            ) +
            "</div>",
        )
        .join("") +
      "</div>"
    );
  }
  function portfolio() {
    const { w } = stats(),
      base = doc.settings.base;
    const shown = w.items
      .filter((i) => !cashPosition(i))
      .filter(({ a }) => region === "All" || a.currency === (region === "India" ? "INR" : "AED"))
      .sort((a, b) => M.assets.indexOf(a.a.kind) - M.assets.indexOf(b.a.kind));
    return (
      panel(
        "Investments",
        tools(
          button("region", "All", "All", region === "All"),
          button("region", "India · INR", "India", region === "India"),
          button("region", "UAE · AED", "UAE", region === "UAE"),
          button("quotes", "Refresh prices"),
          button("allExcel", "Export Excel"),
        ) +
          note(
            "Select a type to collapse it. FD return uses maturity proceeds less invested cost, divided by cost, over the full term. Other returns use current value.  Use Refresh prices or select a value to update it.",
          ) +
          note(quoteMessage) +
          actionItems({ ...w, items: shown }) +
          investmentTotals(shown) +
          lossDrivers(shown) +
          (!masked ? allocation(shown) : "") +
          (shown.length ? investmentGroups(shown) : note("No matching positions.")),
      ) +
      panel(
        "Add investment",
        tools(
          ...M.assets
            .filter((k) => !cashKinds.includes(k))
            .map((k) => button("add", sectionName(k), k)),
        ),
      )
    );
  }
  function overviewStrip() {
    if (masked) return "";
    const { w } = stats();
    const subtotal = (include) => {
      const values = w.items
        .filter(include)
        .map((i) => i.amount)
        .filter(known);
      return values.length ? M.sum(values) : null;
    };
    const metric = (title, total, hint, target, empty) =>
      '<button type="button" data-fin="go" data-key="' +
      target +
      '"><small>' +
      emblem(title, false) +
      e(title) +
      "</small><strong>" +
      e(empty || amount(total)) +
      "</strong><small>" +
      e(hint) +
      "</small></button>";
    return (
      '<section aria-label="Financial position" class="worth-strip">' +
      metric(
        w.missing ? "Partial net worth" : "Net worth",
        w.net,
        w.missing
          ? w.missing + (w.missing === 1 ? " missing valuation" : " missing valuations")
          : "All assets less debt",
        "Summary",
      ) +
      metric(
        "Account balances",
        subtotal((i) => i.a.kind === "Account"),
        "Bank and cash",
        "Wallet",
      ) +
      metric(
        "Investments",
        subtotal((i) => !cashPosition(i)),
        "Known portfolio values",
        "Assets",
      ) +
      metric(
        "Debt",
        subtotal((i) => ["Loan", "Card"].includes(i.a.kind)),
        "Signed balance · cards and loans",
        "Wallet",
        w.items.some((i) => ["Loan", "Card"].includes(i.a.kind)) ? "" : "No records",
      ) +
      metric("Available for goals", w.free, "Eligible cash after earmarks", "Plan") +
      "</section>"
    );
  }
  function reviewIssues(items) {
    if (masked) return [];
    const fx = M.latest(of("FX"), asof);
    const stale = (date) =>
      date && (Date.parse(asof) - Date.parse(date)) / dayMs > doc.settings.stale;
    return items.flatMap((i) => {
      const a = i.a,
        actions = [];
      if (!known(i.cost) && !["Property", "Other asset"].includes(a.kind))
        actions.push(button("addCost", "Missing cost", a.id));
      if (!known(i.native) || stale(i.snap?.date))
        actions.push(
          button(
            "reviewValue",
            known(i.native) ? "Update stale value" : "Enter current value",
            a.id,
          ),
        );
      if (
        a.currency !== doc.settings.base &&
        ((!known(i.amount) && known(i.native)) || !fx || stale(fx.date))
      )
        actions.push(button("quick", "Update exchange rate", "FX"));
      if (a.kind === "FD" && !known(a.maturityValue))
        actions.push(button("maturityInput", "Enter maturity amount", a.id));
      return actions.length
        ? ["<li><strong>" + e(a.label) + "</strong>" + tools(...actions) + "</li>"]
        : [];
    });
  }
  function investmentTotals(items) {
    const issues = reviewIssues(items);
    const values = items.map((i) => i.amount).filter(known);
    const priced = items.filter((i) => known(i.native) && known(i.cost));
    const costs = priced
      .map((i) => M.convert(i.cost, i.a.currency, doc.settings.base, stats().w.rate))
      .filter(known);
    const invested = costs.length ? M.sum(costs) : null;
    const gains = priced
      .map((i) => M.convert(i.native - i.cost, i.a.currency, doc.settings.base, stats().w.rate))
      .filter(known);
    const totalGain = gains.length ? M.sum(gains) : null;
    return (
      tiles(
        tile(
          "Known investment value",
          amount(values.length ? M.sum(values) : null),
          values.length + " of " + items.length + " valued",
        ),
        tile(
          "Invested cost",
          amount(invested),
          costs.length + " of " + items.length + " with cost and value",
        ),
        tile(
          "Unrealized gain / loss",
          amount(totalGain),
          invested > 0n && !masked
            ? T(M.div(totalGain * 100n * M.unit, invested), 2) +
                "% return · " +
                gains.length +
                " holdings"
            : "Requires cost and value",
          totalGain,
        ),
        issues.length
          ? '<button type="button" class="ftile review-trigger" data-fin="reviewHoldings" aria-controls="review-list" aria-expanded="false"><small>Needs review</small><strong>' +
              issues.length +
              "</strong><span>Show holdings and fixes →</span></button>"
          : tile(
              "Needs review",
              masked ? "—" : "0",
              masked ? "Reveal to review" : "No outstanding items",
            ),
      ) +
      (issues.length
        ? '<section class="finance-tasks" id="review-list" tabindex="-1" hidden><h3>Investments to review</h3><ul>' +
          issues.join("") +
          "</ul></section>"
        : "")
    );
  }
  function nextSteps(w, b, target) {
    if (masked) return "";
    const ideas = [];
    const add = (title, detail, key, label) =>
      ideas.push(
        "<article>" +
          emblem(key, false) +
          "<h3>" +
          e(title) +
          "</h3>" +
          note(detail) +
          button("go", label, key) +
          "</article>",
      );
    const actual = M.savings(rows(), doc.settings.base, asof.slice(0, 7) + "-01", asof);
    if (!known(b.expense) || !known(b.income))
      add(
        "Complete your budget",
        "Enter monthly income and planned expenses to compare them with posted activity.",
        "Budget",
        "Review budget",
      );
    else if (actual.missing)
      add(
        "Check transaction rates",
        "Some spending cannot be converted yet. Review exchange rates before comparing totals.",
        "Wallet",
        "Review transactions",
      );
    else if (known(actual.expense)) {
      const room = b.expense - actual.expense;
      add(
        room < 0n ? "Over budget" : "Monthly spending",
        amount(room < 0n ? -room : room) +
          (room < 0n
            ? " above your plan. Review the largest categories."
            : " left in your monthly expense budget."),
        "Wallet",
        "Explore spending",
      );
    } else
      add(
        "Track this month",
        "Post income and expenses to compare with your budget.",
        "Wallet",
        "Open accounts",
      );
    if (!known(target) || target <= 0n)
      add(
        "Set a reserve target",
        "Mark recurring essentials in your budget to estimate a 12-month reserve.",
        "Budget",
        "Choose essentials",
      );
    else if (!known(w.free) || w.items.some((i) => i.liquid && (!known(i.free) || i.stale)))
      add(
        "Verify accessible cash",
        "Check the latest confirmed cash balances and exchange rates before measuring your reserve.",
        "Snapshot",
        "Review balances",
      );
    else
      add(
        "Reserve coverage",
        amount(w.free) +
          " available against " +
          amount(target) +
          " planned. " +
          (w.free < target
            ? amount(target - w.free) + " remaining."
            : "Your confirmed cash covers the target."),
        "Allocation",
        "Review allocations",
      );
    if (w.missing || w.stale)
      add(
        "Update your valuations",
        w.missing + " missing and " + w.stale + " out of date. Check the action items below.",
        "Snapshot",
        "Review statements",
      );
    else
      add(
        "Review your goals",
        of("Goal").length
          ? "Check due dates and earmarked amounts before allocating more funds."
          : "Choose a target, currency and deadline to start tracking progress.",
        "Goal",
        "Manage goals",
      );
    return panel("Suggested next steps", '<div class="plan-ideas">' + ideas.join("") + "</div>");
  }
  const priorities = {
    Property: ["Property", "Villa", "Land"],
    Marriage: ["Marriage"],
    Retirement: ["Retirement", "FI"],
    Education: ["Education"],
  };
  function readiness() {
    if (masked) return "";
    const { w } = stats(),
      data = rows(),
      base = doc.settings.base;
    const estimate = P.coverage(data, base, asof, doc.settings.stale);
    return panel(
      "Goal readiness · today’s money",
      note(
        "Estimated from saved values as of " +
          asof +
          ". Manual allocations take priority. EPF and PPF count toward retirement only. Other balances after debt are split across approved goals in proportion to their remaining targets.",
      ) +
        note(
          estimate.missingDebt
            ? "Update missing debt balances or exchange rates to calculate automatic coverage."
            : "Shared pool " +
                amount(estimate.pool) +
                " · Retirement only " +
                amount(estimate.pension) +
                " · " +
                estimate.excluded +
                " excluded · " +
                estimate.stale +
                " stale values used. These are estimates, not spendable cash.",
        ) +
        '<div class="goal-grid">' +
        Object.entries(priorities)
          .map(([title, types]) => {
            const goals = of("Goal").filter((g) => types.includes(g.goalType) && g.date <= asof);
            const group = goals.filter((g) => g.status === "Approved");
            const currency =
              group.length && group.every((g) => g.currency === group[0].currency)
                ? group[0].currency
                : base;
            const sumIfKnown = (xs) => (xs.length && xs.every(known) ? M.sum(xs) : null);
            const target = sumIfKnown(
              group.map((g) =>
                D(g.target) > 0n ? M.convert(D(g.target), g.currency, currency, w.rate) : null,
              ),
            );
            const saved = sumIfKnown(
              group.map((g) =>
                M.convert(estimate.byGoal.get(g.id)?.funded, g.currency, currency, w.rate),
              ),
            );
            const overrides = estimate.allocations.filter((a) =>
              group.some((g) => g.id === a.goal),
            );
            const pct = target > 0n && known(saved) ? M.div(saved * 100n * M.unit, target) : null;
            return (
              "<article><h3>" +
              emblem(title, false) +
              e(title) +
              "</h3><strong>" +
              (known(pct)
                ? e(T(pct, 1)) + "%"
                : group.length
                  ? "Review inputs"
                  : goals.length
                    ? "Approve target"
                    : "Set target") +
              "</strong>" +
              (group.length
                ? note(
                    overrides.length
                      ? group.every((g) => estimate.byGoal.get(g.id)?.manual)
                        ? "Manual allocation"
                        : "Manual and estimated"
                      : "Automatic estimate",
                  )
                : "") +
              (known(pct)
                ? '<progress max="100" value="' +
                  T(pct > 100n * M.unit ? 100n * M.unit : pct, 2) +
                  '" aria-label="' +
                  e(title) +
                  '"></progress>' +
                  note(amount(saved, currency) + " of " + amount(target, currency)) +
                  note(
                    saved >= target
                      ? "Target covered"
                      : amount(target - saved, currency) + " remaining",
                  )
                : note(
                    group.length
                      ? "Check target, exchange rate and allocated balances."
                      : "Enter a current cost and approve the goal.",
                  )) +
              tools(
                ...goals.map((g) => button("edit", g.label, g.id)),
                ...overrides.flatMap((a) => [
                  button("edit", "Edit " + amount(D(a.amount), a.currency), a.id),
                  button("delete", "Remove allocation", a.id),
                ]),
                !goals.length ? button("setGoal", "Set target", title) : "",
                ...group.map((g) =>
                  button(
                    "fundGoal",
                    group.length === 1
                      ? overrides.length
                        ? "Add allocation"
                        : "Override"
                      : "Fund " + g.label,
                    g.id,
                  ),
                ),
              ) +
              "</article>"
            );
          })
          .join("") +
        "</div>",
    );
  }
  function planning() {
    const { w, b } = stats();
    const essential = b.entries.filter((r) => r.flow === "Expense" && r.essential === "Yes");
    const target =
      essential.length && essential.every((r) => known(r.monthly))
        ? M.sum(essential.map((x) => x.monthly)) * 12n
        : null;
    const suggestion = w.items
      .filter((i) => i.free > 0n && !i.stale)
      .sort((a, b) => Number(b.free - a.free))[0];
    return (
      readiness() +
      nextSteps(w, b, target) +
      actionItems(w) +
      panel(
        "Financial planning & goals",
        note(
          "Mark essential expenses in Budget to calculate a 12-month reserve. Funding suggestions require approval.",
        ) +
          tiles(
            tile("12-month reserve", amount(target)),
            tile("Eligible cash", amount(w.free), liquidityHint(w, true)),
            ...["AED", "INR"].map((c) =>
              tile(
                "Annual planned savings",
                amount(
                  M.convert(
                    known(b.surplus) ? 12n * b.surplus : null,
                    doc.settings.base,
                    c,
                    w.rate,
                  ),
                  c,
                ),
              ),
            ),
          ) +
          tools(
            ...[
              "Budget",
              "Goal",
              "Allocation",
              "Scenario",
              "Commitment",
              "Gate",
              "Decision",
              "Tax",
              "Travel",
              "Compliance",
              "Rule",
            ].map((k) => button("go", sectionName(k), k)),
          ),
      ) +
      flows() +
      goalView() +
      (suggestion && !masked
        ? panel(
            "Suggested funding source",
            note(
              suggestion.a.label +
                " · " +
                amount(suggestion.free) +
                " available. Review the amount before allocating.",
            ) + tools(...of("Goal").map((g) => button("recommend", g.label, g.id))),
          )
        : "")
    );
  }

  function guide() {
    const accounts = bankAccounts();
    const missing = accounts.filter(
      (a) => !of("Snapshot").some((s) => s.account === a.id && s.date <= asof && known(s.amount)),
    );
    const next = !accounts.length ? "Account" : missing.length ? "Snapshot" : "Entry";
    const caption = {
      Account: "Add a bank account",
      Snapshot: "Update a balance",
      Entry: "Record a transaction",
      Budget: "Plan a monthly amount",
      FX: "Add an exchange rate",
    };
    const prompt = !accounts.length
      ? "Start with one account"
      : missing.length
        ? "Check your bank balance"
        : "Manage your plan";
    const hint = !accounts.length
      ? "Already have a private plan? Load it first to avoid adding accounts twice. Otherwise, start with your main bank account."
      : missing.length
        ? "Choose an existing account and copy its balance from your bank app. You can leave this for later."
        : "Use + Transaction for income, spending and transfers. Use a new statement balance only to reconcile.";
    const { w, s, b } = stats();
    const choose = (k) => (k === "Entry" ? "" : button("quick", caption[k], k, k === next));
    return (
      panel(
        prompt,
        note(hint) +
          (masked
            ? tools(button("mask", "Reveal to start entering data", "", true)) +
              note("Only reveal when your screen is private.")
            : tools(
                choose(next),
                ...["Account", "Snapshot", "Entry", "Budget"]
                  .filter((k) => k !== next && (accounts.length || k === "Budget"))
                  .map(choose),
                ...(!rows().length ? [button("seed", "Load private plan")] : []),
              )) +
          note(
            "Leave unknown amounts blank in the full form, or skip them for now. Zero means you checked and the amount is zero.",
          ),
      ) +
      tiles(
        tile(
          w.missing || w.net === null ? "Partial net worth" : "Known net worth",
          amount(w.net),
          "From reported balances",
        ),
        tile(
          "Actual savings",
          amount(s.saved),
          horizon() + " to " + asof + " · recorded income less spending",
        ),
        tile("Planned monthly savings", amount(b.surplus), "From your budget"),
      ) +
      (!w.rate && rows().some((r) => r.currency && r.currency !== doc.settings.base)
        ? tools(button("go", "Review exchange rates", "FX"))
        : "")
    );
  }
  function valuationPreview(items, record) {
    const id = record.kind === "Snapshot" ? record.account : record.id;
    const i = M.worth(active(items), doc.settings.base, asof, doc.settings.stale).items.find(
      (x) => x.a.id === id,
    );
    if (!i)
      return note(
        "Excluded from totals for " +
          asof +
          ". Review status, start date and summary-only settings.",
      );
    return note(
      "Value in totals on " +
        asof +
        " · " +
        amount(i.native, i.a.currency) +
        (i.snap ? " · statement " + i.snap.date : ". Add a dated balance to include it.") +
        (record.kind === "Snapshot" && i.snap?.id !== record.id
          ? " This edit is historical or outside the selected date."
          : ""),
    );
  }
  function balanceFields(k, old) {
    const i = old && stats().w.items.find((i) => i.a.id === old.id);
    return (
      '<fieldset class="balance-editor"><legend>Balance used across Finance</legend>' +
      note(
        (i && known(i.native)
          ? "Current value on " + asof + " · " + amount(i.native, old.currency)
          : "No current value for " + asof) +
          ". Leave the new balance blank to keep existing valuations.",
      ) +
      (["EPF", "PPF"].includes(k)
        ? note(
            "Contributions are deposits, not the closing balance. Use the closing balance shown on your statement, including credited interest.",
          ) +
          '<label class="balance-confirm"><input type="checkbox" name="useContribution"><span>Use the contribution as the balance. I confirmed it matches my statement. <strong id="linked-amount"></strong></span></label>'
        : "") +
      '<div class="ffields">' +
      input(
        "balanceValue",
        ["Card", "Loan"].includes(k)
          ? "Outstanding debt (positive)"
          : "New statement balance / total value",
        "",
        "text",
        'inputmode="decimal" placeholder="Leave unchanged"',
      ) +
      input("balanceDate", "Statement date", asof, "date") +
      "</div>" +
      note(
        "Use the instrument currency. Include transactions already posted through this date. A correction on the same date keeps the previous version in history.",
      ) +
      "</fieldset>"
    );
  }
  function linkedBalance(record, v) {
    if (!M.assets.includes(record.kind)) return null;
    const raw = v.useContribution ? record.contribution : v.balanceValue?.trim();
    if (v.useContribution) check(known(raw), "Enter the contribution or clear the confirmation.");
    if (!known(raw)) return null;
    const value = D(raw);
    check(record.kind === "Account" || value >= 0n, "Enter a nonnegative statement value.");
    check(
      M.validDate(v.balanceDate) && v.balanceDate <= asof && v.balanceDate <= day(),
      "Use a statement date on or before today and the dashboard date.",
    );
    check(!record.start || record.start <= v.balanceDate, "The balance predates the instrument.");
    check(
      record.aggregate !== "Yes" && (record.status !== "Closed" || record.retain === "Yes"),
      "This instrument is excluded. Review its status before adding a balance.",
    );
    const old = of("Snapshot").find((r) => r.account === record.id && r.date === v.balanceDate);
    const balance = revise(
      {
        ...old,
        kind: "Snapshot",
        account: record.id,
        label: record.label,
        date: v.balanceDate,
        currency: record.currency,
        status: "Reported",
        source: "Manual",
        amount: raw,
        available: null,
        unitPrice: null,
        override: "Yes",
      },
      old,
    );
    balance.balanceAt = balance.changed;
    return balance;
  }
  function recordFields(k, data) {
    const primary = {
      Account: ["accountType", "institution", "status"],
      Card: ["limit", "status"],
      Loan: ["principal", "rate", "due", "status"],
      Snapshot: ["account", "amount", "unitPrice", "available"],
      Entry: [
        "flow",
        "account",
        "amount",
        "category",
        "subcategory",
        "to",
        "received",
        "investment",
        "quantity",
        "status",
      ],
      Equity: ["identifier", "quantity", "costBasis"],
      Fund: ["identifier", "quantity", "costBasis"],
      International: ["identifier", "quantity", "costBasis"],
      Gold: ["weight", "karat", "costBasis"],
      FD: ["principal", "maturity", "maturityValue", "settlement"],
      Goal: ["goalType", "target", "due", "status"],
      Allocation: ["goal", "account", "amount", "status"],
      EPF: ["contribution"],
      PPF: ["contribution"],
    }[k];
    const keys = S.keys(k).filter((n) => !fundingFlags.includes(n)),
      fields = (list) => list.map((n) => field(k, n, data)).join("");
    if (!primary) return fields(keys) + fundingOption(k, data);
    const core = ["label", "currency", "date", ...primary];
    const extra = keys.filter((n) => !core.includes(n));
    return (
      fields(core) +
      "</div><details><summary>More options</summary>" +
      (["EPF", "PPF"].includes(k)
        ? note(
            "For a return, enter the opening total paid in, excluding interest. Later transfers are added automatically.",
          )
        : "") +
      '<div class="ffields">' +
      fields(extra) +
      fundingOption(k, data) +
      "</div></details><div>"
    );
  }
  function edit(k, old, defaults = {}, quick = false) {
    const data = old || defaults;
    check(!data.archivedAt, "Restore this account from Trash first.");
    check(!masked, "Reveal values to edit records.");
    const token = epoch;
    form(
      quick ? simpleNames[k] : (old ? "Edit " : "Add ") + k,
      quick
        ? quickFields(k)
        : note(
            "Leave unknown figures blank. Do not enter credentials, full card numbers or government IDs.",
          ) +
            (M.assets.includes(k) ? balanceFields(k, old) : "") +
            (k === "Entry" && data.recurring && !find(data.account)?.archivedAt
              ? '<label class="balance-confirm"><input type="checkbox" name="applyFuture"> Also update future payments on this schedule. Earlier payments stay unchanged.</label>'
              : "") +
            (k === "Snapshot"
              ? note(
                  "Use the total statement amount for this date. For a credit card enter available credit or outstanding debt. A manual total replaces the unit rate for this valuation.",
                )
              : "") +
            '<div class="ffields">' +
            recordFields(k, data) +
            (["Document", "Entry"].includes(k)
              ? file("file", "Private PDF or image · 1 MB", ".pdf,.png,.jpg,.jpeg", false)
              : "") +
            "</div>",
      async (v) => {
        if (v.file?.size) {
          check(
            v.file.size <= 1000000 &&
              ["application/pdf", "image/png", "image/jpeg"].includes(v.file.type),
            "Use a PDF, PNG or JPEG up to 1 MB.",
          );
          const a = new Uint8Array(await v.file.arrayBuffer());
          check(
            (v.file.type === "application/pdf" &&
              String.fromCharCode(...a.slice(0, 5)) === "%PDF-") ||
              (v.file.type === "image/png" && a[0] === 137 && a[1] === 80) ||
              (v.file.type === "image/jpeg" && a[0] === 255 && a[1] === 216),
            "File signature mismatch.",
          );
          v.attachment = { mime: v.file.type, bytes: V.b64(a) };
        }
        session(token);
        if (k === "Entry") {
          check(v.flow, "Choose a transaction type.");
          if (v.category?.startsWith("Invest · ")) {
            const link = investmentOptions().get(v.category);
            check(
              link && link.id === (v.flow === "Transfer" ? v.to : v.investment),
              "Select the investment again to confirm its link.",
            );
            v.category = "Investment";
          }
          if (!["Borrowing", "Lending"].includes(v.flow)) v.counterpart = "";
          const source = find(v.account);
          check(
            source && ["Account", "Card"].includes(source.kind) && source.aggregate !== "Yes",
            "Select a bank account or card, not a summary.",
          );
          v.currency = source.currency;
          if (v.counterpart && v.counterpart !== old?.counterpart) {
            const linked = find(v.counterpart);
            check(
              linked && linked.aggregate !== "Yes" && linked.status !== "Closed",
              "Select an open loan or receivable, not a summary.",
            );
          }
          if (M.internal.includes(v.flow)) {
            const dest = find(v.to);
            check(dest && dest.aggregate !== "Yes", "Choose a receiving account or card.");
            if (["FD", "PPF", "EPF"].includes(dest.kind)) {
              check(
                dest.status !== "Closed" && (!dest.start || dest.start <= v.date),
                "Choose an active deposit.",
              );
              check(
                known(
                  M.latest(
                    of("Snapshot").filter((s) => s.account === dest.id),
                    v.date,
                  )?.amount,
                ),
                "Enter a dated opening balance for this investment first. Use zero only for a new, empty deposit.",
              );
            }
            if (dest.currency === source.currency) v.received = "";
          }
          if (v.flow.startsWith("Investment ") && (!old || old.investment || old.flow !== v.flow)) {
            const target = find(v.investment);
            check(
              target && target.aggregate !== "Yes" && target.status !== "Closed",
              "Select an active investment to update both balances.",
            );
          }
          if (!v.flow?.startsWith("Investment ")) {
            v.investment = "";
            v.quantity = "";
            v.disposedCost = "";
          }
          if (!M.internal.includes(v.flow)) {
            v.to = "";
            v.received = "";
          }
          if (!v.fx && (!old || old.date !== v.date || old.account !== v.account))
            v.fx = M.latest(of("FX"), v.date)?.rate;
          if (v.repeat)
            check(
              v.status !== "Planned",
              "Post this transaction before scheduling the next occurrence.",
            );
          if (v.repeat)
            check(
              ["Income", "Expense"].includes(v.flow) && v.due && v.due > v.date,
              "Only income or expense can repeat. Set a future due date.",
            );
        }
        if (k === "Snapshot") {
          const instrument = find(v.account);
          if (!quick) {
            const changed = (field) => D(v[field]) !== D(old?.[field]);
            const totalChanged = changed("amount"),
              priceChanged = changed("unitPrice");
            if (instrument?.kind === "Card" && known(v.available)) {
              if (totalChanged && !changed("available") && known(v.amount)) v.available = "";
              else {
                const limit = D(instrument.limit);
                check(known(limit), "Set the card limit first.");
                const debt = limit - D(v.available);
                check(
                  !totalChanged || !known(v.amount) || D(v.amount) === debt,
                  "Amount and available credit disagree. Enter only one.",
                );
                v.amount = T(debt);
              }
            }
            if (known(v.unitPrice) && priceChanged) {
              const units = instrument && M.holdingAt(rows(), instrument, v.date).units;
              check(known(units), "Enter the total amount instead, or add units first.");
              const total = M.mul(units, D(v.unitPrice));
              check(
                !totalChanged || !known(v.amount) || D(v.amount) === total,
                "Enter a total or a unit price, or make them match.",
              );
              v.amount = T(total);
            } else if (totalChanged) v.unitPrice = "";
            if (totalChanged || priceChanged || changed("available")) {
              v.override = "Yes";
              v.source = "Manual";
            }
          }
        }
        if (!quick && S.keys(k).includes("access")) {
          for (const key of fundingFlags) v[key] = data[key];
          if (v.spendable)
            Object.assign(v, { access: "Liquid", eligible: "Confirmed", lien: "No" });
          else if (confirmedCash(data)) v.eligible = null;
        }
        const record = revise({ ...(quick ? quickRecord(k, v) : v), kind: k }, old);
        if (
          k === "Snapshot" &&
          (!old ||
            D(record.amount) !== D(old.amount) ||
            D(record.available) !== D(old.available) ||
            D(record.unitPrice) !== D(old.unitPrice))
        )
          record.balanceAt = record.changed;
        const balance = linkedBalance(record, v);
        const plan = v.applyFuture && record.recurring ? find(record.recurring) : null;
        if (v.applyFuture)
          check(
            plan && plan.id === data.recurring && ["Income", "Expense"].includes(record.flow),
            "Keep the original recurring payment link and use income or expense.",
          );
        const schedule = v.repeat
          ? revise({
              ...record,
              kind: "Recurring",
              frequency: v.frequency,
              due: v.due,
              status: "Reported",
              attachment: null,
            })
          : null;
        if (schedule) record.recurring = schedule.id;
        const update = (d) => {
          d.rows = d.rows.filter((r) => r.id !== record.id);
          d.rows.push(record);
          if (balance) {
            d.rows = d.rows.filter((r) => r.id !== balance.id);
            d.rows.push(balance);
          }
          if (schedule) d.rows.push(schedule);
          if (plan) {
            const revised = { ...plan };
            for (const field of [
              "account",
              "amount",
              "currency",
              "flow",
              "label",
              "category",
              "subcategory",
              "merchant",
              "method",
            ])
              revised[field] = record[field];
            d.rows = d.rows.map((x) => (x.id === plan.id ? revise(revised, x) : x));
          }
          if (
            !old &&
            record.kind === "Entry" &&
            record.recurring &&
            record.status === "Posted" &&
            !schedule
          ) {
            const orig = d.rows.find((x) => x.id === record.recurring);
            if (orig?.due) {
              const dt = new Date(orig.due),
                dayOfMonth = dt.getUTCDate(),
                months = { Monthly: 1, Quarterly: 3, Annual: 12 }[orig.frequency];
              dt.setUTCDate(1);
              dt.setUTCMonth(dt.getUTCMonth() + months);
              dt.setUTCDate(
                Math.min(
                  dayOfMonth,
                  new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth() + 1, 0)).getUTCDate(),
                ),
              );
              d.rows = d.rows.map((x) =>
                x.id === orig.id
                  ? revise({ ...orig, due: dt.toISOString().slice(0, 10) }, orig)
                  : x,
              );
            }
          }
          if (record.kind === "Employment" && known(record.amount)) {
            const income = d.rows.filter(
              (r) =>
                !r.deleted &&
                r.kind === "Budget" &&
                r.flow === "Income" &&
                r.frequency === "Monthly" &&
                r.currency === record.currency,
            );
            if (income.length === 1 && old && income[0].amount === old.amount)
              d.rows = d.rows.map((x) =>
                x.id === income[0].id ? revise({ ...x, amount: record.amount }, x) : x,
              );
          }
        };
        const trial = structuredClone(doc);
        update(trial);
        preflight(trial.rows);
        const possible =
          k === "Entry" &&
          M.duplicateGroups(trial.rows).some((g) => g.some((r) => r.id === record.id)) &&
          (!old ||
            old.status !== record.status ||
            M.duplicateGroups(rows()).every((g) => !g.some((r) => r.id === record.id)));
        const commit = () => {
          if (k === "Entry") allTransactions = true;
          return change((old ? "Revise " : "Add ") + k, update);
        };
        if (
          old ||
          k === "Entry" ||
          balance ||
          (k === "Snapshot" && !quick) ||
          record.status === "Approved" ||
          record.status === "Posted" ||
          record.approval === "Confirmed" ||
          old?.status === "Approved"
        ) {
          form(
            "Review proposed change",
            note(
              "This affects only your private records. No payment, booking or study change is sent.",
            ) +
              (plan
                ? note(
                    "Future payments will use " +
                      amount(D(record.amount), record.currency) +
                      " from " +
                      find(record.account).label +
                      ".",
                  )
                : "") +
              (possible
                ? '<label class="balance-confirm"><input type="checkbox" required name="distinct"><span>Possible duplicate. I verified this is a separate payment and want to count both.</span></label>'
                : "") +
              (k === "Entry" ? transactionImpact(stats().w, trial.rows, old, record) : "") +
              (balance
                ? note(
                    "Save statement balance · " +
                      balance.date +
                      " · " +
                      amount(D(balance.amount), balance.currency) +
                      (balance.version > 1
                        ? " · replaces this date’s valuation and retains its history."
                        : ""),
                  )
                : "") +
              (M.assets.includes(k) || k === "Snapshot"
                ? valuationPreview(trial.rows, balance || record)
                : "") +
              table(
                ["Field", "Value"],
                S.keys(k)
                  .filter((x) => record[x] && !fundingFlags.includes(x))
                  .map((x) => [e(S.title(k, x)), e(find(record[x])?.label || record[x])]),
              ),
            commit,
            "Approve change",
          );
        } else await commit();
      },
      quick ? (k === "Entry" ? "Review transaction" : "Save") : "Review and save",
    );
    const editor = q(".fform", dialog);
    editor.classList.add("sheet-editor");
    if (old && cashKinds.includes(k)) {
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "remove-account";
      remove.textContent =
        k === "Card" ? "Delete card" : k === "Loan" ? "Delete loan" : "Delete account";
      remove.onclick = () => archive([old, ...of("Snapshot").filter((s) => s.account === old.id)]);
      q(".fform", dialog).append(remove);
    }
    if (!quick && ["EPF", "PPF"].includes(k)) {
      const f = q(".fform", dialog);
      const describeContribution = () => {
        q("#linked-amount", f).textContent = f.elements.contribution.value.trim()
          ? f.elements.currency.value + " " + f.elements.contribution.value.trim()
          : "Enter the contribution below first.";
      };
      f.elements.contribution.oninput = describeContribution;
      f.elements.currency.onchange = describeContribution;
      describeContribution();
      f.elements.useContribution.onchange = () => {
        f.elements.balanceValue.disabled = f.elements.useContribution.checked;
      };
    }
    if (!quick && k === "Allocation") {
      const f = q(".fform", dialog);
      const guidance = document.createElement("p");
      guidance.className = "fnote";
      guidance.setAttribute("role", "status");
      f.prepend(guidance);
      f.elements.account.onchange = () => {
        const account = find(f.elements.account.value);
        if (account) f.elements.currency.value = account.currency;
        const item =
          account &&
          M.worth(
            rows(),
            account.currency,
            f.elements.date.value || asof,
            doc.settings.stale,
          ).items.find((i) => i.a.id === account.id);
        guidance.textContent = !account
          ? "Choose a funding source to check the available balance."
          : !item || item.stale || !known(item.native)
            ? "Update the dated balance in Accounts or Investments before allocating funds."
            : !item.liquid
              ? "Choose a spendable account. You can confirm available money under More options on its account card."
              : "Available after allocations: " + amount(item.free, account.currency);
      };
      f.elements.date.onchange = f.elements.account.onchange;
      f.elements.account.onchange();
    }
    if (!quick && k === "Entry") {
      const f = q(".fform", dialog);
      f.elements.account.onchange = () => {
        const account = find(f.elements.account.value);
        if (account) f.elements.currency.value = account.currency;
      };
      f.elements.currency.disabled = true;
    }
    if (k === "Entry") {
      const f = q(".fform", dialog),
        options = investmentOptions(),
        el = f.elements;
      const reflect = () => {
        const id =
          el.flow.value === "Transfer"
            ? el.to.value
            : el.flow.value === "Investment purchase"
              ? el.investment.value
              : null;
        const match = [...options].find(([, r]) => r.id === id);
        if (match) el.category.value = match[0];
        else if (options.has(el.category.value) || el.category.value === "Investment")
          el.category.value = "";
      };
      let autoLabel = old && old.label === find(old.investment || old.to)?.label ? old.label : "";
      el.category.oninput = () => {
        const target = options.get(el.category.value);
        if (!target) return;
        const unit = S.refs.investment.includes(target.kind);
        el.flow.value = unit ? "Investment purchase" : "Transfer";
        el.to.value = unit ? "" : target.id;
        el.investment.value = unit ? target.id : "";
        el.flow.onchange?.();
        if (!el.label.value || el.label.value === autoLabel) {
          autoLabel = target.label;
          el.label.value = autoLabel;
        }
      };
      for (const control of [el.to, el.investment, el.flow])
        control.addEventListener("change", reflect);
      if (old && (!old.category || old.category === "Investment")) reflect();
    }
    if (quick && k === "Entry") {
      const f = q(".fform", dialog);
      f.elements.flow.onchange = () => {
        q("#walletTo").hidden = !M.internal.includes(f.elements.flow.value);
        for (const opt of f.elements.to.options) {
          const kind = find(opt.value)?.kind;
          opt.disabled =
            !!kind &&
            (f.elements.flow.value === "Card repayment"
              ? kind !== "Card"
              : f.elements.flow.value !== "Transfer" && !["Account", "Card"].includes(kind));
          if (opt.selected && opt.disabled) f.elements.to.value = "";
        }
        q("#walletDebt").hidden = !["Lending", "Borrowing"].includes(f.elements.flow.value);
        q("#walletHolding").hidden = !f.elements.flow.value.startsWith("Investment ");
      };
      f.elements.to.onchange = () => {
        const target = find(f.elements.to.value);
        if (f.elements.flow.value !== "Transfer" || !S.refs.investment.includes(target?.kind))
          return;
        f.elements.flow.value = "Investment purchase";
        f.elements.investment.value = target.id;
        f.elements.to.value = "";
        f.elements.flow.onchange();
        f.elements.category.value =
          [...investmentOptions()].find(([, r]) => r.id === target.id)?.[0] || "Investment";
        f.elements.quantity.focus();
      };
      f.elements.repeat.onchange = () => (q("#walletRepeat").hidden = !f.elements.repeat.checked);
    }
  }
  function records(k) {
    const positions = M.assets.includes(k)
      ? new Map(stats().w.items.map((i) => [i.a.id, i]))
      : null;
    const all = of(k),
      list = all
        .filter((r) =>
          [
            r.label,
            r.status,
            r.date,
            ...Object.keys(S.refs).map((field) => r[field] && find(r[field])?.label),
          ]
            .join(" ")
            .toLowerCase()
            .includes(filter.toLowerCase()),
        )
        .sort((a, b) =>
          sort === "Label"
            ? a.label.localeCompare(b.label)
            : sort === "Oldest"
              ? a.date.localeCompare(b.date)
              : b.date.localeCompare(a.date),
        );
    pageNo = Math.min(pageNo, Math.max(0, Math.ceil(list.length / 15) - 1));
    const slice = list.slice(pageNo * 15, pageNo * 15 + 15);
    return panel(
      sectionName(k) + " · " + all.length,
      (k === "Entry"
        ? note(
            "Manage the original wallet records here. Planned transactions do not change balances.",
          )
        : help[k]
          ? note(help[k]) +
            (masked
              ? tools(button("mask", "Reveal to add records"))
              : tools(
                  ["Entry", "Snapshot"].includes(k) && !bankAccounts().length
                    ? button("quick", "Add a bank account first", "Account", true)
                    : button("quick", "Quick add", k, true),
                ))
          : note(sectionHelp[k])) +
        tools(
          k === "Entry"
            ? button("go", "Daily wallet", "Wallet")
            : button("add", help[k] ? "Full form" : "Add " + k, k, !help[k]),
          button("import", "Import table", k),
          button("batch", "Import history"),
          button("bulk", "Delete selected"),
        ) +
        '<form id="ffind">' +
        input("q", "Filter", filter) +
        pick("sort", "Order", ["Newest", "Oldest", "Label"], sort) +
        "<button>Search</button></form>" +
        (slice.length
          ? table(
              ["Select", "Record", "As of", "Status", "Details", "Actions"],
              slice.map((r) => [
                '<input type="checkbox" aria-label="Select record" data-row="' + e(r.id) + '">',
                "<span>" +
                  e(show(k === "Snapshot" ? find(r.account)?.label || r.label : r.label)) +
                  "</span>" +
                  (positions
                    ? note(
                        positions.has(r.id)
                          ? "Value · " + amount(positions.get(r.id).native, r.currency)
                          : "Outside this position",
                      )
                    : ""),
                e(r.date),
                e(r.status),
                k === "Snapshot"
                  ? e(amount(D(r.amount), r.currency)) + note("Statement value")
                  : e(
                      show(
                        S.keys(k)
                          .filter(
                            (x) =>
                              ![
                                "label",
                                "date",
                                "status",
                                "source",
                                "notes",
                                ...fundingFlags,
                              ].includes(x) && r[x],
                          )
                          .slice(0, 3)
                          .map((x) => S.title(k, x) + " " + (find(r[x])?.label || r[x]))
                          .join(" · ") || "Unknown",
                      ),
                    ) +
                    " " +
                    e(r.currency),
                tools(
                  button("edit", "Open", r.id),
                  button("delete", "Delete", r.id),
                  button("history", "History", r.id),
                  r.attachment ? button("attachment", "Download", r.id) : "",
                  k === "Recurring" ? button("confirm", "Confirm occurrence", r.id) : "",
                ),
              ]),
            )
          : note("No matching records. Actual values remain unknown until entered.")) +
        tools(
          pageNo ? button("prev", "Previous") : "",
          list.length > (pageNo + 1) * 15 ? button("next", "Next") : "",
        ),
    );
  }

  function preview(list, privateSeed = false) {
    const existing = new Set(doc.rows.map((r) => r.seed).filter(Boolean));
    const prepared = list
      .filter((r) => !r.seed || !existing.has(r.seed))
      .map((r) => ({ ...revise(r), seed: r.seed }));
    const staged = M.stage(
      rows(),
      prepared.filter((r) => r.kind === "Entry"),
    );
    const liveKeys = new Set(rows().map((r) => JSON.stringify(S.normalize(r))));
    const fresh = prepared.filter((r) => {
      if (r.kind === "Entry") return staged.fresh.includes(r);
      const key = JSON.stringify(S.normalize(r));
      if (liveKeys.has(key)) return false;
      liveKeys.add(key);
      return true;
    });
    check(fresh.length, "No new records. All rows already exist.");
    preflight([...doc.rows, ...fresh]);
    form(
      "Review import",
      note(
        fresh.length +
          " new · " +
          (list.length - fresh.length) +
          " duplicates skipped. " +
          (privateSeed
            ? "Proposals and reported metadata only."
            : "No transactions post automatically."),
      ) +
        table(
          ["Kind", "Label", "Date", "Amount", "Status"],
          fresh.map((r) => [
            e(r.kind),
            e(show(r.label)),
            e(r.date),
            e(amount(D(r.amount), r.currency)),
            e(r.status),
          ]),
        ),
      () =>
        change(
          "Approve import",
          (d) => {
            const id = uuid();
            d.batches.push({ id, date: day(), count: fresh.length });
            d.rows.push(...fresh.map((r) => ({ ...r, batch: id })));
          },
          { snapshot: true },
        ),
      "Approve import",
    );
  }
  function imports(k) {
    check(!masked, "Reveal values before previewing imports.");
    const token = epoch;
    form(
      "Map a statement",
      note(
        "CSV or XLSX · first sheet, ISO dates and plain decimals. Up to 500 rows. Use exact account labels. Transactions enter as planned.",
      ) + file("data", "Local statement", ".csv,.xlsx"),
      async (v) => {
        const [header, ...lines] = await F.sheet(v.data);
        session(token);
        check(
          header && lines.length && lines.length <= 500 && header.length <= 100,
          "Invalid table dimensions.",
        );
        const names = S.keys(k).filter((n) => !(n === "status" && k === "Entry"));
        form(
          "Map columns",
          '<div class="ffields">' +
            names
              .map((x) =>
                pick(
                  x,
                  S.title(k, x),
                  [["", "Unmapped"], ...header.map((h, i) => [String(i), h])],
                  String(header.findIndex((h) => h.toLowerCase() === x.toLowerCase())),
                ),
              )
              .join("") +
            "</div>",
          (map) => {
            preview(
              lines.map((line) => {
                const row = { kind: k, status: S.stat(k)[0], source: "Statement" };
                for (const x of names)
                  if (map[x] !== "") {
                    let value = line[+map[x]];
                    if (S.refs[x] && value) {
                      const refs = rows().filter(
                        (r) => r.label === value && S.refs[x].includes(r.kind),
                      );
                      check(refs.length === 1, "Use an unambiguous linked label.");
                      value = refs[0].id;
                    }
                    row[x] = value;
                  }
                if (["Approved", "Posted", "Verified", "Complete"].includes(row.status))
                  row.status = S.stat(k)[0];
                if (row.approval === "Confirmed") row.approval = "Pending";
                return row;
              }),
            );
          },
          "Preview",
        );
      },
      "Read columns",
    );
  }
  function loadSeed() {
    const token = epoch;
    check(!masked, "Reveal values before previewing.");
    form(
      "Private starting plan",
      file("data", "Encrypted seed", ".seed") + file("key", "Matching local key", ".key"),
      async (v) => {
        const box = await json(v.data);
        check(box.schema === "seed-1" && v.key.size < 100, "Select a valid seed and key.");
        const k = await crypto.subtle.importKey(
          "raw",
          V.raw((await v.key.text()).trim()),
          "AES-GCM",
          false,
          ["decrypt"],
        );
        const data = JSON.parse(
          new TextDecoder().decode(
            await crypto.subtle.decrypt({ name: "AES-GCM", iv: V.raw(box.iv) }, k, V.raw(box.body)),
          ),
        );
        session(token);
        check(
          data.length < 500 &&
            data.every(
              (r) => r.seed && !["Entry", "Snapshot", "Trade", "Allocation"].includes(r.kind),
            ),
          "Invalid seed.",
        );
        preview(data, true);
      },
      "Preview locally",
    );
  }
  function archive(list, batch) {
    check(list.length, "Select at least one record.");
    if (batch)
      check(
        list.every((r) => r.version === 1),
        "A batch row was edited. Review and delete individually.",
      );
    check(!masked, "Select Reveal before deleting records.");
    const accounts = new Set(
      batch ? [] : list.filter((r) => cashKinds.includes(r.kind)).map((r) => r.id),
    );
    if (accounts.size) {
      const dependants = rows().filter(
        (r) =>
          accounts.has(r.account) &&
          ["Snapshot", "Allocation", "Statement", "Reconciliation"].includes(r.kind),
      );
      list = [...new Set([...list, ...dependants])];
    }
    const links = linkedTo(list, rows());
    const removedIds = new Set(list.map((r) => r.id));
    const kept = new Set(
      list
        .filter(
          (r) =>
            accounts.has(r.account) &&
            ["Allocation", "Statement", "Reconciliation"].includes(r.kind),
        )
        .map((r) => r.account),
    );
    const blocked = links.filter((r) => {
      const refs = Object.keys(S.refs)
        .map((k) => r[k])
        .filter((id) => removedIds.has(id));
      if (refs.some((id) => !accounts.has(id))) return true;
      refs.forEach((id) => kept.add(id));
      return false;
    });
    if (blocked.length) return explainLinks(blocked);
    form(
      batch
        ? "Roll back import"
        : "Delete " + (list.length === 1 ? "record?" : list.length + " records?"),
      note(
        accounts.size
          ? "Remove the account balance and release its goal allocations. Transactions retained: " +
              links.filter((r) => r.kind === "Entry").length +
              ". Transfers still count on the other account. Recurring payments pause until you restore the account from Trash."
          : "These records will leave your totals. You can restore them from Trash.",
      ) +
        table(
          ["Record", "Section", "Date"],
          list.map((r) => [e(r.label), e(sectionName(r.kind)), e(r.date)]),
        ),
      () =>
        change(
          batch ? "Roll back import" : "Soft delete",
          (d) => {
            const deletedAt = stamp();
            for (const r of d.rows)
              if (removedIds.has(r.id)) {
                if (kept.has(r.id)) {
                  r.archivedAt = deletedAt;
                  r.beforeArchive = { status: r.status, retain: r.retain ?? null };
                  r.status = "Closed";
                  r.retain = "No";
                } else {
                  r.deleted = deletedAt;
                  if (kept.has(r.account)) r.removedWith = r.account;
                }
                r.version++;
              }
            if (batch) d.batches.find((b) => b.id === batch).reversed = stamp();
          },
          { snapshot: true },
        ),
      batch ? "Roll back import" : "Move to Trash",
    );
  }
  function horizon() {
    const year = +asof.slice(0, 4),
      month = +asof.slice(5, 7),
      length = { Monthly: 1, Quarterly: 3, Annual: 12, "CA year": 12 }[period];
    const i = period === "CA year" ? 3 : Math.floor((month - 1) / length) * length;
    return new Date(Date.UTC(period === "CA year" ? M.fiscal(asof) : year, i, 1))
      .toISOString()
      .slice(0, 10);
  }
  let totalsCache;
  function stats() {
    const base = doc.settings.base,
      start = horizon();
    if (
      totalsCache?.doc === doc &&
      totalsCache.asof === asof &&
      totalsCache.start === start &&
      totalsCache.base === base
    )
      return totalsCache.value;
    const w = M.worth(rows(), base, asof, doc.settings.stale),
      s = M.savings(rows(), base, horizon(), asof),
      b = M.budget(rows(), base, w.rate);
    const value = { base, w, s, b };
    totalsCache = { doc, asof, start, base, value };
    return value;
  }
  function warnings() {
    const alerts = [];
    for (const r of rows()) {
      if (hiddenAccountRow(r)) continue;
      if (
        r.due &&
        r.due <= new Date(Date.parse(day()) + dayMs * 30).toISOString().slice(0, 10) &&
        !["Closed", "Complete", "Deferred"].includes(r.status)
      )
        alerts.push(r.kind + " · due " + r.due);
      if (
        r.kind === "Rule" &&
        (!r.checked || Date.parse(day()) - Date.parse(r.checked) > dayMs * 90)
      )
        alerts.push("Review source currency · " + r.jurisdiction);
      if (r.kind === "Policy" && (!r.coverage || !r.expiry))
        alerts.push("Coverage or expiry unknown");
      if (r.kind === "Compliance" && r.approval !== "Confirmed")
        alerts.push(show(r.label) + " · pending review");
      if (r.kind === "FD" && r.maturity && r.maturity <= asof) alerts.push("Check matured deposit");
    }
    return alerts;
  }
  const dayMs = 86400000;
  const fundingFlags = ["access", "eligible", "lien"];
  const confirmedCash = (r) =>
    r?.access === "Liquid" && r.eligible === "Confirmed" && r.lien === "No";
  function fundingOption(k, r) {
    if (!S.keys(k).includes("access")) return "";
    if (r.lien === "Yes" || r.access === "Restricted" || r.eligible === "Ineligible")
      return note(
        "This holding has a saved restriction. Its balance is excluded from cash available for manual allocations.",
      );
    return (
      '<label class="balance-confirm"><input type="checkbox" name="spendable" ' +
      (confirmedCash(r) ? "checked" : "") +
      "><span>I can use this money now, without selling an investment or releasing a guarantee. Only confirm this to use the balance for manual goal allocations.</span></label>"
    );
  }
  function actionItems(w) {
    if (masked) return "";
    const tasks = [];
    const add = (title, why, action, text, id) =>
      tasks.push(
        "<li><div><strong>" +
          e(title) +
          "</strong>" +
          note(why) +
          "</div>" +
          button(action, text, id) +
          "</li>",
      );
    const rates =
      w.items.some((i) => i.a.currency !== doc.settings.base) ||
      of("Budget").some((r) => r.currency !== doc.settings.base);
    const fx = M.latest(of("FX"), asof);
    if (rates && (!w.rate || Date.parse(asof) - Date.parse(fx.date) > doc.settings.stale * dayMs))
      add(
        "Exchange rate",
        "Enter INR per AED on or before " +
          asof +
          ". Missing rates exclude foreign balances from converted totals.",
        "quick",
        "Add rate",
        "FX",
      );
    for (const i of w.items) {
      const a = i.a;
      if (a.kind === "Gold" && (!known(a.costBasis) || !known(a.weight)))
        add(
          a.label,
          "Check net weight in grams and purchase cost. These describe the holding separately from its valuation.",
          "edit",
          "Review gold",
          a.id,
        );
      if (!known(i.native)) {
        const later = of("Snapshot").some((r) => r.account === a.id && r.date > asof);
        const hint = ["EPF", "PPF"].includes(a.kind)
          ? "Enter the closing balance on your statement. Contributions alone do not establish the balance."
          : a.kind === "Card"
            ? "Enter outstanding debt or set a credit limit and available credit."
            : "Enter the total statement value in " + a.currency + " and its date.";
        add(
          a.label,
          later
            ? "A later statement exists. Move “Show totals as of” forward or enter the historical balance."
            : hint,
          "edit",
          "Enter balance",
          a.id,
        );
      } else if (i.snap && Date.parse(asof) - Date.parse(i.snap.date) > doc.settings.stale * dayMs)
        add(
          a.label,
          "Last valuation " +
            i.snap.date +
            ". Check a newer statement before using it for planning.",
          "edit",
          "Review value",
          a.id,
        );
      if (
        ["Equity", "International", "Fund"].includes(a.kind) &&
        (!known(i.units) || !known(i.cost))
      )
        add(
          a.label,
          "Enter opening units and cost basis from your purchase records. Do not count later wallet purchases twice.",
          "edit",
          "Review holding",
          a.id,
        );
    }
    for (const r of of("Budget"))
      if (!known(r.amount) || !r.frequency)
        add(
          r.label,
          "Enter the planned amount and how often it occurs.",
          "edit",
          "Review budget",
          r.id,
        );
    for (const r of of("Entry"))
      if (r.status === "Posted" && r.currency !== doc.settings.base && !r.fx && r.date <= asof)
        add(
          r.label,
          "Enter the INR per AED rate from the transaction date to include this cash flow.",
          "edit",
          "Review rate",
          r.id,
        );
    const essential = of("Budget").filter((r) => r.flow === "Expense" && r.essential === "Yes");
    if (!essential.length || essential.some((r) => !known(r.amount)))
      add(
        "Emergency reserve",
        "Mark essential expenses in Budget and enter each amount and frequency to calculate the reserve.",
        "go",
        "Open budget",
        "Budget",
      );
    if (!tasks.length) return "";
    return (
      '<details class="finance-tasks"><summary>Action items · ' +
      tasks.length +
      "</summary><ul>" +
      tasks.join("") +
      "</ul></details>"
    );
  }
  function liquidityHint(w, free = false) {
    if (!w.items.some((i) => i.liquid))
      return "No cash confirmed for manual allocations. Automatic estimates still use saved balances.";
    const missing = w.items.filter((i) => i.liquid && !known(i.amount)).length;
    return (
      (missing ? missing + " missing balances or rates. " : "") +
      (free ? "Eligible cash less approved earmarks." : "Money you confirmed is available now.")
    );
  }
  function position(withTasks = true) {
    const { w, base } = stats();
    const quote = M.latest(of("FX"), asof);
    return (
      tiles(
        tile(
          w.missing || w.net === null ? "Partial position" : "Total position",
          amount(w.net),
          w.missing + " missing · " + w.stale + " stale",
        ),
        tile("Gross liquidity", amount(w.gross), liquidityHint(w)),
        tile("Unallocated", amount(w.free), liquidityHint(w, true)),
        tile(
          "INR per AED",
          show(quote?.rate),
          quote
            ? quote.date +
                " · " +
                (Date.parse(asof) - Date.parse(quote.date) > doc.settings.stale * dayMs
                  ? "Stale"
                  : show(quote.source))
            : "Manual quote required",
        ),
      ) +
      (withTasks ? actionItems(w) : "") +
      (tab === "Assets" ? "" : tools(button("go", "View current holdings", "Assets")))
    );
  }
  function flowTarget(key) {
    const { b, base } = stats();
    if (key === "Income" || key === "Expense") {
      const incomplete = b.entries.find((x) => x.flow === key && !known(x.monthly));
      if (incomplete && known(incomplete.amount)) return ["Add exchange rate", "FX", "rate"];
      return [
        incomplete
          ? "Update amount"
          : key === "Income"
            ? "Add monthly income"
            : "Add monthly expense",
        "Budget",
        "amount",
        incomplete?.id,
        key,
      ];
    }
    const start = key === "month" ? asof.slice(0, 7) + "-01" : horizon();
    const missing = of("Entry").find(
      (r) => r.date >= start && r.date <= asof && M.cashLegs(r, base).some((l) => !known(l.value)),
    );
    return missing
      ? ["Add transaction exchange rate", "Entry", "fx", missing.id]
      : ["Record a transaction", "Entry", "amount"];
  }
  function flowTile(title, value, key, hint = "") {
    if (masked || known(value)) return tile(title, amount(value), hint);
    return (
      '<button type="button" class="ftile review-trigger" data-fin="flowInput" data-key="' +
      key +
      '"><small>' +
      e(title) +
      "</small><strong>Unknown</strong><span>" +
      e(flowTarget(key)[0]) +
      " →</span></button>"
    );
  }
  function flows() {
    const { b, s } = stats();
    const actual = M.savings(rows(), doc.settings.base, asof.slice(0, 7) + "-01", asof);
    const remaining =
      known(b.expense) && known(actual.expense) && !actual.missing
        ? b.expense - actual.expense
        : null;
    return (
      tiles(
        flowTile(
          "Monthly budget left",
          remaining,
          known(b.expense) ? "month" : "Expense",
          "Planned expenses less posted spending, net of refunds and fees",
        ),
        flowTile("Planned monthly income", b.income, "Income"),
        flowTile("Planned monthly outflow", b.expense, "Expense", "Annual funds divided by 12"),
        flowTile("Planned surplus", b.surplus, known(b.income) ? "Expense" : "Income"),
        flowTile("Posted savings", s.saved, "posted", "Posted income less spending"),
      ) +
      panel(
        "Income and spending",
        note(
          "Posted income " +
            amount(s.income) +
            " · expenses and fees " +
            amount(s.expense) +
            " · " +
            horizon() +
            " to " +
            asof,
        ) +
          (b.entries.length
            ? table(
                ["Plan", "Frequency", "Monthly equivalent"],
                b.entries.map((x) => [e(show(x.label)), e(x.frequency), e(amount(x.monthly))]),
              )
            : note("Add a budget to compare planned and actuals.")),
      )
    );
  }
  function goalView() {
    const { w } = stats();
    return panel(
      "Confirmed allocations",
      note(
        "Only approved allocations backed by current, eligible assets count. Missing evidence keeps readiness open.",
      ) +
        (of("Goal").length
          ? table(
              ["Goal", "Target", "Funded", "Remaining", "Deadline"],
              of("Goal").map((g) => {
                const x = P.goal(rows(), g, asof, w.rate);
                return [
                  e(show(g.label)),
                  e(amount(D(g.target), g.currency)),
                  e(amount(x.funded, g.currency)),
                  e(amount(x.gap, g.currency)),
                  e(g.due || "Unconfirmed"),
                ];
              }),
            )
          : note("Propose a goal and record a verified funding source.")),
    );
  }
  function gates() {
    const requirements = {
      Marriage: [
        "Agreed date and contribution",
        "Debt-free funding",
        "Reserve protected",
        "Household forecast",
      ],
      Villa: [
        "Marriage funded",
        "Title and eligibility verified",
        "Upfront funds available",
        "Lower-income EMI stress passed",
        "Reserve and transition protected",
        "Maintenance budget",
      ],
      Resignation: [
        "Career choice confirmed",
        "Leave explored",
        "Family, medical and EMI included",
        "No duplicated reserves",
        "Re-entry plan",
        "Explicit approval",
      ],
      Land: ["Land type and title verified", "Written eligibility", "Affordability reviewed"],
    };
    const { w } = stats();
    return panel(
      "Readiness checks",
      note(
        "Each gate requires evidence, an approved funded goal and explicit sign-off. A completed checklist never executes a decision.",
      ) +
        Object.entries(requirements)
          .map(([gate, items]) => {
            const approved = of("Gate").filter(
              (x) => x.gate === gate && x.approval === "Confirmed" && x.evidence,
            );
            const goals = of("Goal").filter(
              (x) =>
                x.goalType === (gate === "Resignation" ? "Transition" : gate) &&
                x.status === "Approved" &&
                x.due,
            );
            const ready = goals.some((g) => {
              const gap = P.goal(rows(), g, asof, w.rate).gap;
              return (
                known(gap) &&
                gap <= 0n &&
                items.every((item) => approved.some((r) => r.criteria === item && r.goal === g.id))
              );
            });
            return (
              "<details><summary>" +
              gate +
              " · " +
              (ready ? "Evidence recorded" : "Pending") +
              "</summary>" +
              items.map((item) => button("criterion", item, gate + "|" + item)).join("") +
              "</details>"
            );
          })
          .join(""),
    );
  }
  function scenarioView() {
    const { base } = stats();
    return panel(
      "Compare proposals",
      note(
        "Assumptions only. Salary replaces budgeted income. Extra monthly expenses, unfunded deadlines and approved commitments reduce available cash. No liquidation assumed.",
      ) +
        (of("Scenario").length
          ? of("Scenario")
              .map((r) => {
                const rate = D(r.rate) ?? M.worth(rows(), base, asof).rate;
                const surplus = M.budget(rows(), "AED", rate).surplus;
                const projection = M.convert(surplus, "AED", "INR", rate);
                const forecast = r.currency === base ? P.forecast(rows(), asof, 36, base, r) : [];
                const runway = P.runway(D(r.cost), r.months, D(r.oneOff), D(r.buffer));
                const fi = P.fi(D(r.annual), D(r.withdrawal), D(r.inflation), r.years);
                const emi = P.emi(D(r.principal), D(r.interest), r.term);
                return (
                  "<h3>" +
                  e(show(r.label)) +
                  "</h3>" +
                  tiles(
                    tile(
                      "Planned monthly surplus",
                      amount(surplus, "AED"),
                      "Budget at scenario FX, before stress adjustments",
                    ),
                    tile(
                      "Annual equivalent",
                      amount(known(projection) ? projection * 12n : null, "INR"),
                    ),
                    tile(
                      "36 months at constant FX",
                      amount(known(projection) ? projection * 36n : null, "INR"),
                      "Before goals and commitments",
                    ),
                    tile("36-month low", amount(forecast.at(-1)?.low)),
                    tile("Monthly loan payment", amount(emi, r.currency)),
                    tile("Transition runway", amount(runway, r.currency)),
                    tile("Illustrative FI target", amount(fi, r.currency)),
                  ) +
                  (forecast.length
                    ? "<details><summary>" +
                      forecast.filter((x) => x.breach).length +
                      " months below floor</summary>" +
                      table(
                        ["Month", "Due", "End cash", "Status"],
                        forecast.map((x) => [
                          e(x.date),
                          e(amount(x.committed)),
                          e(amount(x.cash)),
                          x.breach ? "Below floor" : "Within floor",
                        ]),
                      ) +
                      "</details>"
                    : note(
                        "Forecast incomplete. Check base currency, verified liquidity, reserve floor, income, expenses, FX and funding.",
                      ))
                );
              })
              .join("")
          : note("Add a scenario to model cash flow, rates, inflation and leave.")),
    );
  }
  function details(k) {
    const { w } = stats(),
      a = of(k);
    if (k === "Goal" || k === "Allocation") return goalView();
    if (k === "Budget" || k === "Entry") return flows();
    if (k === "Scenario") return scenarioView();
    if (k === "Gate") return gates();
    if (k === "Snapshot") return position();
    if (k === "Travel") {
      const trips = a.filter((r) => r.country === "India");
      return panel(
        "Days in India",
        note(
          "FY " +
            M.fiscal(asof) +
            " · arrival and departure included · " +
            (P.travel(trips, M.fiscal(asof)) ?? "unknown") +
            " days. Tax and foreign exchange residency require separate professional reviews.",
        ),
      );
    }
    if (k === "Rule")
      return panel(
        "Official references",
        note(
          "Dates reflect source checks. No tax, eligibility or repatriation decision is automated.",
        ) +
          a
            .map((r) =>
              note(
                r.jurisdiction +
                  " · " +
                  show(r.label) +
                  " · " +
                  P.professional(r) +
                  " · checked " +
                  (r.checked || "unknown") +
                  " · effective " +
                  (r.effective || "pending") +
                  " · " +
                  show(r.url),
              ),
            )
            .join(""),
      );
    if (!a.length) return "";
    const metric = (title, fn) =>
      panel(
        title,
        table(
          ["Record", "Result"],
          a.map((r) => [e(show(r.label)), e(fn(r))]),
        ),
      );
    if (k === "Reconciliation")
      return metric("Opening + postings − closing", (r) =>
        amount(M.reconcile(rows(), r), r.currency),
      );
    if (k === "Card")
      return metric("Statement balance / limit", (r) => {
        const n = w.items.find((i) => i.a.id === r.id)?.native;
        return known(n) && D(r.limit) > 0n
          ? show(T(M.div(n * 100n * M.unit, D(r.limit)), 2)) + "%"
          : "Unknown";
      });
    if (k === "FD")
      return metric("Gross maturity · accrued interest", (r) => {
        const principal = D(r.principal),
          v = P.fd(principal, D(r.rate), r.periods, r.compounds),
          now = P.fd(principal, D(r.rate), r.elapsed, r.compounds);
        return (
          amount(D(r.maturityValue) ?? v, r.currency) +
          " · " +
          amount(known(now) ? now - principal : null, r.currency)
        );
      });
    if (k === "Gold")
      return metric("Estimated resale value", (r) =>
        amount(P.gold(D(r.weight), D(r.purity), D(r.price), D(r.charges)), r.currency),
      );
    if (k === "Loan")
      return panel(
        "Payment schedules",
        a
          .map(
            (r) =>
              "<details><summary>" +
              e(show(r.label)) +
              " · " +
              e(amount(P.emi(D(r.principal), D(r.rate), r.months), r.currency)) +
              "</summary>" +
              table(
                ["Month", "Payment", "Interest", "Balance"],
                P.amortize(D(r.principal), D(r.rate), r.months, D(r.extra) ?? 0n).map((x) => [
                  x.month,
                  ...[x.paid, x.interest, x.outstanding].map((v) => e(amount(v, r.currency))),
                ]),
              ) +
              "</details>",
          )
          .join(""),
      );
    if (k === "Employment")
      return metric("Conditional gratuity estimate", (r) =>
        r.approval === "Confirmed" && r.evidence && r.basic && r.service && r.ruleFactor
          ? amount(M.mul(M.mul(D(r.basic), D(r.service)), D(r.ruleFactor)), r.currency)
          : "Pending contract and professional confirmation",
      );
    if (["Equity", "Fund", "International"].includes(k))
      return panel(
        "Specific-lot performance",
        note(
          "Absolute return uses total purchase outlays. CAGR requires one initial outlay. XIRR uses dated net flows and terminal value.",
        ) +
          a
            .map((r) => {
              const x = P.holding(rows(), r.id, asof);
              const item = w.items.find((i) => i.a.id === r.id);
              if (item && x.state === "No verified trades")
                return (
                  "<h3>" +
                  e(show(r.label)) +
                  "</h3>" +
                  tiles(
                    tile("Current value", amount(item.native, r.currency)),
                    tile("Cost basis", amount(item.cost, r.currency)),
                    tile(
                      "Unrealized",
                      amount(
                        known(item.cost) && known(item.native) ? item.native - item.cost : null,
                        r.currency,
                      ),
                    ),
                  ) +
                  note(
                    "Add verified trade dates and costs for realized returns and annualized performance.",
                  )
                );
              return (
                "<h3>" +
                e(show(r.label)) +
                "</h3>" +
                note(x.state) +
                tiles(
                  ...["remaining", "realized", "unrealized", "distributions", "fees", "taxes"].map(
                    (k) => tile(k, amount(x[k], r.currency)),
                  ),
                  tile("Absolute %", show(T(x.absolute, 2))),
                  tile("CAGR %", show(T(x.cagr, 2))),
                  tile(
                    "XIRR %",
                    x.xirr?.state === "Estimate"
                      ? show((100 * x.xirr.rate).toFixed(2))
                      : x.xirr?.state || "Unknown",
                  ),
                )
              );
            })
            .join(""),
      );
    if (k === "Exposure")
      return metric("Issuer overlap · instruments", (r) =>
        show(new Set(a.filter((t) => t.issuer === r.issuer).map((x) => x.account)).size),
      );
    return "";
  }

  async function links() {
    const token = epoch;
    const data = await V.capture();
    session(token);
    const records = data.stores;
    const tech = mergeFinancialMilestones(records["arjuna-skillforge-2027"]?.items || []);
    const cfg =
      records["arjuna-mission"]?.items.find((r) => r.id === "plan")?.payload?.config ||
      Mission.defaults;
    const phases = Mission.phases(cfg);
    const list = [
      ...tech.map((r) => ({ id: r.id, date: r.date, label: r.title, domain: "Technical" })),
      ...phases.map((p) => ({ id: "phase-" + p.i, date: p.start, label: p.title, domain: "UPSC" })),
    ];
    const conflicts = Mission.conflicts(tech, [], cfg);
    const cap = Mission.capacity(day(), cfg);
    modal(
      "Read-only milestone planning",
      note(
        "Local workspace only · " +
          cap.mode +
          " week · " +
          cap.up +
          " h UPSC · " +
          cap.recommended +
          " h personal Technical · " +
          conflicts.length +
          " protected-window conflicts. Exam anchors remain provisional unless verified.",
      ) +
        note(
          "A linked commitment is a proposal. Mark expenses already in your budget. No changes are written to either study plan.",
        ) +
        table(
          ["Milestone", "Date", "Budget"],
          list.map((r, i) => [
            e(r.domain + " · " + r.label),
            e(r.date),
            button("link", "Propose", String(i)),
          ]),
        ),
    );
    for (const el of dialog.querySelectorAll('[data-fin="link"]'))
      el.onclick = () => {
        const r = list[Number(el.dataset.key)];
        edit("Commitment", null, { label: r.label, domain: r.domain, link: r.id, due: r.date });
      };
  }
  function mergeFinancialMilestones(saved) {
    const map = new Map(initialRoadmap.map((r) => [r.id, r]));
    for (const r of saved) map.set(r.id, r);
    return [...map.values()].filter((r) => !["Completed", "Deferred"].includes(r.status));
  }
  function summary() {
    const alerts = warnings();
    const widgets = {
      Position: () => position(false),
      "Cash flow": flows,
      Goals: goalView,
      Alerts: () =>
        panel(
          "Review inbox",
          note(alerts.length + " items to review") +
            alerts.slice(0, 12).map(note).join("") +
            tools(button("go", "Compliance", "Compliance"), button("go", "Reminders", "Reminder")),
        ),
    };
    return (
      actionItems(stats().w) +
      guide() +
      charts() +
      '<details class="fmore"><summary>Detailed overview and planning</summary>' +
      tools(button("go", "Compare scenarios", "Scenario"), button("links", "Milestone planning")) +
      doc.settings.widgets.map((k) => widgets[k]()).join("") +
      "</details>"
    );
  }
  function report(ca) {
    const { w, b, s } = stats();
    const start = ca ? M.fiscal(asof) + "-04-01" : horizon();
    const kinds = ca
      ? ["Tax", "Travel", "Remittance", "Document", "Rule", "Trade", "Employment", "Compliance"]
      : Object.keys(S.fields);
    const result = [["Section", "Label", "As of", "Currency", "Status", "Details"]];
    if (!ca)
      for (const [k, v] of [
        ["Known net subtotal", w.net],
        ["Missing valuations", String(w.missing)],
        ["Gross liquidity", w.gross],
        ["Unallocated", w.free],
        ["Planned surplus", b.surplus],
        ["Posted savings", s.saved],
      ])
        result.push([
          "Summary",
          k,
          asof,
          doc.settings.base,
          "Estimate",
          masked ? "Redacted" : typeof v === "bigint" ? T(v, 2) : (v ?? "Unknown"),
        ]);
    if (!ca)
      for (const i of w.items)
        result.push([
          "Current position",
          show(i.a.label),
          asof,
          i.a.currency,
          i.snap?.date || "Missing",
          masked ? "Redacted" : amount(i.native, i.a.currency),
        ]);
    for (const r of rows().filter(
      (x) =>
        kinds.includes(x.kind) &&
        x.date <= asof &&
        (x.date >= start || ["Rule", "Employment", "Compliance"].includes(x.kind)),
    )) {
      result.push([
        r.kind,
        masked ? "Redacted" : r.label,
        r.date,
        r.currency,
        r.status,
        masked
          ? "Redacted"
          : S.keys(r.kind)
              .filter((k) => known(r[k]))
              .map((k) => k + "=" + (find(r[k])?.label || r[k]))
              .join(" | "),
      ]);
    }
    return result;
  }
  function reports() {
    return panel(
      "Report period",
      note(sectionHelp.Reports) +
        pick("period", "Through " + asof, ["Monthly", "Quarterly", "Annual", "CA year"], period) +
        note(
          "Exports follow the mask. Unmasked reports leave the encrypted vault. Print to PDF through your browser.",
        ) +
        tools(
          button("allExcel", "All records · Excel"),
          button("export", "CSV", "csv"),
          button("export", "XLSX", "xlsx"),
          button("export", "Print / PDF", "print"),
        ) +
        table(
          report(period === "CA year")[0],
          report(period === "CA year")
            .slice(1)
            .map((r) => r.map(e)),
        ),
    );
  }
  function settings() {
    return (
      panel(
        "Display and reporting",
        note(sectionHelp.Settings) +
          '<form id="preferences">' +
          pick("base", "Base currency", ["AED", "INR"], doc.settings.base) +
          pick("zone", "Calendar zone", ["Asia/Dubai", "Asia/Kolkata", "UTC"], doc.settings.zone) +
          input(
            "stale",
            "Stale after days",
            doc.settings.stale,
            "number",
            "min=1 max=365 required",
          ) +
          ["Position", "Cash flow", "Goals", "Alerts"]
            .map(
              (w) =>
                '<label><input type="checkbox" name="widget" value="' +
                w +
                '" ' +
                (doc.settings.widgets.includes(w) ? "checked" : "") +
                ">" +
                w +
                "</label>",
            )
            .join("") +
          (key.who ? "<label hidden>" : "<label>") +
          '<input type="checkbox" name="daily" ' +
          (doc.settings.daily ? "checked" : "") +
          ">Daily encrypted snapshots while open</label><button>Save preferences</button></form>",
      ) +
      (key.who
        ? panel(
            "Encrypted sync",
            note(
              "Keep the recovery key offline. Changes sync on save. This screen checks for updates every 20 seconds and when you return or reconnect.",
            ) +
              tools(
                key.trusted ? button("forget", "Forget this browser") : "",
                button("backup", "Encrypted backup"),
                button("system", "System theme"),
                button("notify", doc.reminders ? "Disable reminders" : "Enable reminders"),
              ),
          )
        : panel(
            "Security and recovery",
            note(
              "Local-only vault. Back up to a separate device. Seven rotating checkpoints remain in this browser. Lock after five minutes idle.",
            ) +
              tools(
                button("backup", "Download encrypted backup"),
                button("restore", "Restore file"),
                button("rotate", "Change secrets"),
                button("seed", "Load private plan"),
                button("system", "Use system theme"),
                button("notify", doc.reminders ? "Disable reminders" : "Request local reminders"),
                button("erase", "Review deletion"),
              ) +
              prior.copies
                .map((c, i) => button("checkpoint", "Recover revision " + c.version, String(i)))
                .join(""),
          )) +
      panel(
        "Activity history",
        doc.audit
          .slice(-30)
          .reverse()
          .map((x) => note(x.at + " · " + x.action))
          .join("") || note("No edits yet."),
      ) +
      panel("Deleted records", button("go", "Open Trash", "Trash"))
    );
  }
  function render() {
    main.classList.add("finance");
    if (cloudConfig.url) {
      const account = document.querySelector("#account");
      account.textContent = key
        ? "Lock vault"
        : localStorage.getItem(authKey)
          ? "Home account"
          : "Sign in";
      account.dataset.fin = key ? "lock" : "account";
      account.onclick = () => {
        if (key) return;
        if (!localStorage.getItem(authKey)) return action("signin");
        location.assign("./index.html");
      };
    }
    const header =
      '<div class="flex heading"><div><div class="kicker">Personal Mission Control</div><h1>Finance</h1></div>' +
      (key
        ? tools(
            key.who
              ? '<span class="fstatus" id="wallet-sync">' + syncLabel() + "</span>"
              : '<span class="fstatus">Device only</span>',
            key.who ? button("syncNow", "Sync now") : "",
            button("base", doc.settings.base + " ⇄", doc.settings.base === "AED" ? "INR" : "AED"),
            button("quick", "+ Transaction", "Entry", true),
            input("asof", "Show totals as of", asof, "date"),
            button("mask", masked ? "Reveal" : "Mask"),

            cloudConfig.url ? "" : button("lock", "Lock vault", "", true),
          )
        : '<span class="fstatus">Private · locked</span>') +
      "</div>";
    if (!doc) {
      const synced = cloudConfig.url && cloudConfig.publishableKey;
      const sessionPresent = Boolean(localStorage.getItem(authKey));
      const local = panel(
        "Device-only profiles",
        note(
          "These profiles are separate from your imported investments. Creating a profile starts an empty local vault.",
        ) +
          tools(
            button("login", "Unlock local profile"),
            button("create", "Set up profile"),
            button("restore", "Recover backup"),
          ),
      );
      main.innerHTML =
        header +
        (synced
          ? '<div class="fhero"><small>PRIVATE FINANCE</small><h2>Your portfolio</h2>' +
            note(
              sessionPresent
                ? "Reveal balances, investments and spending for your verified account."
                : "Sign in to see your private portfolio on this device.",
            ) +
            tools(
              sessionPresent
                ? button("cloud", "Reveal portfolio", "", true)
                : button("signin", "Sign in to Finance", "", true),
            ) +
            "</div>" +
            panel(
              "One dashboard login",
              note(
                "The first time you use a browser, connect it with your recovery key or existing Finance password. On trusted browsers, sign in and select Reveal portfolio. Your numbers stay hidden until then.",
              ),
            )
          : local);
      return;
    }
    if (key.who && masked) {
      main.innerHTML =
        header +
        panel(
          "Values hidden",
          note("Choose Reveal to show your portfolio or lock the vault when finished."),
        );
      return;
    }
    const menu = (v, t = v) =>
      '<button type="button" data-fin="go" data-key="' +
      e(v) +
      '" ' +
      (tab === v ? 'aria-current="page"' : "") +
      ">" +
      (identities.has(v) ? emblem(v, false) : "") +
      e(t) +
      "</button>";
    main.innerHTML =
      header +
      (!key.who && cloudConfig.url
        ? panel(
            "Device-only profile",
            note(
              "Your synced Excel portfolio is separate. Lock this profile, then open synced Finance.",
            ) + button("lock", "Return to synced Finance"),
          )
        : "") +
      '<div class="finance-workspace"><aside aria-label="Finance sections"><div class="finance-tabs">' +
      menu("Wallet", "Accounts") +
      menu("Assets", "Investments") +
      menu("Plan", "Plans & suggestions") +
      '</div><details class="finance-more"><summary>More tools</summary><div>' +
      menu("Summary", "Overview") +
      menu("Guide", "Section guide") +
      Object.entries(simpleNames)
        .map(([k, label]) => menu(k, label))
        .join("") +
      menu("Reports") +
      menu("Settings") +
      menu("Trash") +
      Object.entries(S.groups)
        .map(
          ([k, values]) =>
            "<details " +
            (values.includes(tab) ? "open" : "") +
            "><summary>" +
            e(k) +
            "</summary>" +
            values
              .filter((x) => !simpleNames[x])
              .map((x) => menu(x, sectionName(x)))
              .join("") +
            "</details>",
        )
        .join("") +
      "</div></details></aside>" +
      overviewStrip() +
      '<div id="fbody" aria-live="polite"></div></div>';
    const body = q("#fbody");
    try {
      body.innerHTML =
        tab === "Wallet"
          ? wallet()
          : tab === "Assets"
            ? portfolio()
            : tab === "Plan"
              ? planning()
              : tab === "Guide"
                ? directory()
                : tab === "Trash"
                  ? trash()
                  : tab === "Summary"
                    ? summary()
                    : tab === "Reports"
                      ? reports()
                      : tab === "Settings"
                        ? settings()
                        : records(tab) + details(tab);
    } catch (err) {
      body.innerHTML = panel(
        "Check inputs",
        note(err.message) + button("go", "Summary", "Summary"),
      );
      if (S.fields[tab]) body.innerHTML += records(tab);
    }
    const f = q("#ffind");
    if (f)
      f.onsubmit = (ev) => {
        ev.preventDefault();
        filter = f.elements.q.value;
        sort = f.elements.sort.value;
        pageNo = 0;
        render();
      };
    const prefs = q("#preferences");
    if (prefs)
      prefs.onsubmit = (ev) => {
        ev.preventDefault();
        const v = new FormData(prefs);
        change("Preferences", (d) => {
          d.settings = {
            ...d.settings,
            base: v.get("base"),
            zone: v.get("zone"),
            widgets: v.getAll("widget"),
            stale: +v.get("stale"),
            daily: v.has("daily"),
          };
        }).catch(fail);
      };
  }
  async function action(a, v) {
    if (a === "signin" && !key) {
      sessionStorage.setItem("arjuna-open-login", "yes");
      location.assign("./index.html#finance-login");
      return;
    }
    if (a === "cloud" && !key) return openPrivate();
    if (["login", "create"].includes(a) || (a === "restore" && !key))
      return cloudConfig.url ? undefined : authenticate(a);
    if (!key) return;
    if (a === "accountHistory") return accountHistory(v);
    if (a === "accountEntry") {
      const account = find(v);
      check(
        !masked && account && cashKinds.includes(account.kind) && account.status !== "Closed",
        "Choose an open account.",
      );
      edit("Entry", null, {}, true);
      const f = q(".fform", dialog).elements;
      if (account.kind === "Loan") {
        f.flow.value = "Borrowing";
        f.flow.onchange();
        f.counterpart.value = v;
      } else f.account.value = v;
      return;
    }
    if (a === "ledgerRange") {
      allTransactions = v === "all";
      render();
      q('[data-fin="ledgerRange"][data-key="' + v + '"]')?.focus({ preventScroll: true });
      return;
    }
    if (a === "reviewHoldings") {
      const list = q("#review-list");
      if (!list || masked) return;
      list.hidden = !list.hidden;
      q(".review-trigger").setAttribute("aria-expanded", String(!list.hidden));
      if (!list.hidden) {
        list.focus();
        list.scrollIntoView({ block: "center" });
      }
      return;
    }
    if (a === "syncNow") return syncRead(true);
    if (a === "lock") return lock();
    if (a === "forget" && key.trusted) {
      const current = key;
      await PrivateSync.browserKey(key.who, prior, "forget");
      if (key === current) lock();
      return;
    }
    if (a === "closeMonth") {
      check(!masked, "Reveal values to close a month.");
      const month = asof.slice(0, 7);
      const locked = (doc.settings.closed || []).includes(month);
      const end = new Date(Date.UTC(+month.slice(0, 4), +month.slice(5, 7), 0))
        .toISOString()
        .slice(0, 10);
      const totals = M.savings(rows(), doc.settings.base, month + "-01", end);
      return form(
        (locked ? "Reopen " : "Close ") + month,
        note("Posted savings · " + amount(totals.saved)) +
          note(
            "Review your statement reconciliation first. Closing prevents changes to transactions for that month until reopened.",
          ),
        () =>
          change((locked ? "Reopen " : "Close ") + month, (d) => {
            const current = d.settings.closed || [];
            d.settings.closed = locked ? current.filter((x) => x !== month) : [...current, month];
          }),
        locked ? "Reopen for corrections" : "Confirm close",
      );
    }
    if (a === "base")
      return change("Reporting currency", (d) => {
        d.settings.base = v;
      });
    if (a === "region") {
      region = v;
      render();
      return;
    }
    if (a === "quotes") return updateQuotes(true);
    if (a === "assetGroup") {
      const items = stats().w.items.filter(
        (i) =>
          i.a.kind === v &&
          (tab !== "Assets" ||
            region === "All" ||
            i.a.currency === (region === "India" ? "INR" : "AED")),
      );
      return modal(
        sectionName(v),
        table(
          ["Holding", "Current value", ""],
          items.map((i) => [
            emblem(v, false) + e(i.a.label),
            e(amount(i.native, i.a.currency)),
            button("edit", "Edit", i.a.id),
          ]),
        ),
      );
    }
    if (a === "reviewMatches") {
      const group = M.duplicateGroups(rows()).find((g) => g.some((r) => r.id === v));
      if (group && !masked) return modal("Compare possible duplicates", txnList(group));
      return;
    }
    if (a === "addAccount")
      return modal(
        "Add account",
        tools(
          button("quick", "Bank or cash account", "Account", true),
          button("add", "Credit card", "Card"),
          button("add", "Loan", "Loan"),
        ),
      );
    if (a === "prevPeriod" || a === "nextPeriod") {
      allTransactions = false;
      const dir = a === "prevPeriod" ? -1 : 1;
      const start = windowStart();
      if (range === "Custom") {
        const n = Math.round((Date.parse(asof) - Date.parse(start)) / dayMs) + 1;
        fromDate = shift(start, dir * n);
        asof = shift(asof, dir * n);
      } else if (range === "Day") asof = shift(asof, dir);
      else if (dir < 0) asof = shift(start, -1);
      else if (range === "Week") asof = shift(start, 13);
      else {
        const months = { Month: 1, Quarter: 3, Year: 12 }[range];
        asof = new Date(Date.UTC(+start.slice(0, 4), +start.slice(5, 7) - 1 + 2 * months, 0))
          .toISOString()
          .slice(0, 10);
      }
      return render();
    }
    if (a === "category")
      return modal(
        v,
        txnList(
          inPeriod().filter((r) =>
            M.cashLegs(r, doc.settings.base).some(
              (leg) => leg.type === "Expense" && leg.category === v && known(leg.value),
            ),
          ),
        ),
      );
    if (a === "day" || a === "month" || a === "today") {
      asof = a === "today" ? day() : v;
      allTransactions = a === "today";
      range = a === "month" ? "Month" : "Day";
      return action("go", "Wallet");
    }
    if (a === "value" || a === "reviewValue") {
      const item = find(v),
        snap = of("Snapshot").find((s) => s.date === asof && s.account === v);
      return edit("Snapshot", snap, {
        account: v,
        label: item.label,
        date: asof,
        currency: item.currency,
        override: "Yes",
      });
    }
    if (a === "recommend") {
      const { w } = stats(),
        g = find(v),
        item = w.items
          .filter((i) => i.free > 0n && !i.stale)
          .sort((x, y) => Number(y.free - x.free))[0];
      const available = M.convert(item.free, doc.settings.base, item.a.currency, w.rate);
      const gap = M.convert(
        P.goal(rows(), g, asof, w.rate).gap ?? D(g.target),
        g.currency,
        item.a.currency,
        w.rate,
      );
      return edit("Allocation", null, {
        account: item.a.id,
        goal: g.id,
        label: g.label,
        date: asof,
        currency: item.a.currency,
        amount: known(gap) && gap > 0n ? T(available < gap ? available : gap) : "",
        status: "Proposed",
      });
    }
    if (a === "allExcel") {
      check(
        !masked &&
          confirm("Export all active records as an unencrypted Excel file? Keep it private."),
        "Reveal values and confirm first.",
      );
      const keys = [
        ...new Set([
          "id",
          "kind",
          ...Object.keys(S.fields).flatMap((k) => S.keys(k)),
          "version",
          "changed",
        ]),
      ];
      return send(
        "personal-finance-" + day() + ".xlsx",
        F.workbook([
          keys,
          ...rows().map((r) =>
            keys.map((k) =>
              S.numbers.includes(k) && /^-?\d+(\.\d+)?$/.test(r[k]) && String(r[k]).length <= 15
                ? Number(r[k])
                : M.safeCell(r[k] ?? ""),
            ),
          ),
        ]),
      );
    }

    if (a === "go") {
      filter = "";
      pageNo = 0;
      tab = v;
      render();
      return;
    }
    if (a === "mask") {
      masked = !masked;
      render();

      return;
    }
    if (a === "backup" && key.who)
      return send("wallet-" + day() + ".vault", {
        revision: prior.version,
        envelope: prior.current,
      });
    if (a === "backup") return send("finance-" + day() + ".vault", prior.current);
    if (a === "restore" || a === "checkpoint")
      return restore(a === "checkpoint" ? prior.copies[+v] : null);
    if (a === "rotate") return rotate();
    if (a === "seed") return loadSeed();
    if (a === "links") return links();
    if (a === "import") return imports(v);
    if (a === "flowInput") {
      check(!masked, "Reveal first.");
      const [, kind, name, id, flow] = flowTarget(v);
      if (id) edit(kind, find(id));
      else if (kind === "Budget")
        edit(kind, null, {
          label: flow === "Income" ? "Monthly income" : "Monthly expenses",
          flow,
          frequency: "Monthly",
          date: asof,
        });
      else {
        edit(kind, null, {}, true);
        q("[name=date]", dialog).value = asof;
      }
      const field = q('[name="' + name + '"]', dialog);
      if (field) {
        const details = field.closest("details");
        if (details) details.open = true;
        field.focus();
      }
      return;
    }
    if (a === "quick") return edit(v, null, {}, true);
    if (a === "setGoal" && Object.hasOwn(priorities, v))
      return edit("Goal", null, { label: v, goalType: v, status: "Approved", date: asof });
    if (a === "fundGoal")
      return edit("Allocation", null, {
        goal: v,
        label: find(v).label,
        status: "Approved",
        date: asof,
      });
    if (a === "add") return edit(v);
    if (a === "criterion") {
      const [gate, criteria] = v.split("|");
      return edit("Gate", null, { gate, criteria, label: criteria });
    }
    if (a === "prev" || a === "next") {
      pageNo += a === "prev" ? -1 : 1;
      render();
      return;
    }
    if (a === "batch")
      return modal(
        "Import batches",
        doc.batches
          .map(
            (b) =>
              note(b.date + " · " + b.count + " rows") +
              (b.reversed ? "Reversed" : button("rollback", "Roll back", b.id)),
          )
          .join("") || note("No batches."),
      );
    if (a === "rollback")
      return archive(
        rows().filter((r) => r.batch === v),
        v,
      );
    if (a === "delete") return archive([find(v)]);
    if (a === "purge") {
      const r = doc.rows.find((x) => x.id === v && x.deleted);
      check(r && !masked, "Reveal the deleted record first.");
      const links = linkedTo([r], doc.rows);
      if (links.length) return explainLinks(links);
      return form(
        "Permanently delete record?",
        note(sectionName(r.kind) + " · " + r.label + " · " + r.date) +
          note(
            "This removes the record, its revisions and any attachment from this vault. You cannot undo it in Trash. Older backups and checkpoints may still contain copies.",
          ) +
          input("confirmation", "Type DELETE to confirm", "", "text", "required"),
        (values) => {
          check(values.confirmation === "DELETE", "Type DELETE in capital letters.");
          return change("Permanently delete record", (d) => {
            d.rows = d.rows.filter((x) => x.id !== v);
          });
        },
        "Delete permanently",
      );
    }
    if (a === "bulk")
      return archive(
        Array.from(main.querySelectorAll("[data-row]:checked"), (el) => find(el.dataset.row)),
      );
    if (a === "recover")
      return change("Restore archived record", (d) => {
        const r = d.rows.find((x) => x.id === v && (x.deleted || x.archivedAt));
        check(r && !masked, "Reveal the deleted record first.");
        for (const field of Object.keys(S.refs)) {
          const parent = d.rows.find((x) => x.id === r[field] && x.deleted);
          check(
            !parent,
            parent ? "Restore " + sectionName(parent.kind) + " · " + parent.label + " first." : "",
          );
        }
        if (r.archivedAt) {
          r.status = r.beforeArchive.status;
          r.retain = r.beforeArchive.retain;
          delete r.beforeArchive;
          delete r.archivedAt;
          for (const child of d.rows)
            if (child.removedWith === r.id) {
              delete child.deleted;
              delete child.removedWith;
              child.version++;
            }
        } else if (cashKinds.includes(r.kind))
          for (const child of d.rows) {
            if (
              child.kind === "Snapshot" &&
              child.account === r.id &&
              child.deleted === r.deleted
            ) {
              delete child.deleted;
              child.version++;
            }
          }
        delete r.deleted;
        r.version++;
      });
    if (a === "system") {
      localStorage.removeItem("arjuna-theme");
      setTheme(matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
      return;
    }
    if (a === "notify") {
      if (doc.reminders)
        return change("Disable reminders", (d) => {
          d.reminders = false;
        });
      check("Notification" in window, "Notifications unavailable.");
      const ok = await Notification.requestPermission();
      if (ok === "granted")
        await change("Enable local reminders", (d) => {
          d.reminders = true;
        });
      return;
    }
    if (a === "export") {
      check(
        masked || confirm("Export visible private values to an unencrypted report?"),
        "Export cancelled.",
      );
      const data = report(period === "CA year");
      if (v === "print") return window.print();
      return send("report." + v, v === "csv" ? M.csvOut(data) : F.workbook(data));
    }
    if (a === "erase") {
      form(
        "Delete local profile",
        note(
          "Back up first. This permanently deletes the local vault and checkpoints. Separate files remain.",
        ) +
          input("confirm", "Type DELETE") +
          input("password", "Login", "", "password", "required") +
          input("phrase", "Finance phrase", "", "password", "required"),
        async (data) => {
          check(data.confirm === "DELETE", "Deletion not confirmed.");
          const token = epoch;
          const k = await V.keys(key.owner, data.password, data.phrase, prior.current);
          await V.unpack(k, prior.current);
          session(token);
          await V.remove(k, prior);
          lock();
          channel?.postMessage("refresh");
        },
        "Permanently delete",
      );
      return;
    }
    const r = find(v);
    if (!r) return;
    if (a === "maturityInput") {
      edit(r.kind, r);
      q('[name="maturityValue"]', dialog)?.focus();
      return;
    }
    if (a === "addCost") {
      edit(r.kind, r);
      const input = dialog.querySelector('[name="costBasis"],[name="principal"]');
      if (input) {
        const extra = input.closest("details");
        if (extra) extra.open = true;
        input.focus();
      }
      return;
    }
    if (a === "edit") return edit(r.kind, r);
    if (a === "confirm")
      return edit("Entry", null, {
        ...r,
        status: "Posted",
        recurring: r.id,
        date: r.due || day(),
        external: "rec-" + r.id + "-" + (r.due || day()),
      });
    if (a === "attachment") {
      check(!masked && confirm("Download this unencrypted attachment?"), "Download cancelled.");
      return send(
        "attachment." +
          { "image/png": "png", "image/jpeg": "jpg", "application/pdf": "pdf" }[r.attachment.mime],
        new Blob([V.raw(r.attachment.bytes)], { type: r.attachment.mime }),
      );
    }
    if (a === "history")
      return modal(
        "Revision history",
        note("Version " + r.version + " · " + r.created) +
          table(
            ["Version", "Date", "Status", "Value"],
            (r.history || []).map((x) => [
              Number(x.version),
              e(x.date),
              e(x.status),
              e(show(x.amount)),
            ]),
          ),
      );
  }
  function init() {
    if (document.body.dataset.page !== "financials") return;
    document.querySelector("dialog").addEventListener("close", (ev) => {
      if (!ev.target.open) ev.target.replaceChildren();
    });
    document.addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-fin]");
      if (b) action(b.dataset.fin, b.dataset.key).catch(fail);
    });
    main.addEventListener("change", (ev) => {
      const el = ev.target;
      if (el.name === "range") {
        allTransactions = false;
        range = el.value;
        render();
        return;
      }
      if (el.name === "fromDate" && el.value) {
        allTransactions = false;
        fromDate = el.value;
        render();
        return;
      }
      if (el.name === "asof" && el.value) {
        asof = el.value;
        render();
      }
      if (el.name === "period") {
        period = el.value;
        render();
      }
    });
    for (const ev of ["pointerdown", "keydown"]) document.addEventListener(ev, touch);
    window.addEventListener("pagehide", lock);
    const catchUp = () =>
      syncRead().catch(() => {
        if (key?.who) notify("Sync paused. Check your connection.");
      });
    window.addEventListener("online", catchUp);
    window.addEventListener("offline", () => connectionStatus(false));
    document.addEventListener("visibilitychange", catchUp);
    if (window.BroadcastChannel) {
      channel = new BroadcastChannel("arjuna-vault-lock");
      channel.onmessage = () => {
        if (key && !key.who) {
          lock();
          notify("Vault changed in another tab. Unlock the latest version.");
        }
      };
    }
  }
  init();
  return { render, lock };
})();
