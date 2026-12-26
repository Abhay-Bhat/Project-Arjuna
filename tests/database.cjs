const { PGlite } = require("@electric-sql/pglite");
const assert = require("node:assert/strict");
const fs = require("node:fs");

(async () => {
  const db = new PGlite();
  await db.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql as
      'select current_setting(''app.uid'')::uuid';
    grant usage on schema auth to authenticated;
    insert into auth.users values ('00000000-0000-0000-0000-000000000001'),('00000000-0000-0000-0000-000000000002');
    create publication supabase_realtime;
  `);
  await db.exec(fs.readFileSync("database.sql", "utf8"));
  await db.exec(fs.readFileSync("certifications.sql", "utf8"));
  await db.exec(fs.readFileSync("learning.sql", "utf8"));
  await db.exec(fs.readFileSync("portfolio.sql","utf8"));
  const login = (n) =>
    db.exec(`set role authenticated; set app.uid='00000000-0000-0000-0000-00000000000${n}'`);
  const insert = `insert into forge_milestones(id,title,technology,description,criteria,evidence,priority,status,date,minutes,version)
    values ('track-1','Linux','Linux','','','','P0','Not started','2027-01-31',0,1)`;
  await login(1);
  const share=(await db.query(`insert into recruiter_snapshots(document) values('{"schema":"engineering-1","items":[]}') returning handle`)).rows[0];
  await db.exec(`update recruiter_snapshots set document='{"schema":"engineering-1","items":[{"title":"Linux"}]}' where handle='${share.handle}'`);
  await db.exec(
    `insert into forge_learning(id,version,payload) values('linux',1,'{"kind":"topic","title":"Kernel","minutes":15,"status":"Completed"}')`,
  );
  await assert.rejects(db.exec("update forge_learning set version=1"));
  await db.exec(
    `insert into forge_cert_records(id,version,payload) values('cka',1,'{"kind":"cert","title":"CKA","priority":"Primary","activation":"Planned","year":2027,"extra":0}')`,
  );
  await assert.rejects(db.exec("update forge_cert_records set version=3"));
  await db.exec("update forge_cert_records set version=2");
  await assert.rejects(db.exec("update forge_cert_records set version=3,payload='{}'"));
  await db.exec(insert);
  await db.exec("reset role");
  await db.exec(fs.readFileSync("mission.sql","utf8"));
  await login(1);
  await db.exec(`insert into mission_records(id,version,payload) values('plan',1,'{"kind":"plan"}')`);
  await assert.rejects(db.exec("update mission_records set version=1"));
  await login(2);
  assert.equal((await db.query("select * from mission_records")).rows.length,0);
  await db.exec("reset role");
  await db.exec(fs.readFileSync("mission-down.sql","utf8"));
  assert.equal((await db.query("select * from mission_records_archive")).rows.length,1);
  await login(1);
  for(const table of ["forge_learning","forge_cert_records","forge_milestones"])
    assert.equal((await db.query("select * from "+table)).rows.length,1);
  await assert.rejects(db.exec(insert));
  await db.exec("update forge_milestones set status='Completed', version=2 where version=1");
  assert.equal(
    (
      await db.query(
        "update forge_milestones set title='stale',version=2 where version=1 returning id",
      )
    ).rows.length,
    0,
  );
  await assert.rejects(db.exec("update forge_milestones set version=2"));
  await assert.rejects(db.exec("update forge_milestones set version=3,minutes=-1"));
  assert.equal(
    (await db.query("select snapshot->>'status' as previous from forge_history")).rows[0].previous,
    "Not started",
  );
  await login(2);
  assert.equal((await db.query("select * from recruiter_snapshots")).rows.length,0);
  assert.equal((await db.query("select * from forge_learning")).rows.length, 0);
  assert.equal((await db.query("select * from forge_cert_records")).rows.length, 0);
  for (const table of ["forge_history", "forge_milestones"])
    assert.equal((await db.query("select * from " + table)).rows.length, 0);
  await db.exec(insert);
  await assert.rejects(db.exec("delete from forge_milestones"));
  await db.exec("set role anon");
  await assert.rejects(db.exec("select * from forge_milestones"));
  await assert.rejects(db.exec("select * from forge_cert_records"));
  await assert.rejects(db.exec("select * from recruiter_snapshots"));
  const read=async()=> (await db.query("select read_portfolio($1) as data",[share.handle])).rows[0].data;
  assert.equal((await read()).items[0].title,"Linux");
  await login(1);
  await db.exec("delete from recruiter_snapshots");
  await db.exec("set role anon");
  assert.equal(await read(),null);
  await db.close();
  console.log("PostgreSQL isolation, history, constraints and conflict tests passed");
})();
