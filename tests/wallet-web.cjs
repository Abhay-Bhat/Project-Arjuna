const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  crypto = require("node:crypto"),
  V = require("../finance-vault");
global.FinanceVault = V;
const Sync = require("../finance-cloud");
async function fixture() {
  const email = "test@example.invalid",
    hash = await Sync.digest(email);
  const secret = V.b64(V.bytes(32)),
    recovery = V.b64(V.bytes(32)),
    tag = "fixture";
  const aes = (k) =>
    crypto.webcrypto.subtle.importKey("raw", V.raw(k), "AES-GCM", false, ["encrypt"]);
  const aad = "arjuna:finance:2:" + hash + ":" + tag;
  const row = {
    date: "2024-01-01",
    status: "Reported",
    currency: "AED",
    source: "Test",
    version: 1,
    label: "Test wallet",
  };
  const doc = {
    settings: { base: "AED", zone: "Asia/Dubai", widgets: ["Position", "Goals"], stale: 31 },
    audit: [],
    batches: [],
    rows: [
      { ...row, id: "bank", kind: "Account" },
      { ...row, id: "balance", kind: "Snapshot", account: "bank", amount: "100" },
    ],
  };
  const password = crypto.randomUUID(),
    salt = V.b64(V.bytes(16));
  const login = await V.seal(await V.derive(password, salt), secret, aad + ":login");
  return {
    legacy: { password, salt, login },
    email,
    recovery,
    hash,
    envelope: {
      tag,
      rescue: await V.seal(await aes(recovery), secret, aad + ":recovery"),
      box: await V.seal(await aes(secret), doc, aad + ":1"),
    },
  };
}
(async () => {
  const { email, recovery, hash, envelope, legacy } = await fixture();
  const b = await chromium.launch({
    headless: true,
    ...(process.env.BROWSER_CHANNEL ? { channel: process.env.BROWSER_CHANNEL } : {}),
  });
  try {
    const p = await b.newPage(),
      root = "http://localhost/Project-Arjuna/";
    const errors = [];
    p.on("pageerror", () => errors.push(1));
    p.setDefaultTimeout(6000);
    await p.route("**/*", (route) => {
      const url = route.request().url();
      if (!url.startsWith(root)) return route.abort();
      const path = new URL(url).pathname.slice(16);
      if (path === "config.js")
        return route.fulfill({
          contentType: "text/javascript",
          body: 'const cloudConfig={url:"https://example.invalid",publishableKey:"test"}',
        });
      return fs.existsSync(path) ? route.fulfill({ path }) : route.abort();
    });
    await p.addInitScript(
      ({ email, hash, envelope }) => {
        localStorage.setItem("arjuna-skillforge-auth", "fixture");
        window.row = { owner: "owner", email_digest: hash, revision: 1, envelope };
        window.wrong = true;
        window.supabase = {
          createClient: () => ({
            auth: {
              getUser: async () => ({
                data: {
                  user: {
                    id: "owner",
                    email: window.wrong ? "other@example.invalid" : email,
                    email_confirmed_at: "confirmed",
                  },
                },
              }),
              onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
            },
            from: () => ({
              eq() {
                return this;
              },
              select() {
                if (this.write) {
                  Object.assign(window.row, this.write);
                  return { data: [{ revision: window.row.revision }] };
                }
                return this;
              },
              maybeSingle() {
                return { data: structuredClone(window.row) };
              },
              update(v) {
                this.write = v;
                return this;
              },
            }),
          }),
        };
      },
      { email, hash, envelope },
    );
    await p.goto(root + "financials.html");
    const click = (a) =>
        p
          .locator('[data-fin="' + a + '"]')
          .first()
          .click(),
      go = (k) => p.click('aside [data-key="' + k + '"]'),
      submit = () => p.click("dialog .primary");
    await click("cloud");
    await p.waitForFunction(() =>
      document.querySelector("output").textContent.includes("No private vault"),
    );
    await p.evaluate(() => (window.wrong = false));
    await click("cloud");
    assert.equal(await p.locator("[name=secret]").count(), 0);
    await p.setInputFiles('dialog [name="rescue"]', {
      name: "test.key",
      mimeType: "text/plain",
      buffer: Buffer.from(recovery),
    });
    await p.check("[name=trust]");
    await submit();
    await p.waitForSelector("aside");
    await p.locator("#fbody").getByText("Test wallet", { exact: true }).first().waitFor();
    assert.equal(await p.evaluate(() => row.revision), 1);
    await p.waitForSelector(".money-donut");
    await p.waitForSelector(".money-rank button");
    await click("mask");
    assert.equal(await p.locator("main").getByText("Test wallet").count(), 0);
    await click("mask");
    for (const k of ["Assets", "Plan", "Wallet", "Summary"]) {
      await go(k);
      assert.equal(await p.getByText("Check inputs").count(), 0);
    }
    await go("Wallet");
    await click("quick");
    await p.selectOption("[name=flow]", "Expense");
    await p.fill("[name=label]", "Fixture test purchase");
    await p.fill("[name=amount]", "4.50");
    await p.fill("[name=category]", "Shopping");
    await p.check("[name=repeat]");
    await p.fill("[name=due]", "2040-01-01");
    await submit();
    await p.getByText("Approve change").click();
    await p.getByText("Fixture test purchase", { exact: false }).first().waitFor();
    assert(!(await p.evaluate(() => JSON.stringify(row).includes("Fixture test purchase"))));
    await go("Assets");
    await click("lock");
    await p.evaluate(() => (window.wrong = true));
    await click("cloud");
    await p.waitForFunction(() =>
      document.querySelector("output").textContent.includes("No private vault"),
    );
    assert.equal(await p.locator("aside").count(), 0);
    await p.evaluate(() => (window.wrong = false));
    await click("cloud");
    assert.equal(await p.locator("[name=secret]").count(), 0);
    await p.waitForSelector("aside");
    await p.locator("#fbody").getByText("Test wallet", { exact: true }).first().waitFor();
    await go("Wallet");
    await p.getByText("Fixture test purchase", { exact: false }).first().waitFor();
    await p.waitForSelector(".walletlegend svg");
    // Simulate another authenticated browser publishing the next encrypted revision.
    await p.evaluate(async (rescue) => {
      const who = { id: row.owner, hash: row.email_digest };
      const { k, doc } = await PrivateSync.unlock(
        who,
        { current: row.envelope, version: row.revision },
        null,
        rescue,
      );
      doc.rows.find((r) => r.kind === "Entry").label = "Remote update";
      row.revision++;
      row.envelope.box = await FinanceVault.seal(k.key, doc, k.tag + ":" + row.revision);
      window.dispatchEvent(new Event("online"));
    }, recovery);
    await p.getByText("Remote update", { exact: false }).first().waitFor();
    await go("Settings");
    await click("forget");
    await click("cloud");
    await p.waitForSelector("dialog [name=rescue]");
    await p.keyboard.press("Escape");
    await p.evaluate(({ salt, login }) => Object.assign(row.envelope, { salt, login }), {
      salt: legacy.salt,
      login: legacy.login,
    });
    const before = await p.evaluate(() => JSON.stringify(row));
    await click("cloud");
    await p.fill("[name=secret]", legacy.password);
    await p.check("[name=trust]");
    await submit();
    await p.waitForSelector(".money-donut");
    await click("lock");
    await click("cloud");
    await p.waitForSelector(".money-donut");
    assert.equal(await p.evaluate(() => JSON.stringify(row)), before);
    await p.setViewportSize({ width: 390, height: 844 });
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.deepEqual(errors, []);
    console.log(
      "Verified owner, trusted browser, mask, charts, encrypted edits, remote refresh and forget passed",
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
