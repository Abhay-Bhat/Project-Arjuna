const certPriorities = [
  "Primary",
  "Optional High",
  "Optional Medium",
  "Optional Low",
  "Stretch",
  "Future",
  "Deferred",
];
const activationStates = [
  "Catalog only",
  "Planned",
  "Actively preparing",
  "Paused",
  "Deferred",
  "Completed",
  "Archived",
];
const activeCert = (c) => ["Planned", "Actively preparing", "Completed"].includes(c.activation);
const catalog = [
  ["foundations", "GitHub Foundations", "GitHub", "Git", 3, 0, 0, "Early 2027 · optional"],
  ["pca", "Prometheus Certified Associate", "CNCF", "Observability", 5],
  ["cgoa", "Certified GitOps Associate", "CNCF", "GitOps", 5],
  ["kcna", "Kubernetes and Cloud Native Associate", "CNCF", "Kubernetes", 5],
  ["kcsa", "Kubernetes and Cloud Native Security Associate", "CNCF", "Kubernetes", 5],
  [
    "cka",
    "Certified Kubernetes Administrator (CKA)",
    "CNCF",
    "Kubernetes",
    0,
    6,
    10,
    "October–November 2027",
    0,
    10,
    11,
  ],
  [
    "ckad",
    "Certified Kubernetes Application Developer (CKAD)",
    "CNCF",
    "Kubernetes",
    4,
    0,
    0,
    "December 2027 or 2028",
    0,
    12,
    12,
  ],
  [
    "cks",
    "Certified Kubernetes Security Specialist (CKS)",
    "CNCF",
    "Kubernetes",
    5,
    0,
    0,
    "After CKA and security preparation",
  ],
  ["clf", "AWS Certified Cloud Practitioner", "AWS", "AWS", 3, 6, 7, "August 2027", 15, 8, 8],
  [
    "saa",
    "AWS Certified Solutions Architect – Associate",
    "AWS",
    "AWS",
    1,
    7,
    11,
    "December 2027 or Q1 2028",
    45,
    12,
    12,
  ],
  ["cloudops", "AWS Certified CloudOps Engineer – Associate", "AWS", "AWS", 5, 0, 0, "2028"],
  ["dev", "AWS Certified Developer – Associate", "AWS", "AWS", 5, 0, 0, "2028"],
  [
    "professional",
    "AWS Certified DevOps Engineer – Professional",
    "AWS",
    "AWS",
    5,
    0,
    0,
    "2028 or later",
  ],
  [
    "tf",
    "HashiCorp Certified: Terraform Associate",
    "HashiCorp",
    "Terraform",
    1,
    8,
    9,
    "September–October 2027",
    15,
    9,
    10,
  ],
  [
    "vault",
    "HashiCorp Vault Associate",
    "HashiCorp",
    "Vault",
    4,
    0,
    0,
    "Q4 2027 or 2028",
    0,
    10,
    12,
  ],
  [
    "rhcsa",
    "Red Hat Certified System Administrator (RHCSA)",
    "Red Hat",
    "Linux",
    2,
    1,
    3,
    "April–June 2027 or later",
    35,
    4,
    6,
  ],
  [
    "ex280",
    "Red Hat Certified OpenShift Administrator (EX280)",
    "Red Hat",
    "OpenShift",
    2,
    0,
    0,
    "Q4 2027 or 2028",
    30,
    10,
    12,
  ],
  ["rhce", "Red Hat Certified Engineer (RHCE)", "Red Hat", "Linux", 5, 0, 0, "2028 or later"],
  [
    "actions",
    "GitHub Actions Certification",
    "GitHub",
    "CI/CD",
    2,
    5,
    6,
    "June–July 2027",
    12,
    6,
    7,
  ],
  ["azure", "Microsoft Certified: Azure Administrator Associate (AZ-104)", "Microsoft", "Azure", 5],
  ["gcp", "Google Cloud Associate Cloud Engineer", "Google Cloud", "GCP", 5],
  ["finops", "FinOps Certified Practitioner", "FinOps Foundation", "FinOps", 5],
];
const monthBoundary = (month, last = false) =>
  month
    ? new Date(Date.UTC(2027, last ? month : month - 1, last ? 0 : 1)).toISOString().slice(0, 10)
    : "";
