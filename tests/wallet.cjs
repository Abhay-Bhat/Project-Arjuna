const assert = require("node:assert/strict"),
  fs = require("node:fs"),
  crypto = require("node:crypto");
const { PGlite } = require("@electric-sql/pglite");
const M = require("../finance-model"),
  D = M.decimal;
global.FinanceVault = require("../finance-vault");
const sync = require("../finance-cloud");
const date = "2030-01-01",
  currency = "AED";
const make = (id, kind, values) => ({ id, kind, label: id, date, currency, ...values });
const rows = [
  make("a", "Account", { status: "Closed", retain: "Yes" }),
  make("b", "Card", { limit: "100" }),
  make("s", "Snapshot", { account: "a", amount: "100" }),
  make("c", "Snapshot", { account: "b", available: "90" }),
];
const entry = (id, account, flow, amount, to) =>
  make(id, "Entry", { status: "Posted", date: "2030-01-03", flow, account, amount, to });
const asof = "2030-01-03";
assert.equal(M.worth(rows, currency, date).net, D(90));
rows.push(entry("x", "b", "Expense", "5"), entry("y", "a", "Card repayment", "10", "b"));
assert.equal(M.worth(rows, currency, asof).net, D(85));
assert.equal(M.savings(rows, currency, date, asof).saved, -D(5));
rows.push(entry("z", "b", "Refund", "3"));
assert.equal(M.worth(rows, currency, asof).net, D(88));
assert.equal(M.savings(rows, currency, date, asof).saved, -D(2));
// A replacement balance already includes the earlier posting that day.
const morning = asof + "T08:00:00Z",
  midday = asof + "T12:00:00Z",
  evening = asof + "T18:00:00Z";
