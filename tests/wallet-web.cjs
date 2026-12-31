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
      {
        ...row,
        id: "share",
        kind: "Equity",
        quantity: "3",
        label: "Synthetic holding",
        costBasis: "18",
      },
      {
        ...row,
        id: "quote",
        kind: "Snapshot",
        account: "share",
        amount: "21",
        unitPrice: "7",
        label: "Synthetic valuation",
      },
      {
        ...row,
        id: "pension",
        kind: "EPF",
        label: "Test retirement",
        contribution: "42",
        access: "Restricted",
      },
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
                if (window.readError) return { error: { message: "Offline" } };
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
      go = async (k) => {
        const target = p.locator('aside [data-key="' + k + '"]');
        if (!(await target.isVisible())) await p.click(".finance-more>summary");
        await target.click();
      },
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
    await p.locator(".fund-strip").getByText("Test wallet", { exact: true }).first().waitFor();
    assert.equal(await p.evaluate(() => row.revision), 1);
    await p.goto(root + "index.html");
    const card = p.locator("article.financials");
    assert.equal(await card.locator("dd").first().innerText(), "••••");
    await p.click("#home-reveal");
    await p.waitForSelector("#home-reveal:enabled");
    assert.equal(await card.locator("dd").first().innerText(), "••••");
    await p.evaluate(() => (window.wrong = false));
    await p.click("#home-reveal");
    await card.getByText("AED 121.00", { exact: true }).waitFor();
    await p.click("#home-reveal");
    assert.equal(await card.locator("dd").first().innerText(), "••••");
    await p.goto(root + "financials.html");
    await p.evaluate(() => (window.wrong = false));
    await click("cloud");
    await p.waitForSelector("aside");
    assert.deepEqual(await p.locator(".finance-tabs button").allTextContents(), [
      "Accounts",
      "Investments",
      "Plans & suggestions",
    ]);
    await p.waitForSelector(".balance-plot");
    await click("prevPeriod");
    await click("today");
    await click("addAccount");
    await p.waitForSelector("dialog [data-key=Card]");
    await p.keyboard.press("Escape");
    await go("Assets");
    assert.equal(await p.locator("[data-fin=value][data-key=bank]").count(), 0);
    await p.waitForSelector(".money-donut");
    await p.waitForSelector(".money-rank button");
    const stocks = p.locator(".holding-group").filter({ hasText: "Synthetic holding" });
    assert((await stocks.innerText()).includes("16.67%"));
    assert.equal(await p.locator(".holding-group").count(), 2);
    const originalTheme = await p.evaluate(() => document.documentElement.dataset.theme);
    for (const [theme, color] of [
      ["light", "rgb(8, 118, 59)"],
      ["dark", "rgb(87, 223, 149)"],
    ]) {
      await p.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
      for (const element of [
        stocks.locator(".money-delta.up").first(),
        stocks.locator(".money-delta.up").last(),
        p.locator(".ftile.up strong"),
      ]) {
        assert.equal(await element.evaluate((el) => getComputedStyle(el).color), color);
      }
    }
    await p.evaluate((t) => {
      if (t) document.documentElement.dataset.theme = t;
      else delete document.documentElement.dataset.theme;
    }, originalTheme);
    await click("mask");
    assert.equal(await p.locator("main").getByText("Test wallet").count(), 0);
    await click("mask");
    const openItem = async (id) =>
      p
        .locator('table [data-fin=edit][data-key="' + id + '"]')
        .first()
        .click();
    const approve = async () => {
      await submit();
      await p.getByText("Approve change").click();
      await p.waitForSelector("dialog", { state: "hidden" });
    };
    assert.equal(await p.locator(".loss-drivers").count(), 0);
    await openItem("share");
    await p.fill("dialog [name=costBasis]", "24");
    await approve();
    assert.equal(await stocks.locator(".money-delta.down").count(), 2);
    assert.equal(await p.locator(".ftile.down").count(), 1);
    const losses = await p.locator(".loss-drivers").innerText();
    assert(
      losses.includes("Synthetic holding") &&
        losses.includes("-3.00") &&
        !losses.includes("Test retirement"),
    );
    await openItem("share");
    await p.fill("dialog [name=costBasis]", "18");
    await approve();
    assert.equal(await p.locator(".loss-drivers").count(), 0);
    await p.locator(".finance-tasks summary").first().click();
    assert((await p.locator(".finance-tasks").first().innerText()).includes("closing balance"));
    await p.click(".review-trigger");
    await p.locator("#review-list").getByText("Test retirement", { exact: true }).waitFor();
    await p.locator("#review-list [data-fin=addCost][data-key=pension]").click();
    assert(await p.isVisible("dialog [name=costBasis]"));
    await p.fill("dialog [name=costBasis]", "40");
    await p.fill("[name=contribution]", "50");
    await approve();
    assert.equal(
      await p.locator("[data-fin=value][data-key=pension]").first().innerText(),
      "Unknown",
    );
    await openItem("pension");
    await p.check("[name=useContribution]");
    await approve();
    assert.equal(
      await p.locator("[data-fin=value][data-key=pension]").first().innerText(),
      "AED 50.00",
    );
    assert(
      (
        await p.locator(".holding-group").filter({ hasText: "Test retirement" }).innerText()
      ).includes("25.00%"),
    );
    await openItem("pension");
    await p.fill("[name=balanceValue]", "78");
    await approve();
    await go("Snapshot");
    await openItem("quote");
    await p.fill("dialog [name=unitPrice]", "8");
    await approve();
    await openItem("quote");
    assert.equal(await p.inputValue("dialog [name=unitPrice]"), "8");
    assert.equal(Number(await p.inputValue("dialog [name=amount]")), 24);
    await p.locator("dialog summary").filter({ hasText: "More options" }).click();
    await p.fill("dialog [name=notes]", "Reviewed");
    await approve();
    await openItem("quote");
    assert.equal(await p.inputValue("dialog [name=unitPrice]"), "8");
    await p.keyboard.press("Escape");
    assert((await p.locator("#fbody").innerText()).includes("AED 78.00"));
    await go("Wallet");
    await p.click(".fund-strip [data-key=bank]");
    await p.click("dialog [data-fin=edit][data-key=bank]");
    await p.getByText("Delete account", { exact: true }).click();
    await p.getByText("Move to Trash", { exact: true }).click();
    await p.waitForSelector("dialog", { state: "hidden" });
    assert.equal(await p.locator(".fund-strip [data-key=bank]").count(), 0);
    await go("Trash");
    await p.click("[data-fin=recover][data-key=bank]");
    await p.waitForSelector("[data-fin=recover][data-key=bank]", { state: "detached" });
    await go("Wallet");
    await p.locator(".fund-strip").getByText("AED 100.00").waitFor();
    await p.click(".fund-strip [data-key=bank]");
    await p.click("dialog [data-fin=edit][data-key=bank]");
    await p.locator("dialog summary").filter({ hasText: "More options" }).click();
    assert.equal(
      await p.locator("dialog [name=access],dialog [name=lien],dialog [name=eligible]").count(),
      0,
    );
    await p.check("dialog [name=spendable]");
    await approve();
    await go("Snapshot");
    assert(
      (await p.locator(".ftile").filter({ hasText: "Gross liquidity" }).innerText()).includes(
        "100.00",
      ),
    );
    await go("Plan");
    await p.waitForSelector(".plan-ideas article");
    assert.equal(await p.locator(".goal-grid article").count(), 4);
    assert(
      (await p.locator(".ftile").filter({ hasText: "Eligible cash" }).innerText()).includes(
        "100.00",
      ),
    );
    assert.equal(await p.locator("[data-fin=flowInput]").count(), 5);
    for (const index of [0, 1, 2, 3, 4]) {
      await p.locator("[data-fin=flowInput]").nth(index).click();
      assert(await p.locator("dialog [name=amount]").isVisible());
      if (index < 4)
        assert.equal(
          await p.inputValue("dialog [name=flow]"),
          [0, 2].includes(index) ? "Expense" : "Income",
        );
      await p.keyboard.press("Escape");
    }
    for (const k of ["Assets", "Plan", "Wallet", "Summary"]) {
      await go(k);
      assert.equal(await p.getByText("Check inputs").count(), 0);
    }
    await go("Wallet");
    await click("quick");
    await p.selectOption("[name=flow]", "Transfer");
    await p.selectOption("[name=to]", "share");
    assert.equal(await p.inputValue("[name=flow]"), "Investment purchase");
    assert.equal(await p.inputValue("[name=investment]"), "share");
    assert(await p.isVisible("[name=quantity]"));
    await p.selectOption("[name=flow]", "Transfer");
    await p.fill("[name=category]", "Invest · Test retirement · AED");
    assert.equal(await p.inputValue("[name=to]"), "pension");
    await p.fill("[name=label]", "Retirement transfer");
    await p.fill("[name=amount]", "10");
    await submit();
    const preview = await p.locator("dialog").innerText();
    for (const value of ["90.00", "88.00", "202.00"]) assert(preview.includes(value));
    await p.keyboard.press("Escape");
    await p.click(".fund-strip [data-key=bank]");
    await p.click("dialog [data-fin=accountEntry]");
    assert.equal(await p.inputValue("dialog [name=account]"), "bank");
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
    assert.equal(await p.locator('[data-fin="quick"][data-key="Entry"]').count(), 1);
    const balances = p.locator(".fund-strip");
    await balances.getByText("AED 95.50").waitFor();
    await p
      .locator("tr")
      .filter({ hasText: "Fixture test purchase" })
      .locator("[data-fin=edit]")
      .click();
    await p.check("[name=applyFuture]");
    await p.fill("dialog [name=amount]", "6.50");
    await submit();
    assert((await p.locator("dialog").innerText()).includes("AED 93.50"));
    await p.getByText("Approve change").click();
    await balances.getByText("AED 93.50").waitFor();
    const totals = await p.locator(".worth-strip").innerText();
    assert(
      totals.includes("AED 93.50") &&
        totals.includes("AED 102.00") &&
        totals.includes("AED 195.50"),
    );
    await go("Assets");
    assert.equal(await p.locator(".worth-strip").innerText(), totals);
    await go("Plan");
    assert.equal(await p.locator(".worth-strip").innerText(), totals);
    await p.waitForSelector(".plan-ideas article");
    assert.equal(await p.locator(".goal-grid article").count(), 4);
    assert(
      (await p.locator(".ftile").filter({ hasText: "Eligible cash" }).innerText()).includes(
        "93.50",
      ),
    );
    await go("Wallet");
    await p.locator(".fund-strip").getByText("AED 93.50").waitFor();
    await go("Wallet");
    await click("quick");
    await p.selectOption("[name=flow]", "Expense");
    await p.fill("[name=label]", "Fixture test purchase");
    await p.fill("[name=amount]", "6.50");
    await submit();
    await p.waitForSelector("[name=distinct]");
    await submit();
    assert(await p.locator("[name=distinct]").isVisible());
    await p.keyboard.press("Escape");
    await balances.getByText("AED 93.50").waitFor();
    await p.click(".fund-strip [data-key=bank]");
    await p.click("dialog [data-fin=edit][data-key=bank]");
    await p.fill("[name=balanceValue]", "93.50");
    await approve();
    await go("Plan");
    await p.click("[data-fin=setGoal][data-key=Property]");
    await p.fill("dialog [name=target]", "200");
    await approve();
    await p.locator(".goal-grid").getByText("Automatic estimate", { exact: true }).waitFor();
    assert((await p.locator(".goal-grid").innerText()).includes("58.8%"));
    await p.click("[data-fin=fundGoal]");
    await p.selectOption("dialog [name=account]", "bank");
    await p.fill("dialog [name=amount]", "20");
    await approve();
    await p.locator(".goal-grid").getByText("10.0%", { exact: true }).waitFor();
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
    await p.locator(".fund-strip").getByText("Test wallet", { exact: true }).first().waitFor();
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
      if (Number(doc.rows.find((r) => r.kind === "Recurring").amount) !== 6.5)
        throw Error("Schedule failed");
      const entry = doc.rows.find((r) => r.kind === "Entry");
      entry.label = "Remote update";
      doc.rows.push(
        {
          ...doc.rows.find((r) => r.id === "bank"),
          id: "second",
          label: "Second bank",
          history: [],
        },
        {
          ...entry,
          id: "other-opening",
          kind: "Snapshot",
          account: "second",
          label: "Other opening",
          date: "2024-01-01",
          amount: "10",
          status: "Reported",
          history: [],
        },
        {
          ...entry,
          id: "between",
          label: "Between accounts",
          flow: "Transfer",
          amount: "1",
          to: "second",
          recurring: null,
          history: [],
        },
      );
      row.revision++;
      row.envelope.box = await FinanceVault.seal(k.key, doc, k.tag + ":" + row.revision);
    }, recovery);
    const remoteCopy = await p.evaluate(() => JSON.stringify(row));
    await click("syncNow");
    await p.getByText("Remote update", { exact: false }).first().waitFor();
    assert.equal(await p.locator("#fbody tr").filter({ hasText: "Between accounts" }).count(), 1);
    for (const id of ["bank", "second"]) {
      await p.click(".fund-strip [data-key=" + id + "]");
      assert.equal(await p.locator("dialog tr").filter({ hasText: "Between accounts" }).count(), 1);
      assert.equal(
        await p.locator("dialog tr").filter({ hasText: "Remote update" }).count(),
        id === "bank" ? 1 : 0,
      );
      await p.click("dialog [data-fin=accountEntry]");
      assert.equal(await p.inputValue("dialog [name=account]"), id);
      await p.keyboard.press("Escape");
    }
    await click("syncNow");
    await p.waitForFunction(() =>
      document.querySelector("output").textContent.includes("Already up to date"),
    );
    assert.equal(await p.evaluate(() => JSON.stringify(row)), remoteCopy);
    await p.evaluate(() => (window.readError = true));
    await click("syncNow");
    await p.waitForFunction(() =>
      document.querySelector("output").textContent.includes("Sync failed"),
    );
    assert.equal(await p.evaluate(() => JSON.stringify(row)), remoteCopy);
    assert((await p.locator("#fbody").innerText()).includes("Remote update"));
    await p.evaluate(() => {
      window.readError = false;
      window.dispatchEvent(new Event("online"));
    });
    await p.waitForFunction(() =>
      document.querySelector("#wallet-sync").textContent.includes("Synced"),
    );
    const entryCopy = () =>
      p.evaluate(async (recovery) => {
        const { doc } = await PrivateSync.unlock(
          { id: row.owner, hash: row.email_digest },
          { current: row.envelope, version: row.revision },
          null,
          recovery,
        );
        return JSON.stringify(doc.rows.filter((r) => r.kind === "Entry"));
      }, recovery);
    const beforeEntries = await entryCopy();
    for (const [id, other] of [
      ["bank", "second"],
      ["second", "bank"],
    ]) {
      const otherBalance = await p
        .locator(".fund-strip [data-key=" + other + "] strong")
        .innerText();
      await p.click(".fund-strip [data-key=" + id + "]");
      await p.click("dialog [data-fin=edit][data-key=" + id + "]");
      await p.getByText("Delete account", { exact: true }).click();
      await p.getByText("Move to Trash", { exact: true }).click();
      await p.waitForSelector("dialog", { state: "hidden" });
      assert.equal(await entryCopy(), beforeEntries);
      assert.equal(await p.locator(".fund-strip [data-key=" + id + "]").count(), 0);
      assert.equal(
        await p.locator(".fund-strip [data-key=" + other + "] strong").innerText(),
        otherBalance,
      );
      const transfer = p.locator("#fbody tr").filter({ hasText: "Between accounts" });
      assert.equal(await transfer.count(), 1);
      assert((await transfer.innerText()).includes("(deleted)"));
      await click("quick");
      assert.equal(await p.locator("dialog [name=account] option[value=" + id + "]").count(), 0);
      await p.keyboard.press("Escape");
      await go("Trash");
      await p.click("[data-fin=recover][data-key=" + id + "]");
      await p.waitForSelector("[data-fin=recover][data-key=" + id + "]", { state: "detached" });
      await go("Wallet");
      await p.waitForSelector(".fund-strip [data-key=" + id + "]");
      assert.equal(await entryCopy(), beforeEntries);
    }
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
    await p.waitForSelector(".balance-plot");
    await click("lock");
    await click("cloud");
    await p.waitForSelector(".balance-plot");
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
