const assert = require("node:assert/strict"),
  m = require("../finance-model"),
  p = require("../finance-planning");
const { decimal: D, text } = m;
const make = (kind, id, x = {}) => ({
  kind,
  id,
  label: id,
  date: "2032-01-01",
  currency: "AED",
  ...x,
});
const a = make("Account", "a", { access: "Liquid", lien: "No", eligible: "Confirmed" }),
  b = make("Card", "b", { currency: "INR", limit: "300" });
const snap = make("Snapshot", "s", { account: "a", amount: "100" });
const rate = make("FX", "fx", { rate: "10" });
const data = [a, b, snap, rate];
assert.equal(m.worth([a], "AED", a.date).net, null);
assert.equal(m.worth(data, "AED", a.date).missing, 1);
assert.equal(m.worth([a, { ...snap, amount: "0" }], "AED", a.date).net, 0n);
assert.equal(m.worth([a, { ...snap, amount: "-1" }], "AED", a.date).net, -D(1));
assert.equal(m.convert(D("0.10") + D("0.2"), "AED", "INR", D(10)), D(3));
assert.equal(text(D("-1.005"), 2), "-1.01");
const transfer = make("Entry", "x", {
  account: "a",
  to: "b",
  amount: "8",
  received: "80",
  fx: "10",
  flow: "Card repayment",
  status: "Posted",
  fee: "1",
});
const cost = make("Entry", "c", {
  flow: "Expense",
  account: "a",
  amount: "3",
  status: "Posted",
  link: "test",
  fx: "10",
});
const posted = [...data, transfer, cost];
assert(m.validate(posted));
assert.throws(() => m.validate([...posted, { ...cost, id: "dup" }]));
assert.equal(m.savings(posted, "AED", "2032", "2033").saved, D(-4));
assert.equal(m.savings([...posted, { ...rate, rate: "20" }], "INR", "2032", "2033").saved, D(-40));
assert.equal(
  m.savings([{ ...transfer, flow: "Transfer", fee: "0" }], "AED", "2032", "2033").saved,
  0n,
);
assert.equal(
  m.reconcile(posted, { account: "a", start: "2032", date: "2033", opening: "100", closing: "88" }),
  0n,
);
assert.equal(m.stage(posted, [transfer]).duplicates, 1);
assert.deepEqual(m.csv('hello,"a,b"\n1,2'), [
  ["hello", "a,b"],
  ["1", "2"],
]);
assert.equal(m.safeCell("=1+1"), "'=1+1");
const goal = make("Goal", "g", { target: "150", status: "Approved", due: "2032-01-31" });
const earmark = make("Allocation", "z", {
  goal: "g",
  account: "a",
  amount: "20",
  status: "Approved",
});
const funded = [...data, goal, earmark];
assert(m.validate(funded));
assert.throws(() => m.validate([...funded, { ...earmark, id: "other", amount: "81" }]));
assert.throws(() => m.validate([...funded.filter((r) => r !== a), { ...a, lien: "Yes" }]));
const cash = [
  ...funded,
  make("Budget", "i", { flow: "Income", amount: "40" }),
  make("Budget", "e", { flow: "Expense", amount: "120", frequency: "Annual" }),
];
const months = p.forecast(cash, a.date, 12, "AED", { floor: "0" });
assert(months[0].breach && !months.at(-1).breach);
assert.equal(p.emi(D(120), 0n, 12), D(10));
assert.equal(text(p.emi(D(1000), D(12), 12), 2), "88.85");
assert.equal(p.amortize(D(1000), D(12), 12, D(10)).at(-1).outstanding, 0n);
assert.equal(p.fd(D(100), D(10), 2, 1), D(121));
assert.equal(p.gold(D(2), D("0.8"), D(10), D(1)), D(15));
assert.equal(p.gold(null, D("0.8"), D(10), D(1)), null);
assert.equal(p.travel([{ start: "2032-02-28", date: "2032-03-01" }], 2031), 3);
assert.throws(() =>
  p.travel(
    [
      { start: a.date, date: "2032-02-01" },
      { start: a.date, date: a.date },
    ],
    2031,
  ),
);
assert.equal(p.professional({ approval: "Confirmed" }), "Pending");
const flows = [-100, 110].map((x, i) => ({ date: 2033 + i + "-01-01", amount: D(x) }));
assert(Math.abs(p.xirr(flows).rate - 0.1) < 0.00001);
assert.equal(p.xirr(flows.slice(1)).state, "Insufficient cash flows");
assert.equal(
  p.xirr([-100, 230, -132].map((x, i) => ({ date: 2033 + i + "-01-01", amount: D(x) }))).state,
  "Multiple roots",
);
const buy = make("Trade", "buy", {
  action: "Buy",
  account: "q",
  price: "5",
  quantity: "3",
  fee: "0",
  tax: "0",
  status: "Verified",
});
const position = p.holding(
  [
    buy,
    { ...buy, action: "Sell", id: "sale", lot: "buy", quantity: "1", price: "8" },
    { ...snap, account: "q", amount: "12" },
  ],
  "q",
  a.date,
);
assert.equal(position.realized, D(3));
assert.equal(position.unrealized, D(2));
assert.equal(p.fi(D(1000), D(5), 0n, 1), D(20000));
console.log(
  "Ledger, fixed point, FX, reconciliation, travel, funding, dated forecast, debt, lots and performance passed",
);

{
  const other = make("Goal", "other", { goalType: "Education", target: "50", status: "Approved" });
  const retirement = make("Goal", "ret", {
    goalType: "Retirement",
    target: "80",
    status: "Approved",
  });
  const pension = make("EPF", "epf", { access: "Restricted" });
  const deposit = make("Snapshot", "p", { account: "epf", amount: "80" });
  const pool = [a, snap, goal, other, pension, deposit, retirement];
  const auto = p.coverage(pool, "AED", a.date);
  assert.equal(auto.byGoal.get("ret").funded, D(80));
  assert.equal(auto.byGoal.get("g").funded, D(75));
  assert.equal(auto.byGoal.get("other").funded, D(25));
  const fixed = p.coverage([...pool, earmark], "AED", a.date);
  assert.equal(fixed.byGoal.get("g").funded, D(20));
  assert.equal(fixed.byGoal.get("other").funded, D(50));
  assert.equal(fixed.pool, D(80));
  assert.equal(p.coverage([...pool, b], "AED", a.date).byGoal.get("g").funded, null);
  const debt = make("Snapshot", "due", { account: "b", amount: "200", currency: "INR" });
  assert.equal(p.coverage([...pool, b, debt, rate], "AED", a.date).byGoal.get("g").funded, D(60));
  assert.equal(
    p.coverage([...pool, { ...earmark, deleted: true }], "AED", a.date).byGoal.get("g").funded,
    D(75),
  );
  assert.equal(p.maturityReturn(D(200), D(230)), D(15));
  assert.equal(p.maturityReturn(D(200), D(190)), D(-5));
  assert.equal(p.maturityReturn(D(200), null), null);
  assert.equal(p.maturityReturn(0n, D(200)), null);
}