const bank = make("cash", "Account", { access: "Liquid", eligible: "Confirmed", lien: "No" });
const correction = make("correction", "Snapshot", {
  account: "cash",
  date: asof,
  amount: "120",
  created: morning,
  balanceAt: midday,
});
const posted = { ...entry("first", "cash", "Expense", "10"), created: asof + "T10:00:00Z" };
const after = { ...entry("second", "cash", "Expense", "3"), created: evening };
const position = M.worth([bank, correction, posted, after], currency, asof);
assert.equal(position.net, D(117));
assert.equal(position.gross, position.net);
assert.equal(
  M.worth([bank, correction, { ...posted, postedAt: evening }], currency, asof).net,
  D(110),
);
assert.equal(position.free, position.net);
const stock = make("share", "Equity", { quantity: "10", costBasis: "90" });
const purchase = {
  ...entry("buy", "cash", "Investment purchase", "20"),
  investment: "share",
  quantity: "2",
  created: evening,
};
const valuation = { ...correction, account: "share", amount: "100" };
assert.equal(M.worth([stock, valuation, purchase, bank], currency, asof).items[0].native, D(120));
const pension = make("pension", "EPF", { contribution: "100", access: "Restricted" });
assert.equal(M.worth([pension], currency, asof).net, null);
assert.equal(
  M.worth([pension, { ...valuation, account: "pension", amount: "0" }], currency, asof).net,
  0n,
);
// Recompute projections from the ledger, never from a previously derived balance.
{
  const src = make("src", "Account", { access: "Liquid", eligible: "Confirmed", lien: "No" });
  const dst = make("dst", "Account", { currency: "INR" });
  const loan = make("loan", "Loan", {});
  const owed = make("owed", "Other asset", {});
  const seed = [
    src,
    dst,
    loan,
    owed,
    ...[src, dst, loan, owed].map((account, i) =>
      make("opening" + i, "Snapshot", {
        account: account.id,
        amount: i ? "0" : "100",
        currency: account.currency,
      }),
    ),
    make("rate", "FX", { rate: "20" }),
  ];
  const move = {
    ...entry("move", "src", "Currency conversion", "10", "dst"),
    received: "200",
    fee: "1",
  };
  const spend = { ...entry("buy", "src", "Expense", "12"), category: "Shopping", fee: "2" };
  const refund = { ...entry("return", "src", "Refund", "4"), category: "Shopping" };
  const borrowed = { ...entry("credit", "src", "Borrowing", "40"), counterpart: "loan" };
  const lent = { ...entry("lend", "src", "Lending", "8"), counterpart: "owed" };
  const ledger = [...seed, move, spend, refund, borrowed, lent];
  const project = (data) => M.worth(data, currency, asof);
  const balance = (data, id) => project(data).items.find((i) => i.a.id === id).native;
  const before = JSON.stringify(ledger);
  assert.equal(balance(ledger, "src"), D(111));
  assert.equal(balance(ledger, "dst"), D(200));
  assert.equal(balance(ledger, "loan"), D(40));
  assert.equal(balance(ledger, "owed"), D(8));
  assert.equal(project(ledger).net, D(89));
  assert.equal(project(ledger).free, D(111));
  assert.deepEqual(project(ledger), project(ledger));
  assert.equal(JSON.stringify(ledger), before);
  const summary = M.savings(ledger, currency, date, asof);
  assert.equal(summary.categories.get("Shopping"), D(8));
  assert.equal(summary.categories.get("Fees"), D(3));
  assert.equal(summary.expense, D(11));
  const edit = ledger.map((r) => (r === spend ? { ...r, amount: "15" } : r));
  assert.equal(project(edit).net, D(86));
  for (const patch of [{ status: "Planned" }, { deleted: "archived" }, { date: "2031-01-01" }]) {
    const reverted = ledger.map((r) => (r === move ? { ...r, ...patch } : r));
    assert.equal(balance(reverted, "src"), D(122));
    assert.equal(balance(reverted, "dst"), 0n);
    assert.equal(project(reverted).net, D(90));
  }
  assert.equal(
    M.duplicateGroups([...ledger, { ...spend, id: "again", amount: "12.00" }]).length,
    1,
  );
  assert.equal(
    M.duplicateGroups([...ledger, { ...spend, id: "again", deleted: "archived" }]).length,
    0,
  );
  assert.equal(
    M.reconcile(rows, { account: "b", opening: "10", closing: "2", start: date, date: asof }),
    0n,
  );
  assert.equal(balance([...seed.filter((r) => r.id !== "opening0"), spend], "src"), null);
}
const base = { rows, audit: [] };
const local = structuredClone(base),
  remote = structuredClone(base);
local.rows[0].label = "mine";
remote.rows[1].label = "theirs";
const merged = sync.merge(base, local, remote);
assert.equal(merged.conflicts.length, 0);
assert.equal(merged.result.rows[1].label, "theirs");
remote.rows[0].label = "other";
assert.equal(sync.merge(base, local, remote).conflicts.length, 1);
(async () => {
  const db = new PGlite(),
    owner = crypto.randomUUID(),
    other = crypto.randomUUID();
  const email = "test@example.invalid",
    digest = await sync.digest(email);
  await db.exec(`create role anon; create role authenticated; create schema auth; create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz);
 create function auth.uid() returns uuid language sql as 'select current_setting(''app.uid'')::uuid';
 create function auth.jwt() returns jsonb language sql as 'select jsonb_build_object(''email'',current_setting(''app.email''))';
 grant usage on schema auth to authenticated;
 insert into auth.users values ('${owner}','${email}',now()),('${other}','other@example.invalid',now());`);
  await db.exec(fs.readFileSync("finance-cloud.sql", "utf8"));
  await db.exec(
    `insert into finance_vaults(owner,email_digest,envelope) values ('${owner}','${digest}','{"tag":"sample","rescue":{},"box":{}}');set role anon;`,
  );
  await assert.rejects(db.exec("select * from finance_vaults"));
  const login = (id, name) =>
    db.exec(`reset role;set role authenticated;set app.uid='${id}';set app.email='${name}'`);
  const read = async () => (await db.query("select revision from finance_vaults")).rows;
  await login(other, email);
  assert.deepEqual(await read(), []);
  await login(owner, "other@example.invalid");
  assert.deepEqual(await read(), []);
  await login(owner, email);
  assert.equal((await read())[0].revision, 1);
  await assert.rejects(db.exec("delete from finance_vaults"));
  await assert.rejects(db.exec("update finance_vaults set revision=3"));
  await db.exec("update finance_vaults set revision=2 where revision=1");
  assert.equal(
    (await db.query("update finance_vaults set revision=2 where revision=1 returning revision"))
      .rows.length,
    0,
  );
  await db.close();
  console.log(
    "Wallet calculations, conflict detection, owner restrictions and stale write protection passed",
  );
})().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});