const certDefaults = {
  kind: "cert",
  priority: "Optional Medium",
  activation: "Catalog only",
  currency: "INR",
  year: 2027,
  extra: 0,
  overlap: 0,
  threshold: 80,
  mocks: 1,
  practical: 1,
  prereq: "Unverified",
  independent: "Pending",
  topics: [],
};
const certSeed = catalog.map(
  ([id, title, provider, technology, p, start, end, window = "", extra = 0, a, b]) => ({
    ...certDefaults,
    id,
    title,
    provider,
    technology,
    priority: certPriorities[p],
    year: p === 5 ? 2028 : 2027,
    start: monthBoundary(start),
    end: monthBoundary(end, true),
    window,
    extra,
    proposed: monthBoundary(a),
    through: monthBoundary(b, true),
    topics:
      {
        cka: ["track-6", "track-10"],
        tf: ["track-8"],
        saa: ["track-7"],
        clf: ["track-7"],
        actions: ["track-5"],
        rhcsa: ["track-1"],
        ex280: ["track-6"],
      }[id] || [],
    ...(id === "cka"
      ? {
          activation: "Planned",
          mocks: 2,
          official:
            "https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/",
        }
      : {}),
    notes:
      id === "cks"
        ? "Verify official prerequisites before booking."
        : id === "rhcsa"
          ? "Continue practice after March."
          : "",
    version: 0,
  }),
);
const ckaObjectives = [
  "Independent Kubernetes administration",
  "Independent Kubernetes troubleshooting",
  "Validated networking",
  "Validated storage",
].map((title, i) => ({
  kind: "objective",
  id: "cka-" + i,
  title,
  cert: "cka",
  weight: 1,
  required: "Yes",
  independent: i < 2 ? "Yes" : "No",
  version: 0,
}));
const scenarioSeeds = [
  ["Minimum", ["cka"]],
  ["Target", ["cka", "tf"]],
  ["Stretch", ["cka", "tf", "saa"]],
  ["Selective", []],
].map(([title, members], i) => ({ kind: "scenario", id: "plan-" + i, title, members, version: 0 }));
const defaultCenter = [...certSeed, ...ckaObjectives, ...scenarioSeeds];

function portfolio(records) {
  const map = new Map(defaultCenter.map((r) => [r.id, r]));
  for (const r of records) map.set(r.id, r);
  return [...map.values()];
}
const sumBy = (rows, key) => rows.reduce((sum, r) => sum + Number(r[key] || 0), 0);
const percent = (a, b) => (b ? Math.round((a * 100) / b) : null);
function capacity(certs) {
  const extra = sumBy(certs, "extra"),
    clashes = [];
  for (const [i, c] of certs.entries())
    for (const d of certs.slice(i + 1)) {
      if (c.start && d.start && c.end && d.end && c.start <= d.end && d.start <= c.end)
        clashes.push(c.title + " / " + d.title);
    }
  return {
    extra,
    core: 242,
    total: 242 + extra,
    left: 0 - extra,
    clashes,
    overlap: sumBy(certs, "overlap"),
  };
}
function netCost(c) {
  const cents = (k) => Math.round(Number(c[k] || 0) * 100);
  return (
    (cents("fee") +
      cents("practiceCost") +
      cents("courses") +
      cents("labs") -
      cents("discount") -
      cents("refund")) /
    100
  );
}
function assess(c, records, today) {
  const objectives = records.filter((r) => r.kind === "objective" && r.cert === c.id);
  const ids = new Set(objectives.map((o) => o.id));
  const activities = records.filter(
    (r) => r.kind === "activity" && r.links.some((id) => ids.has(id)),
  );
  const done = activities.filter((r) => r.outcome === "Completed");
  const linked = (o, a) => a.links.includes(o.id);
  const covered = objectives.filter((o) => done.some((a) => linked(o, a)));
  const shared = covered.filter((o) => done.some((a) => linked(o, a) && a.source === "Core"));
  const unmet = objectives.filter(
    (o) =>
      o.required === "Yes" &&
      !done.some(
        (a) =>
          linked(o, a) &&
          a.evidence?.trim() &&
          a.validation === "Validated" &&
          (o.independent !== "Yes" || a.independent === "Yes"),
      ),
  );
  const practical = done.filter(
    (a) => a.type === "Practical assessment" && a.validation === "Validated" && a.evidence?.trim(),
  );
  const mocks = done.filter((a) => a.type === "Timed mock");
  const passes = mocks.filter((a) => a.score >= c.threshold).length;
  const attempts = records
    .filter((r) => r.kind === "attempt" && r.cert === c.id)
    .sort((a, b) => b.date.localeCompare(a.date));
  const latest = attempts[0];
  const coverage = percent(sumBy(covered, "weight"), sumBy(objectives, "weight"));
  const additional = sumBy(
    done.filter((r) => r.source === "Exam specific" && r.charged === c.id),
    "hours",
  );
  const practicalOK =
    practical.length >= c.practical &&
    !unmet.length &&
    done.some((a) => a.independent === "Yes" && a.evidence?.trim() && a.validation === "Validated");
  const ready =
    objectives.length > 0 &&
    covered.length === objectives.length &&
    practicalOK &&
    passes >= c.mocks &&
    ["Met", "None"].includes(c.prereq);
  let status = !done.length
    ? "Not assessed"
    : covered.length < objectives.length
      ? "Foundation building"
      : !practicalOK
        ? "Practical validation required"
        : passes < c.mocks
          ? "Mock examination required"
          : ready
            ? "Ready for consideration"
            : "In preparation";
  if (c.booked) status = "Examination booked";
  if (latest && latest.result !== "Pending" && (!c.booked || latest.date >= c.booked))
    status = latest.result;
  if (c.activation === "Deferred") status = "Deferred";
  if (c.expiry && c.expiry < today) status = "Expired";
  return {
    objectives,
    activities,
    attempts,
    latest,
    coverage,
    shared: percent(sumBy(shared, "weight"), sumBy(objectives, "weight")),
    gaps: objectives.filter((o) => !covered.includes(o)),
    unmet,
    practicalOK,
    practical,
    passes,
    mocks,
    additional,
    remaining: Math.max(0, c.extra - additional),
    actual: sumBy(done, "hours"),
    status,
    ready,
  };
}
if (typeof module !== "undefined")
  module.exports = { portfolio, capacity, assess, netCost, activeCert, sumBy, percent };
