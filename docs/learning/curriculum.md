# From seed to dashboard
data/build.py converts the specification into the static catalog. learning.js merges saved entries by ID. Opening a topic reads the catalog and local overrides. Saving checks the version in IndexedDB or PostgreSQL. A successful write refreshes the dashboard and a change event tells other tabs to reload. A conflicting write requires manual reconciliation. The time graph sums completed study sessions by month.

If the catalog is empty check asset paths with curl -I http://127.0.0.1:8080/curriculum.js and run node tests/seed.cjs. If cloud reads fail verify the migration order and account configuration. Do not disable row policies.

## Exercises
1. Record two sessions across a month boundary and predict each bar.
2. Expand a provisional mapping and decide which related topic still lacks practical evidence.
3. Test editing the same topic in two tabs while preserving both drafts.

## Questions
1. What makes a seed operation idempotent?
2. Why use stable IDs instead of array indices?
3. How can two simultaneous writes lose data?
4. Why separate self-assessment and validated skill levels?
5. How do chart totals avoid counting a shared assessment twice?