for (const kind of ["EPF", "PPF", "FD"]) {
  const base = [
    bank,
    make("open", "Snapshot", { account: "cash", amount: "100" }),
    make("deposit", kind, {}),
    make("initial", "Snapshot", { account: "deposit", amount: "20" }),
  ];
  const transfer = entry("move", "cash", "Transfer", "30", "deposit");
  for (const [patch, remaining] of [
    [{}, 70],
    [{ amount: "15" }, 85],
    [{ deleted: true }, 100],
    [{ status: "Planned" }, 100],
  ]) {
    const data = [...base, { ...transfer, ...patch }];
    M.validate(data);
    const w = M.worth(data, currency, asof);
    assert.equal(w.net, D(120));
    assert.equal(w.items[0].native, D(remaining));
    assert.equal(w.items[1].native, D(120 - remaining));
    assert.equal(w.free, D(remaining));
  }
  assert.equal(
    M.worth(
      [...base, transfer, { ...correction, account: "deposit", amount: "50" }],
      currency,
      asof,
    ).net,
    D(120),
  );
}
{
  const start = [rows[1], make("unused", "Snapshot", { account: "b", amount: "0" })];
  assert.equal(M.worth(start, currency, asof).net, 0n);
  assert.equal(M.worth([...start, entry("use", "b", "Expense", "15")], currency, asof).net, -D(15));
}

{
  const sale = {
    ...entry("sale", "cash", "Investment redemption", "40"),
    quantity: "4",
    investment: "share",
  };
  const position = (entries) =>
    M.worth([bank, stock, valuation, ...entries], currency, asof).items.find(
      (i) => i.a.id === "share",
    );
  assert.equal(position([sale]).cost, D(54));
  assert.equal(position([{ ...sale, disposedCost: "35" }]).cost, D(55));
  assert.equal(position([{ ...sale, deleted: true }]).cost, D(90));
  assert.equal(position([purchase]).cost, D(110));
  for (const kind of ["FD", "EPF", "PPF"]) {
    const deposit = make("dep", kind, kind === "FD" ? { principal: "50" } : { costBasis: "50" });
    const topup = entry("top", "cash", "Transfer", "15", "dep");
    const statement = make("value", "Snapshot", { date: asof, account: "dep", amount: "70" });
    const value = (r) =>
      M.worth([bank, deposit, statement, r], currency, asof).items.find((i) => i.a.id === "dep");
    assert.equal(value(topup).cost, D(65));
    assert.equal(value(topup).native, D(70));
    assert.equal(value({ ...topup, amount: "10" }).cost, D(60));
    assert.equal(value({ ...topup, deleted: true }).cost, D(50));
  }
}

{
  const gold = make("metal", "Gold", { weight: "10", costBasis: "50", karat: "18" });
  const price = make("metal-value", "Snapshot", {
    account: "metal",
    amount: "75",
    unitPrice: "10",
  });
  const buy = { ...purchase, investment: "metal" };
  const item = M.worth([bank, gold, price, buy], currency, asof).items[1];
  assert.equal(item.units, D(12));
  assert.equal(item.native, D(90));
  assert.equal(item.cost, D(70));
}
