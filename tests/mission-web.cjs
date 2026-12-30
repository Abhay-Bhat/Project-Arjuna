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
    await p.clock.setFixedTime(new Date("2028-01-12T06:00:00Z"));
    await p.goto(url + "upsc.html#planner");
    await p.waitForFunction(() => state.mission?.data);
    await p.locator('[data-ms="activity"]:visible').first().click();
    await p.fill("[name=minutes]", "13");
    await p.locator("dialog .primary").click();
    await p.locator("dialog").waitFor({ state: "hidden" });
    await p.goto(url + "upsc.html");
    await p.locator("h1").waitFor();
    assert.equal(await p.locator(".mstabs a svg.study-icon").count(), 15);
    for (const width of [320, 768, 1440]) {
      await p.setViewportSize({ width, height: 850 });
      for (const href of await p
        .locator(".mstabs a")
        .evaluateAll((els) => els.map((el) => el.hash))) {
        if (width <= 1350) await p.selectOption(".msselect select", href.slice(1));
        else await p.goto(url + "upsc.html" + href);
        await p.locator(".mstabs [aria-current]").waitFor({ state: "attached" });
        await p.waitForFunction(
          (h) => document.querySelector(".mstabs [aria-current]")?.hash === h,
          href,
        );
        assert.doesNotMatch(
          await p.locator("main").innerText(),
          /Technical|Workplace|CKA readiness|SkillForge|Certification Center|DevOps/i,
          href,
        );
        assert(await p.evaluate(() => state.rows.length === 0 && !state.center && !state.learning));
        assert(
          await p.evaluate(() => document.body.scrollWidth <= innerWidth),
          href + " overflow " + width,
        );
      }
    }
    const click = (s) => p.locator(s).first().click();
    await click('[data-ms="event"][data-val="pre"]');
    await p.fill("[name=estimate]", "2028-05-21");
    await p.fill("[name=reason]", "Review");
    await click("dialog .primary");
    await p.getByText("Apply changes").waitFor();
    await click("dialog .primary");
    await p.locator("dialog").waitFor({ state: "hidden" });
    await p.goto(url + "upsc.html#planner");
    await p.locator("[name=day]").fill("2027-01-04");
    await p.locator("[name=day]").dispatchEvent("change");
    await click('[data-ms="topic"]:visible');
    await p.fill("[name=evidence]", "Notewise p.1");
    await p.selectOption("[name=status]", "Completed");
    await click("dialog .primary");
    await p.locator("dialog").waitFor({ state: "hidden" });
    await p.reload();
    await p.waitForFunction(
      () =>
        state.mission?.data?.plan?.config?.events.pre.estimate === "2028-05-21" &&
        Object.values(state.mission.data).some((x) => x.status === "Completed"),
    );
    await p.goto(url + "upsc.html#exam-cycle");
    await click('[data-ms="event"][data-val="pre"]');
    await p.fill("[name=official]", "2028-05-14");
    await p.fill("[name=source]", "https://upsc.gov.in/test-fixture");
    await p.selectOption("[name=verified]", "Yes");
    await p.fill("[name=reason]", "Simulated date change");
    await click("dialog .primary");
    assert.equal(await p.evaluate(() => state.mission.data.plan.config.events.pre.official), null);
    await click("dialog .primary");
    await p.locator("dialog").waitFor({ state: "hidden" });
    await p.reload();
    await p.waitForFunction(
      () => state.mission?.data?.plan?.config.events.pre.official === "2028-05-14",
    );
    assert(
      await p.evaluate(() => {
        const r = Object.values(state.mission.data).find((r) => r.kind === "activity");
        const days = MissionUI.schedule();
        return (
          r.minutes === 13 &&
          days
            .find((d) => d.date === r.planned)
            .tasks.some((t) => t.id === r.id && t.title === r.snapshot.title) &&
          days.find((d) => d.date === "2028-01-23").phase.i === 5
        );
      }),
    );
    await p.goto(url + "index.html");
    await p.locator(".mission").waitFor();
    await p.waitForFunction(() => state.mission?.data?.plan);
    const tech = await context.newPage();
    await tech.goto(url + "technical.html#sessions");
    await tech.waitForFunction(() => state.learning instanceof Map);
    assert.doesNotMatch(await tech.locator("main").innerText(), /UPSC|Sociology|Prelims|Mains/);
    await tech.click("#capacitySettings");
    await tech.fill("[name=hours]", "4");
    await tech.click("#capacityForm .primary");
    await p.waitForFunction(() => state.mission.data["technical-capacity"]?.hours === 4);
    await tech.click("#capacitySettings");
    await tech.click("#officeLog");
    await tech.fill("#capacityForm [name=title]", "Workplace fixture");
    await tech.fill("#capacityForm [name=date]", "2028-01-12");
    await tech.click("#capacityForm .primary");
    await p.waitForFunction(() =>
      Object.values(state.mission.data).some((r) => r.track === "Workplace"),
    );
    await p.getByText("0.5 h / 2 h").waitFor();
    await p.getByText("Shared capacity").waitFor();
    await p.getByText("Plan conflicts").waitFor();
    await tech.goto(url + "upsc.html#analytics");
    await tech.waitForFunction(() => state.mission?.data?.plan);
    assert.doesNotMatch(await tech.locator("main").innerText(), /Workplace|Technical/);
    await tech.goto(url + "upsc.html#planner");
    await tech.getByText("Change on-call week").click();
    await tech.selectOption("[name=mode]", "Busy");
    await tech.fill("[name=reason]", "Busy week");
    await tech.click("dialog .primary");
    assert.doesNotMatch(await tech.locator("dialog").innerText(), /Technical|Workplace/);
    await tech.click("dialog .primary");
    await p.waitForFunction(
      () => state.mission.data.plan.config.weeks["2028-01-10"]?.mode === "Busy",
    );
    await p.getByText("0 h / 2 h advised").waitFor();
    await tech.close();
    for (const width of [320, 390, 768, 1024, 1440, 1894]) {
      await p.setViewportSize({ width, height: 900 });
      const bounds = [];
      for (const path of ["index", "technical", "upsc", "financials"]) {
        await p.goto(url + path + ".html");
        await p.locator("h1").waitFor();
        bounds.push(
          await p.evaluate(() =>
            ["header nav", "main", "main h1"].map((s) => {
              const box = document.querySelector(s).getBoundingClientRect();
              return [Math.round(box.x), Math.round(box.y)];
            }),
          ),
        );
        if (path === "index" && width > 940) {
          const line = await p
            .locator(".card dl")
            .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().top));
          assert(Math.max(...line) - Math.min(...line) < 1, "Card metric baselines at " + width);
        }
      }
      for (const b of bounds) assert.deepEqual(b, bounds[0], "Shared alignment at " + width);
    }
    assert.deepEqual(errors, []);
    console.log("Mission views, schedule approval, evidence and persistence passed");
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
