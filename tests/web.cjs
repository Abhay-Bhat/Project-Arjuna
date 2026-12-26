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
    const p = await context.newPage(),
      q = await context.newPage();
    for (const page of [p, q]) {
      await page.goto(url + "technical.html");
      await page.getByText("This device only").waitFor();
      assert.equal(await page.locator(".milestone").count(), 12);
      await page.locator(".milestone").first().click();
    }
    assert.match(await p.locator("[name=criteria]").inputValue(), /three Bash scripts/);
    await p.locator("select[name=status]").selectOption("Completed");
    await p.locator("#editor .primary").click();
    await p.locator(".annual strong").getByText("8%").waitFor();
    await q.locator("input[name=title]").fill("Second draft");
    await q.locator("#editor .primary").click();
    await q
      .locator("#error")
      .getByText(/newer revision/)
      .waitFor();
    assert.equal(await q.locator("input[name=title]").inputValue(), "Second draft");
    await q.locator("#close").click();
    await p.locator(".milestone").first().click();
    await p.locator("textarea[name=evidence]").fill("<b>personal lab</b>");
    await p.locator("#editor .primary").click();
    await p.locator("dialog").waitFor({ state: "hidden" });
    await p.locator(".milestone").first().click();
    await p.locator("#history").click();
    await p.locator("#previous").getByText(/v1/).waitFor();
    await p.locator("#close").click();
    await p.locator("#shareWork").click();
    await p.locator("#publicWork input[type=checkbox]").first().check();
    await p.locator("#publicWork textarea").first().fill("Diagnosed service failures");
    const pendingDownload=p.waitForEvent("download");
    await p.locator("#downloadSelection").click();
    const selection = JSON.parse(fs.readFileSync(await (await pendingDownload).path(),"utf8"));
    assert.deepEqual(selection.items,[{category:"Milestone",title:"Linux",summary:"Diagnosed service failures"}]);
    await p.locator("#close").click();
    await p.locator("#theme").click();
    const theme = await p.locator("html").getAttribute("data-theme");
    await p.reload();
    await p.locator(".annual strong").getByText("8%").waitFor();
    assert.equal(await p.locator("html").getAttribute("data-theme"), theme);
    await p.locator("#search").fill("OpenShift");
    assert.equal(await p.locator(".milestone").count(), 1);
    await p.locator("#search").fill("");
    await p.locator("[data-period=Quarter]").click();
    assert.equal(await p.locator(".milestone").count(), 3);
    await p.locator("[data-month='1']").click();
    assert.equal(await p.locator(".milestone").count(), 1);
    await p.locator("[data-period=Week]").click();
    await p.locator("#week").fill("2027-02-28");
    assert.equal(await p.locator(".milestone").count(), 1);
    await p.locator("[data-period=Year]").click();
    await p.locator("#layout").selectOption("Board");
    assert.equal(await p.locator(".board section").count(), 5);
    assert.equal(await p.locator(".lane:visible").count(), 2);
    assert.equal(await p.locator(".board .badge").count(), 0);
    assert(!(await p.locator(".board").innerText()).includes("three Bash scripts"));
    await p.locator("#toggleCharts").click();
    assert(await p.locator("#charts").isHidden());
    await p.locator("#toggleCharts").click();
    await p.locator("#add").click();
    await p.locator("[name=title]").fill("Extra lab");
    await p.locator("[name=technology]").fill("Git");
    await p.locator("#editor .primary").click();
    await p.locator("dialog").waitFor({ state: "hidden" });
    assert.equal(await p.locator(".milestone").count(), 13);
    await p.locator("#backup").click();
    for (const ext of ["csv", "json"]) {
      const event = p.waitForEvent("download");
      await p.locator("#" + ext).click();
      const file = await (await event).path();
      assert(fs.readFileSync(file, "utf8").includes("Extra lab"));
      if (ext === "json") {
        const data = JSON.parse(fs.readFileSync(file, "utf8"));
        data.rows.push({ ...data.rows.at(-1), id: crypto.randomUUID(), title: "Import test" });
        await p.locator("#file").setInputFiles({
          name: "test.json",
          mimeType: "application/json",
          buffer: Buffer.from(JSON.stringify(data)),
        });
        await p.locator("#preview button").click();
        await p.locator("dialog").waitFor({ state: "hidden" });
        assert.equal(await p.locator(".milestone").count(), 14);
      }
    }
    await p.locator('a[href="#curriculum"]').first().click();
    await p.locator("#domain1 > summary").click();
    await p.locator("#LNX-01 > summary").click();
    await p.locator("#LNX-01 [data-topic]").first().click();
    await p.locator("#learningForm [name=status]").selectOption("Completed");
    await p.locator("#learningForm button").click();
    await p.locator("dialog").waitFor({ state: "hidden" });
    await p.locator('a[href="#skills"]').first().click();
    await p.locator(".skillrow").first().click();
    await p.locator("[name=level]").selectOption("2");
    await p.locator("#skillform button").click();
    await p.getByText(/Record both a validated/).waitFor();
    await p.locator("[name=evidence]").fill("Guided lab review");
    await p.locator("#skillform button").click();
    await p.locator(".verified").first().waitFor();
    await p.locator('a[href="#sessions"]').first().click();
    await p.locator("#logSession").click();
    await p.locator("[name=title]").fill("Linux fundamentals");
    await p.locator("#learningForm button").click();
    await p.locator("dialog").waitFor({ state: "hidden" });
    await p.locator('a[href="#labs"]').first().click();
    await p.locator("[data-lab]").first().waitFor();
    assert.equal(await p.locator("[data-lab]").count(), 40);
    await p.locator('a[href="#coverage"]').click();
    await p.locator(".maprow").first().waitFor();
    assert.equal(await p.locator(".maprow").count(), 5);
    await p.locator('a[href="#roadmap"]').first().click();
    await p.locator(".hourBar").first().waitFor();
    await p.reload();
    await p.getByText(/0.5 h logged/).waitFor();
    assert.equal(await p.locator(".hourBar").count(), 12);
    assert.equal(await p.locator(".trackerRow b").first().innerText(), "1");
    assert(
      await p
        .locator(".pairbars b")
        .evaluateAll((labels) => labels.every((l) => l.offsetHeight <= 20)),
    );
    assert(
      await p
        .locator(".months img")
        .evaluateAll((imgs) => imgs.every((img) => img.naturalWidth > 0)),
    );
    await p.locator(".certlink").click();
    await p.locator("#catalog .certitem").first().waitFor();
    assert.equal(await p.locator("#catalog .certitem").count(), 22);
    console.log("Testing certification scenarios");
    await p.locator("#scenario").selectOption("plan-2");
    await p.getByText("302 h · 60 h extra").waitFor();
    for (const layout of ["Timeline", "Calendar", "List", "Pathway", "Cards"]) {
      await p.locator('[data-layout="' + layout + '"]').click();
      await p.locator("#catalog .certitem").first().waitFor();
    }
    await p.locator("#addCert").click();
    for (const [name, text] of Object.entries({
      title: "Internal <b>exam</b>",
      provider: "Lab",
      technology: "Linux",
    }))
      await p.locator('#certform [name="' + name + '"]').fill(text);
    await p.locator("#certform button").click();
    await p.getByText("Internal <b>exam</b>", { exact: true }).first().waitFor();
    assert.equal(await p.locator("#center h2 b").count(), 0);
    await p.locator("#edit").click();
    await p.locator("[name=activation]").selectOption("Planned");
    await p.locator("[name=extra]").fill("12");
    await p.locator("#certform button").click();
    assert(await p.locator("dialog").isVisible());
    p.once("dialog", (d) => d.accept());
    await p.locator("#certform button").click();
    await p.locator("dialog").waitFor({ state: "hidden" });
    await p.locator('[data-create="objective"]').click();
    await p.locator("[name=title]").fill("Networking");
    await p.locator("#certform button").click();
    await p.locator('[data-create="activity"]').click();
    await p.locator("[name=title]").fill("One shared lab");
    await p.locator("[name=links]").first().check();
    await p.locator("[name=links]").last().check();
    await p.locator("[name=outcome]").selectOption("Completed");
    await p.locator("[name=date]").fill("2027-08-15");
    await p.locator("[name=hours]").fill("3");
    await p.locator("#certform button").click();
    await p.getByText(/3.0 h linked/).waitFor();
    await p.reload();
    await p.getByText(/3.0 h logged/).waitFor();
    console.log("Shared evidence persisted");
    for (const width of [320, 768, 1440]) {
      await p.setViewportSize({ width, height: 860 });
      assert(
        await p.evaluate(() => document.body.scrollWidth <= innerWidth),
        "center overflow " + width,
      );
    }
    await p.locator('[data-cert="cka"]').click();
    await p.getByText(/3.0 h linked/).waitFor();
    await p.locator('[data-create="attempt"]').click();
    await p.locator("[name=result]").selectOption("Failed");
    await p.locator("#certform button").click();
    await p.locator("#center .ctag").getByText("Failed").waitFor();
    await p.locator("#edit").click();
    await p.locator("[name=activation]").selectOption("Deferred");
    await p.locator("[name=year]").fill("2028");
    await p.locator("#certform button").click();
    await p.locator("#center .ctag").getByText("Deferred").waitFor();
    await p.goto(url + "index.html");
    await p.getByText("1 / 14").waitFor();
    for (const width of [320, 390, 768, 1024, 1440, 1894]) {
      await p.setViewportSize({ width, height: 860 });
      for (const path of ["technical", "upsc", "financials", "index"]) {
        await p.goto(url + path + ".html");
        await p.locator("h1").waitFor();
        assert(
          await p.evaluate(() => document.body.scrollWidth <= innerWidth),
          path + " overflow " + width,
        );
      }
    }
    assert.deepEqual(errors, []);
    console.log(
      "Roadmap, conflict, revision, backup, cross-page metrics, theme and 24 layout checks passed",
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
