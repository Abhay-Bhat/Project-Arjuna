const { chromium } = require("playwright");
const fs = require("node:fs");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");

// Network-free client fixture. The real SDK integrity pin remains unchanged in production.
const sdk = `
window.studyReads = [];
window.studySubscriptions = [];
window.supabase = {createClient(url,key,opts){
 const session={user:{id:"test-owner",email:"test@example.invalid"}};
 let event;
 const client={
 auth:{
 onAuthStateChange(fn){event=fn;fn("INITIAL_SESSION",localStorage.getItem(opts.auth.storageKey)?session:null)},
 async signInWithPassword(){localStorage.setItem(opts.auth.storageKey,"fixture");event("SIGNED_IN",session);return {data:{session}}},
 async signOut(){localStorage.removeItem(opts.auth.storageKey);event("SIGNED_OUT",null);return {}}
 },
 from(name){return {select(){return this},eq(field,value){
 if(field!=="owner"||value!==session.user.id)throw Error("Missing owner filter");
 studyReads.push(name);return this},order(){return this},range(){return {data:[]}}}},
 channel(){return {on(type,options){studySubscriptions.push(options.filter);return this},subscribe(cb){cb("SUBSCRIBED")}}},
 removeChannel(){}
 };
 return client
}};
`;
(async () => {
  const b = await chromium.launch({
    headless: true,
    ...(process.env.BROWSER_CHANNEL ? { channel: process.env.BROWSER_CHANNEL } : {}),
  });
  try {
    const p = await b.newPage();
    const root = "http://localhost/Project-Arjuna/";
    const integrity = "sha384-" + crypto.createHash("sha384").update(sdk).digest("base64");
    let loads = 0;
    await p.route("**/*", (r) => {
      const url = r.request().url();
      if (url.startsWith("https://cdn.jsdelivr.net/npm/@supabase/")) {
        loads++;
        return r.fulfill({
          body: sdk,
          contentType: "application/javascript",
          headers: { "Access-Control-Allow-Origin": "*" },
        });
      }
      if (!url.startsWith(root)) return r.abort();
      const path = new URL(url).pathname.slice(16);
      const js = (body) => r.fulfill({ body, contentType: "application/javascript" });
      if (path === "config.js")
        return js('const cloudConfig={url:"https://example.invalid",publishableKey:"test"}');
      if (path === "store.js")
        return js(fs.readFileSync(path, "utf8").replace(/sha384-[\w+/=]+/, integrity));
      return fs.existsSync(path) ? r.fulfill({ path }) : r.abort();
    });
    p.setDefaultTimeout(10000);
    await p.goto(root + "index.html");
    await p.waitForFunction(() => state.mode === "This device only");
    assert.equal(loads, 0);
    await p.click("#account");
    await p.fill("#auth [name=email]", "test@example.invalid");
    await p.fill("#auth [name=password]", crypto.randomUUID());
    await p.click("#auth button");
    await p.waitForFunction(() => state.mode === "Live");
    assert.deepEqual(await p.evaluate(() => [...new Set(studyReads)].sort()), [
      "forge_cert_records",
      "forge_learning",
      "forge_milestones",
      "mission_records",
    ]);
    assert.deepEqual(
      await p.evaluate(() => studySubscriptions),
      Array(4).fill("owner=eq.test-owner"),
    );
    const count = loads;
    await p.goto(root + "financials.html");
    await p.waitForFunction(() => state.mode === "Local vault");
    assert.equal(loads, count);
    assert(await p.evaluate(() => !configured && !window.supabase));
    await p.goto(root + "technical.html");
    await p.waitForFunction(() => state.mode === "Live");
    await p.click("#account");
    await Promise.all([p.waitForEvent("load"), p.click("#logout")]);
    await p.waitForFunction(() => state.mode === "This device only");
    await p.goto(root + "financials.html");
    await p.click('[data-fin="signin"]');
    await p.fill("#auth [name=email]", "test@example.invalid");
    await p.fill("#auth [name=password]", crypto.randomUUID());
    await p.click("#auth button");
    await p.waitForURL(root + "financials.html");
    await p.waitForSelector('[data-fin="cloud"]');
    assert.equal(await p.locator('[data-fin="create"]').isVisible(), false);
    console.log(
      "Local mode, simulated cloud login, owner filters, subscriptions, Finance isolation and logout passed",
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
