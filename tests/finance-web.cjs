const { chromium } = require("playwright");
const fs = require("node:fs");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.BROWSER_CHANNEL ? { channel: process.env.BROWSER_CHANNEL } : {}),
  });
  try {
    const context = await browser.newContext();
    const url = "http://localhost/Project-Arjuna/";
    const errors = [];
    context.on("page", (p) => {
      p.on("pageerror", (e) => {
        console.error(e);
        errors.push(e.message);
      });
      p.setDefaultTimeout(8000);
    });
    await context.route(url + "**", (route) => {
      const path = new URL(route.request().url()).pathname.slice(16);
      if (path === "config.js")
        return route.fulfill({
          contentType: "text/javascript",
          body: "const cloudConfig={url:'',publishableKey:''}",
        });
      return fs.existsSync(path) ? route.fulfill({ path }) : route.abort();
    });
    const p = await context.newPage();
    const secrets = {
      name: "test-profile",
      password: crypto.randomUUID(),
      phrase: crypto.randomUUID(),
    };
    const button = (a) =>
      p
        .locator('[data-fin="' + a + '"]')
        .first()
        .click();
    const fill = async (fields) => {
      for (const [k, v] of Object.entries(fields)) await p.fill('dialog [name="' + k + '"]', v);
    };
    const submit = () => p.click("dialog .primary");
    const close = () => p.locator("dialog").waitFor({ state: "hidden" });
    const section = async (k) => {
      const nav = p.locator('aside button[data-key="' + k + '"]');
      if (!(await p.locator(".finance-more").evaluate((el) => el.open)))
        await p.click(".finance-more>summary");
      await nav.evaluate((el) => {
        if (el.parentElement.tagName === "DETAILS") el.parentElement.open = true;
      });
      await nav.click();
    };
    const validate = async () => {
      await p.waitForFunction(() => state.mode === "This device only");
      await p.evaluate(async () => {
        for (const name of ["arjuna-skillforge-2027", "arjuna-mission"]) {
          const db = await localDatabase(name);
          await localSave({ id: "fixture", version: 0, title: "existing" }, db);
          await localSave({ id: "fixture", version: 1, title: "current" }, db);
          db.close();
        }
      });
    };
    await p.goto(url + "index.html");
    await validate();
    await p.goto(url + "financials.html");
    const before = await p.evaluate(async () =>
      JSON.stringify((await FinanceVault.capture()).stores),
    );
    await button("create");
    await fill(secrets);
    const download = p.waitForEvent("download");
    await submit();
    const path = await (await download).path();
    assert(!fs.readFileSync(path, "utf8").includes("fixture"));
    await p.setInputFiles("dialog input[type=file]", path);
    await submit();
    await close();
    await p.getByText("Partial net worth").waitFor();
    assert.equal(
      await p.evaluate(async () => JSON.stringify((await FinanceVault.capture()).stores)),
      before,
    );
    await button("mask");
    const quick = (k) => p.click('[data-fin="quick"][data-key="' + k + '"]');
    await quick("Account");
    assert.equal(await p.locator("dialog [name]").count(), 2);
    await fill({ label: "Sample safe account" });
    await submit();
    await close();
    await section("Entry");
    const csv =
      "label,account,date,currency,flow,amount,fee,external\nSample expense,Sample safe account,2030-01-01,AED,Expense,2.50,0,fixture-1";
    const upload = async () => {
      await button("import");
      await p.setInputFiles("dialog input[type=file]", {
        name: "test.csv",
        mimeType: "text/csv",
        buffer: Buffer.from(csv),
      });
      await submit();
      await p.getByText("Map columns").waitFor();
      await submit();
    };
    await upload();
    await p.getByText("Review import").waitFor();
    await submit();
    await close();
    await p.locator("main").getByText("Planned", { exact: true }).waitFor();
    await upload();
    await p.getByText(/No new records/).waitFor();
    await p.click("#close");
    await button("batch");
    await button("rollback");
    await submit();
    await close();
    assert.equal(await p.locator("main [data-row]").count(), 0);
    assert.deepEqual(
      await p.evaluate(async () => {
        const file = new File(
          [
            FinanceFiles.workbook([
              ["A", "B"],
              ["=1", "a&b"],
            ]),
          ],
          "fixture.xlsx",
        );
        return FinanceFiles.sheet(file);
      }),
      [
        ["A", "B"],
        ["'=1", "a&b"],
      ],
    );
    await section("Guide");
    const topics = await p.evaluate(() => Object.keys(FinanceSchema.fields));
    for (const name of topics) {
      const row = p.locator('.fguide div:has(button[data-key="' + name + '"]) .fnote');
      assert((await row.textContent()).length > 30, name);
    }
    await p.locator(".fguide button[data-key=Budget]").click();
    await p.locator("#fbody [data-fin=quick][data-key=Budget]").waitFor();
    for (const name of await p.evaluate(() => Object.keys(FinanceSchema.fields))) {
      await section(name);
      assert.equal(
        await p.locator("#fbody .fpanel").first().getByText("Check inputs").count(),
        0,
        name,
      );
    }
    await section("Summary");
    await quick("Snapshot");
    await fill({ amount: "0" });
    await submit();
    await close();
    await p.getByText("Known net worth", { exact: true }).waitFor();
    await quick("Entry");
    await p.selectOption("dialog [name=flow]", "Income");
    await fill({ label: "Test credit", amount: "123" });
    await submit();
    await p.getByText("Approve change").click();
    await close();
    assert.match(await p.locator("#fbody > .ftiles").innerText(), /123\.00/);
    await quick("Budget");
    await p.selectOption("dialog [name=flow]", "Expense");
    await fill({ label: "Test budget", amount: "15" });
    await submit();
    await close();
    await p.locator(".fmore summary").click();
    await p.getByText("Planned monthly outflow").waitFor();
    await section("Account");
    await button("delete");
    await p.getByText("Move to Trash", { exact: true }).waitFor();
    assert.match(await p.locator("dialog").innerText(), /Transactions retained: 1/);
    await p.click("#close");
    await section("Entry");
    await button("delete");
    await p.click("#close");
    assert.equal(await p.locator("main [data-row]").count(), 1);
    await button("delete");
    await submit();
    await close();
    await section("Summary");
    assert.doesNotMatch(await p.locator("#fbody > .ftiles").innerText(), /123\.00/);
    await section("Trash");
    await p.locator("tr").filter({ hasText: "Test credit" }).locator("[data-fin=recover]").click();
    await p.getByText("Test credit", { exact: true }).waitFor({ state: "hidden" });
    await section("Summary");
    assert.match(await p.locator("#fbody > .ftiles").innerText(), /123\.00/);
    await section("Budget");
    await p.check("main [data-row]");
    await button("bulk");
    await submit();
    await close();
    await section("Trash");
    const budgetRow = p.locator("tr").filter({ hasText: "Test budget" });
    await budgetRow.locator("[data-fin=purge]").click();
    await fill({ confirmation: "no" });
    await submit();
    await p
      .locator("#error")
      .getByText(/capital letters/)
      .waitFor();
    await fill({ confirmation: "DELETE" });
    await submit();
    await close();
    assert.equal(await budgetRow.count(), 0);
    await section("Settings");
    const backup = p.waitForEvent("download");
    await button("backup");
    const copy = await (await backup).path();
    assert(!fs.readFileSync(copy, "utf8").includes("Sample safe account"));
    await button("restore");
    await fill({ password: secrets.password, phrase: secrets.phrase });
    await p.setInputFiles("dialog input[type=file]", copy);
    await submit();
    await p.getByText("Review recovery").waitFor();
    await submit();
    await close();
    await button("lock");
    assert(!(await p.locator("main").innerText()).includes("Sample safe account"));
    await button("login");
    await fill(secrets);
    await submit();
    await close();
    await p.getByText("Known net worth").waitFor();
    await section("Account");
    assert(!(await p.locator("main").innerText()).includes("Sample safe account"));
    await button("mask");
    await p.getByText("Sample safe account", { exact: true }).waitFor();
    assert.deepEqual(errors, []);
    console.log(
      "Isolated encrypted setup, existing study history, imports, rollback, XLSX, modules, lock and recovery passed",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
