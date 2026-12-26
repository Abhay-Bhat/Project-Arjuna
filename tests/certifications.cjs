const assert = require("node:assert/strict");
const { portfolio, capacity, assess, activeCert, netCost, sumBy } = require("../cert-model.js");
const base = portfolio([]);
const find = (id) => base.find((r) => r.id === id);
const cka = find("cka");
const today = "2027-08-10";
assert.equal(base.filter((r) => r.kind === "cert").length, 22);
assert.equal(base.filter(activeCert).length, 1);
assert.equal(assess(cka, base, today).status, "Not assessed");
assert.equal(assess(cka, base, today).coverage, 0);
for (const [i, total] of [242, 257, 302, 242].entries()) {
  const plan = find("plan-" + i).members.map(find);
  assert.equal(capacity(plan).total, total);
  assert.equal(capacity(plan).left, 242 - total);
}
assert.equal(capacity([cka, find("tf")]).clashes.length, 1);
assert.equal(capacity([cka, find("rhcsa")]).clashes.length, 0);
const deferred = { ...find("tf"), activation: "Deferred", year: 2028 };
assert.equal(portfolio([deferred]).find((x) => x.id === "tf").priority, "Optional High");
assert.equal(activeCert(deferred), false);
assert.equal(assess({ ...cka, expiry: "2027-09-01" }, base, today).status, "Not assessed");
assert.equal(assess(deferred, base, today).status, "Deferred");
assert.equal(activeCert({ ...deferred, activation: "Planned" }), true);
const objectives = base.filter((r) => r.kind === "objective");
const rows = portfolio([{ id: "shared", kind: "objective", cert: "tf", weight: 1 }]);
const sample = {
  kind: "activity",
  links: [...objectives.map((r) => r.id), "shared"],
  source: "Core",
  outcome: "Completed",
  hours: 3,
  type: "Learning topic",
  id: "a",
};
rows.push(sample);
assert.equal(assess(cka, rows, today).shared, 100);
assert.equal(assess(find("tf"), rows, today).coverage, 100);
assert.equal(
  sumBy(
    rows.filter((r) => r.kind === "activity"),
    "hours",
  ),
  3,
);
assert.equal(assess(cka, rows, today).ready, false);
rows.push({
  ...sample,
  id: "lab",
  type: "Practical assessment",
  evidence: "validated lab",
  validation: "Validated",
  independent: "Yes",
  score: 87,
});
assert.equal(assess(cka, rows, today).status, "Mock examination required");
for (const score of [79, 80, 90])
  rows.push({ ...sample, id: "mock" + score, type: "Timed mock", score });
assert.equal(assess(cka, rows, today).ready, false);
assert.equal(assess({ ...cka, prereq: "Met" }, rows, today).status, "Ready for consideration");
assert.equal(assess({ ...cka, prereq: "Met", threshold: 90 }, rows, today).ready, false);
for (const [date, result] of [
  ["2027-10-10", "Failed"],
  ["2027-11-10", "Passed"],
])
  rows.push({ id: date, kind: "attempt", cert: "cka", date, result });
assert.equal(assess(cka, rows, "2027-12-10").attempts.length, 2);
assert.equal(assess(cka, rows, "2027-12-10").status, "Passed");
assert.equal(assess({ ...cka, expiry: "2028-10-01" }, rows, "2028-10-02").status, "Expired");
assert.equal(
  netCost({ fee: 99.3, practiceCost: 10, labs: 5, courses: 9, refund: 20, discount: 4.2 }),
  99.1,
);
console.log(
  "Catalog, shared evidence, effort, scenarios, overlap, deferral, validation, attempts, expiry and expenses passed",
);
