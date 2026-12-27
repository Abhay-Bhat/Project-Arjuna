# Phase 1 architecture
The existing static site is the deployment boundary. Home and Technical Plan share one roadmap model. Static seed content supplies defaults only. User changes overlay seed IDs and add custom IDs. An account change clears the previous in-memory model. Theme preference is local to each browser.

The page owns selection and filters, the store owns authentication, persistence and subscriptions, and database checks enforce ownership and concurrency. Use one independently versioned record per milestone so edits to unrelated topics never replace a full annual plan. Reconnect by reading a fresh snapshot. No build pipeline is required for the four static entry points.

## Engineering guide

The four documents share config.js, roadmap.js, store.js, forge.js and app.js in deferred order. connectStore chooses IndexedDB or Supabase based on configuration. app.js handles theme, account forms and the nontechnical pages. renderForge and filterRows select a time window. stats computes both the technical dashboard and Home summary.

On save, editMilestone validates the draft and passes its original version to saveRecord. Local writes read and replace inside one IndexedDB transaction. Cloud writes insert a new ID or update only the matching version under the current account. PostgreSQL runs the version trigger and records the prior snapshot in the same transaction. A failed transaction leaves no partial history. A competing editor must review the latest version manually. BroadcastChannel or a Realtime event prompts a fresh read. Reconnecting readers also refresh. This design trades some additional reads for simplicity and recovery after dropped events.

## Operations

Inspect the browser network panel for failures. A missing script usually means a wrong publishing root, stale cache or blocked CDN. Wrong redirect paths interrupt account confirmation. A missing publication interrupts live changes even when saves succeed. Missing RLS grants can block reads and updates. Verify configuration before changing policies.

- Check static delivery with `curl -I http://localhost:8080/technical.html`.
- Check container state with `docker compose ps` and `docker compose logs web`.
- In a project-owner SQL session inspect `select tablename, policyname from pg_policies where tablename like 'forge_%';`.
- Inspect publication membership with `select tablename from pg_publication_tables where pubname='supabase_realtime';`.

## Independent exercises

1. Reproduce a conflict in two tabs and document the sequence of versions.
2. Add a test for a monthly boundary that splits a week across two quarters.
3. Design a recovery drill for a fresh workspace and check saved evidence and dependencies.

## Interview questions

1. Why is a primary key alone insufficient to prevent lost updates?
2. What happens if a history insert fails during a save?
3. How do server ownership policies differ from filtering rows in the UI?
4. Why refresh on reconnect if the app already subscribes to events?
5. How would you reduce database reads as a roadmap grows to thousands of milestones?

Technical Plan loads the structured catalog before app.js and uses hash-based views. store.js retrieves roadmap data and loads independent learning and certification snapshots. learning.js reads local overrides, builds charts, and handles editing. The generated seed files contain reference content only. See CURRICULUM_SCHEMA.md and learning/curriculum.md.

## Personal Mission Control · Finance

See [Finance design, interfaces, phased verification, recovery and open items](FINANCE.md). Finance supports separate local and owner-provisioned encrypted vaults. See [Wallet setup and access controls](WALLET.md).
