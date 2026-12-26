const assert = require("node:assert/strict");
const fs = require("node:fs");
const M = require("../mission-model");
const { defaults: c, generate, phases, add, sum, capacity } = M;
const dates = phases(c).map((p) => p.start);
assert.deepEqual(dates.slice(4), [
  "2028-01-01",
  "2028-02-06",
  "2028-03-05",
  "2028-04-30",
  "2028-05-28",
  "2028-05-29",
  "2028-08-18",
]);
assert.equal(M.diff(dates[10], dates[9]), 81);
assert.equal(
  sum(M.subjects, (s) => s.classes),
  566,
);
assert.equal(
  sum(M.subjects, (s) => s.classes * 3.5),
  1981,
);
assert.equal(M.leaves.length, new Set(M.leaves.map((l) => l.id)).size);
assert(
  M.leaves.every(
    (l) => l.clauses?.length && l.outcome && l.task && (!l.prior || M.topics[l.prior]),
  ),
);
assert(M.clauses.every((x) => x.count));
const days = generate(c),
  annual = days.filter((d) => d.date < "2028"),
  tasks = annual.flatMap((d) => d.tasks);
assert.equal(sum(tasks), 792 * 60);
assert.equal(sum(tasks.filter((t) => t.key === "gs")), 415 * 60);
assert.equal(sum(tasks.filter((t) => t.key === "optional")), 180 * 60);
assert.equal(sum(tasks.filter((t) => t.key === "news")), 66 * 60);
assert.equal(
  new Set(tasks.flatMap((t) => t.links)).size,
  M.leaves.filter((l) => l.minutes && l.subject !== "ca").length,
);
assert.equal(new Set(tasks.map((t) => t.id)).size, tasks.length);
assert.equal(new Set(annual.filter((d) => d.cap.buffer).map((d) => d.cap.w)).size, 8);
assert(days.every((d) => sum(d.tasks, (t) => t.allocated) <= d.cap.available));
assert.equal(capacity("2027-01-04", c).up, 12);
assert.equal(capacity("2027-01-18", c).up, 18);
assert.equal(capacity("2028-03-15", c).recommended, 2);
assert.equal(capacity("2028-05-29", c).recommended, 0);
for (const delta of [-20, 0, 13]) {
  const cfg = structuredClone(c);
  if (delta)
    for (const key of ["pre", "main"])
      cfg.events[key].official = add(c.events[key].estimate, delta);
  const pre = M.anchor(cfg.events.pre);
  const plan = generate(cfg);
  const protectedDays = plan.filter((d) => d.date >= add(pre, -112) && d.date < pre);
  assert.equal(protectedDays.length, 112);
  assert(protectedDays.every((d) => d.tasks.every((t) => !t.title.includes("Sociology"))));
  assert.equal(plan.find((d) => d.date === add(pre, 1)).phase.i, 9);
  assert.equal(
    M.conflicts(
      [
        { status: "Completed", date: pre },
        { status: "Blocked", date: pre },
      ],
      [{ kind: "cert", booked: pre }],
      cfg,
    ).length,
    2,
  );
}
const busy = structuredClone(c);
busy.weeks["2027-02-01"] = { mode: "Busy", rest: 1 };
busy.weeks["2027-02-08"] = { mode: "Critical", rest: 6 };
assert.equal(capacity("2027-02-01", busy).up, 9);
assert.equal(capacity("2027-02-02", busy).available, 0);
assert(
  generate(busy)
    .find((d) => d.date === "2027-02-08")
    .tasks.every((t) => !t.allocated || t.key === "recall"),
);
assert.equal(M.score(c.rules.P, 10, 3, 100), 18);
if (process.argv.includes("--report"))
  fs.writeFileSync(
    "docs/MISSION-COVERAGE.md",
    [
      "# UPSC Mission 2028 coverage",
      "",
      "Reviewed 26 December 2026 against the [2026 notice](" +
        M.notice +
        "). Printed page ranges refer to the PDF. Local IDs group related subclauses by syllabus bullet or optional heading. These are study mappings. Detailed leaf equivalence and 2028 rules remain pending.",
      "",
      M.clauses.length +
        " mapped groups · " +
        M.leaves.length +
        " leaves · 0 orphan leaves · 0 empty groups. Overlap does not add time.",
      "",
      "Local ID | Subject area | Section | Pages | Study IDs | Leaves",
      "---|---|---|---|---|---",
      ...M.clauses.map((x) =>
        [x.id, x.name, x.section, x.pages, x.refs.join(", "), x.count].join(" | "),
      ),
      "",
    ].join("\n"),
  );
console.log("Mission calendar, budgets, curriculum, protected window and capacity passed");
