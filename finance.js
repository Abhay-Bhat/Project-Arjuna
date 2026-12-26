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
  const tile = (title, value, hint = "") =>
    '<div class="ftile"><small>' +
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
  const rows = () => active(doc.rows);
  const find = (id) => rows().find((r) => r.id === id);
  const of = (k) => rows().filter((r) => r.kind === k);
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
  async function change(action, fn, options = {}) {
    check(key && doc && !busy, "Finish the current save first.");
    busy = true;
    const generation = epoch;
    try {
      const next = structuredClone(doc);
      fn(next);
      preflight(next.rows);
      next.audit.push({ id: uuid(), at: stamp(), action, version: prior.version + 1 });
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
    epoch++;
    key = prior = doc = null;
    masked = true;
    filter = "";
    pageNo = 0;
    tab = "Summary";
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
    masked = true;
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
    const label = S.title(k, name),
      x = v[name] ?? "";
    if (name === "currency") return pick(name, label, ["AED", "INR"], x || doc.settings.base);
    if (name === "status") return pick(name, label, S.stat(k), x);
    if (name === "date") return input(name, "As of / event date", x || day(), "date", "required");
    if (S.dates.includes(name)) return input(name, label, x, "date");
    if (S.refs[name]) {
      const choices = rows().filter(
        (r) =>
          S.refs[name].includes(r.kind) &&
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
      .filter((r) => r.deleted)
      .sort((a, b) => b.deleted.localeCompare(a.deleted));
    return panel(
      "Trash",
      note(
        sectionHelp.Trash +
          " Items here are excluded from totals. Restore linked accounts before their transactions.",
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
                  e(r.deleted.slice(0, 10)),
                  tools(
                    button("recover", "Restore", r.id),
                    button("purge", "Delete permanently", r.id),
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
    const account = bankAccounts().find((a) => a.id === v.account);
    if (k === "Entry" || k === "Snapshot") check(account, "Choose an active bank account.");
    if (k === "Budget" || k === "Entry")
      check(D(v.amount) > 0n, "Enter a positive amount. Choose the direction above.");
    if (k === "FX") check(D(v.rate) > 0n, "Enter a positive exchange rate.");
    return {
      ...v,
      label: v.label || (k === "Snapshot" ? "Bank balance" : "INR per AED"),
      date: v.date || day(),
      currency: account?.currency || v.currency || doc.settings.base,
      status: k === "Entry" ? "Posted" : "Reported",
      source: "Manual",
      frequency: k === "Budget" ? "Monthly" : undefined,
    };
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
        : "What changed today?";
    const hint = !accounts.length
      ? "Already have a private plan? Load it first to avoid adding accounts twice. Otherwise, start with your main bank account."
      : missing.length
        ? "Choose an existing account and copy its balance from your bank app. You can leave this for later."
        : "Record income and expenses as they happen. Update balances separately when you check your bank.";
    const { w, s, b } = stats();
    const choose = (k) => button("quick", caption[k], k, k === next);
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
  function edit(k, old, defaults = {}, quick = false) {
    const data = old || defaults;
    check(!masked, "Reveal values to edit records.");
    const frozen =
      old && ((k === "Entry" && old.status === "Posted") || ["FX", "Snapshot"].includes(k));
    if (frozen)
      return modal(
        "Historical record",
        table(
          ["Field", "Value"],
          S.keys(k).map((x) => [e(S.title(k, x)), e(find(old[x])?.label || old[x] || "Unknown")]),
        ) +
          note(
            "To correct an error, close this window, delete the record and enter the corrected details.",
          ),
      );
    const token = epoch;
    form(
      quick ? simpleNames[k] : (old ? "Edit " : "Add ") + k,
      quick
        ? quickFields(k)
        : note(
            "Leave unknown figures blank. Do not enter credentials, full card numbers or government IDs.",
          ) +
            '<div class="ffields">' +
            S.keys(k)
              .map((name) => field(k, name, data))
              .join("") +
            (k === "Document"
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
        const record = revise({ ...(quick ? quickRecord(k, v) : v), kind: k }, old);
        const update = (d) => {
          d.rows = d.rows.filter((r) => r.id !== record.id);
          d.rows.push(record);
        };
        const trial = structuredClone(doc);
        update(trial);
        preflight(trial.rows);
        const commit = () => change((old ? "Revise " : "Add ") + k, update);
        if (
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
              table(
                ["Field", "Value"],
                S.keys(k)
                  .filter((x) => record[x])
                  .map((x) => [e(S.title(k, x)), e(find(record[x])?.label || record[x])]),
              ),
            commit,
            "Approve change",
          );
        } else await commit();
      },
      quick ? (k === "Entry" ? "Review transaction" : "Save") : "Review and save",
    );
  }
  function records(k) {
    const all = of(k),
      list = all
        .filter((r) =>
          (r.label + " " + r.status + " " + r.date).toLowerCase().includes(filter.toLowerCase()),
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
      (help[k]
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
          button("add", help[k] ? "Full form" : "Add " + k, k, !help[k]),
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
                e(show(r.label)),
                e(r.date),
                e(r.status),
                e(
                  show(
                    S.keys(k)
                      .filter(
                        (x) => !["label", "date", "status", "source", "notes"].includes(x) && r[x],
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
    const links = linkedTo(list, rows());
    if (links.length) return explainLinks(links);
    form(
      batch
        ? "Roll back import"
        : "Delete " + (list.length === 1 ? "record?" : list.length + " records?"),
      note("These records will leave your totals. You can restore them from Trash.") +
        table(
          ["Record", "Section", "Date"],
          list.map((r) => [e(r.label), e(sectionName(r.kind)), e(r.date)]),
        ),
      () =>
        change(
          batch ? "Roll back import" : "Soft delete",
          (d) => {
            for (const r of d.rows)
              if (list.some((x) => x.id === r.id)) {
                r.deleted = stamp();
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
  function stats() {
    const base = doc.settings.base,
      w = M.worth(rows(), base, asof, doc.settings.stale),
      s = M.savings(rows(), base, horizon(), asof),
      b = M.budget(rows(), base, w.rate);
    return { base, w, s, b };
  }
  function warnings() {
    const alerts = [];
    for (const r of rows()) {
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
  function position() {
    const { w, base } = stats();
    const quote = M.latest(of("FX"), asof);
    return (
      tiles(
        tile(
          w.missing || w.net === null ? "Partial position" : "Total position",
          amount(w.net),
          w.missing + " missing · " + w.stale + " stale",
        ),
        tile("Gross liquidity", amount(w.gross), "Eligible and unrestricted only"),
        tile("Unallocated", amount(w.free), "After approved earmarks"),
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
      panel(
        "Position by instrument",
        note(
          "Snapshots are authoritative. Enter a positive debt balance. Mark summary accounts to prevent counting their holdings twice.",
        ) +
          (w.items.length
            ? table(
                ["Instrument", "Native value", "As of", "Value · " + base, "Liquidity"],
                w.items.map((i) => [
                  button("go", show(i.a.label), i.a.kind),
                  e(amount(i.native, i.a.currency)),
                  e(i.snap?.date || "Missing") + (i.stale ? " · stale" : ""),
                  e(amount(i.amount)),
                  i.liquid ? e(amount(i.free)) : "Excluded",
                ]),
              )
            : note("Add accounts and dated snapshots to calculate your position.")),
      )
    );
  }
  function flows() {
    const { b, s } = stats();
    return (
      tiles(
        tile("Planned monthly income", amount(b.income)),
        tile("Planned monthly outflow", amount(b.expense), "Annual funds divided by 12"),
        tile("Planned surplus", amount(b.surplus)),
        tile("Posted savings", amount(s.saved), s.missing + " missing locked rates"),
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
      "Funding against targets",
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
          amount(v, r.currency) + " · " + amount(known(now) ? now - principal : null, r.currency)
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
      Position: position,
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
      guide() +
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
          '<label><input type="checkbox" name="daily" ' +
          (doc.settings.daily ? "checked" : "") +
          ">Daily encrypted snapshots while open</label><button>Save preferences</button></form>",
      ) +
      panel(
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
      ) +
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
    const header =
      '<div class="flex heading"><div><div class="kicker">Personal Mission Control</div><h1>Finance</h1></div>' +
      (key
        ? tools(
            input("asof", "Show totals as of", asof, "date"),
            button("mask", masked ? "Reveal" : "Mask"),
            button("lock", "Lock vault", "", true),
          )
        : '<span class="fstatus">Private · locked</span>') +
      "</div>";
    if (!doc) {
      main.innerHTML =
        header +
        '<div class="flock"><div class="fhero"><small>LOCAL WORKSPACE</small><h2>Financial overview</h2><p>Balances, plans and documents stay encrypted in this browser.</p><div class="fhidden">•••• &nbsp; •••• &nbsp; ••••</div></div>' +
        panel(
          "Open your vault",
          note(
            "First visit? Choose Set up profile. Save the backup and select it again when asked. Returning here? Unlock with both secrets on the same browser.",
          ) +
            tools(
              button("login", "Unlock Finance", "", true),
              button("create", "Set up profile"),
              button("restore", "Recover backup"),
            ) +
            note("Use a trusted desktop browser. No bank connections or external AI."),
        ) +
        "</div>";
      return;
    }
    const menu = (v, t = v) =>
      '<button type="button" data-fin="go" data-key="' +
      e(v) +
      '" ' +
      (tab === v ? 'aria-current="page"' : "") +
      ">" +
      e(t) +
      "</button>";
    main.innerHTML =
      header +
      '<div class="fshell"><aside aria-label="Finance sections">' +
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
      '</aside><div id="fbody" aria-live="polite"></div></div>';
    const body = q("#fbody");
    try {
      body.innerHTML =
        tab === "Guide"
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
    if (["login", "create"].includes(a) || (a === "restore" && !key)) return authenticate(a);
    if (!key) return;
    if (a === "lock") return lock();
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
    if (a === "backup") return send("finance-" + day() + ".vault", prior.current);
    if (a === "restore" || a === "checkpoint")
      return restore(a === "checkpoint" ? prior.copies[+v] : null);
    if (a === "rotate") return rotate();
    if (a === "seed") return loadSeed();
    if (a === "links") return links();
    if (a === "import") return imports(v);
    if (a === "quick") return edit(v, null, {}, true);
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
        const r = d.rows.find((x) => x.id === v && x.deleted);
        check(r && !masked, "Reveal the deleted record first.");
        for (const field of Object.keys(S.refs)) {
          const parent = d.rows.find((x) => x.id === r[field] && x.deleted);
          check(
            !parent,
            parent ? "Restore " + sectionName(parent.kind) + " · " + parent.label + " first." : "",
          );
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
    if (a === "edit") return edit(r.kind, r);
    if (a === "confirm")
      return edit("Entry", null, {
        ...r,
        status: "Planned",
        date: day(),
        external: "rec-" + r.id + "-" + day(),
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
    if (window.BroadcastChannel) {
      channel = new BroadcastChannel("arjuna-vault-lock");
      channel.onmessage = () => {
        if (key) {
          lock();
          notify("Vault changed in another tab. Unlock the latest version.");
        }
      };
    }
  }
  init();
  return { render, lock };
})();
