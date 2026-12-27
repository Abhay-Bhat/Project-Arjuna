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
  return {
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
  const { email, recovery, hash, envelope } = await fixture();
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
    const pass = crypto.randomUUID();
    await p.setInputFiles('dialog [name="rescue"]', {
      name: "test.key",
      mimeType: "text/plain",
      buffer: Buffer.from(recovery),
    });
    await p.fill("[name=secret]", pass);
    await p.fill("[name=again]", pass);
    await submit();
    await p.waitForSelector("aside");
    await p.locator("#fbody").getByText("Test wallet", {exact:true}).first().waitFor();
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
    await click("cloud");
    await p.fill("[name=secret]", pass);
    await submit();
    await p.waitForSelector("aside");
    await p.locator("#fbody").getByText("Test wallet", {exact:true}).first().waitFor();
    await go("Wallet");
    await p.getByText("Fixture test purchase", { exact: false }).first().waitFor();
    assert.deepEqual(errors, []);
    console.log(
      "Account rejection, recovery, encrypted edits, wallet, recurring payments and re-open passed",
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
