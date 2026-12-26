const V = require("../finance-vault");
const assert = require("node:assert/strict");
(async () => {
  const owner = await V.identity("a", "profile"),
    password = crypto.randomUUID(),
    phrase = crypto.randomUUID();
  const k = await V.keys(owner, password, phrase);
  const value = { rows: [{ id: crypto.randomUUID(), amount: null }] };
  const backup = await V.pack(k, value, 1);
  const restored = await V.keys(owner, password, phrase, backup);
  assert.deepEqual(await V.unpack(restored, backup), value);
  assert(!JSON.stringify(backup).includes(value.rows[0].id));
  await assert.rejects(V.keys("other", password, phrase, backup));
  await assert.rejects(V.keys(owner, crypto.randomUUID(), phrase, backup));
  await assert.rejects(
    V.unpack(await V.keys(owner, password, crypto.randomUUID(), backup), backup),
  );
  await assert.rejects(V.unpack(k, { ...backup, version: 2 }));
  await assert.rejects(V.unpack(k, { ...backup, body: "AAAA" + backup.body.slice(4) }));
  console.log("Profile isolation, encrypted recovery, credentials and tampering passed");
})();
