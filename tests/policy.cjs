const assert = require("node:assert/strict");
const fs = require("node:fs");
const read = (f) => fs.readFileSync(f, "utf8");
const lock = JSON.parse(read("package-lock.json"));
const manifest = JSON.parse(read("package.json"));
assert.equal(lock.lockfileVersion, 3);
assert.deepEqual(lock.packages[""].devDependencies, manifest.devDependencies);
for (const [name, entry] of Object.entries(lock.packages)) {
  if (!name) continue;
  assert.match(entry.resolved, /^https:\/\/registry\.npmjs\.org\//);
  assert.match(entry.integrity, /^sha512-[A-Za-z0-9+/]{86}==$/);
  assert.match(entry.version, /^\d+\.\d+\.\d+$/);
}
for (const page of ["index", "technical", "financials", "upsc"]) {
  const html = read(page + ".html");
  const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)];
  assert(scripts.length >= 5);
  for (const [tag, body] of scripts) {
    assert.equal(body.trim(), "");
    assert.match(tag, /defer src="\.\/[a-z-]+\.js\?v=\d+"/);
  }
}
assert.match(read("store.js"), /script\.integrity\s*=\s*"sha384-[\w+/]{64}"/);
for (const [file, table] of [
  ["database.sql", "forge_milestones"],
  ["certifications.sql", "forge_cert_records"],
  ["mission.sql", "mission_records"],
  ["learning.sql", "forge_learning"],
]) {
  assert(read(file).includes("alter table public." + table + " enable row level security"));
  assert(read(file).includes("with check (owner=(select auth.uid()))"));
}
console.log(
  "Static script policies, RLS declarations and pinned dependency integrity metadata passed",
);
