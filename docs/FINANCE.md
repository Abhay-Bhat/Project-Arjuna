# Finance • design and verification

For current synced storage, market data and editing rules, see [Daily wallet](WALLET.md). The phases below document the original local implementation.

## Phase 0 — decision and plan

Starting point 79a9bdb. Keep the four static entry points and the site auth adapter, local settings, technical roadmap, curriculum, evidence, credentials, history and mission planners. The existing database uses four independent local stores and optional owner-scoped Supabase tables. Financials was a placeholder. No Supabase configuration is active. A server that accepts private statements would change this trust boundary. Use a browser-local encrypted document and pure calculation functions instead. No new API host, recurring fees, analytics, AI or market feed.

Migration plan
1. Archive the existing source and schema with Windows CurrentUser protection. Verify by decrypting in memory and checking the hash and archive entries. Do not touch live data. On first setup capture existing application stores and history on this origin, exclude account credentials, encrypt, export and require a successful isolated read-back before creating Finance storage.
2. Create a separate encrypted vault. Add manual records, immutable ledger history, statement staging, reconciliation and plan/actual views. Keep the private input and seed generator outside Git.
3. Add asset, credit, goal, scenario and review models. Base valuations on dated quotes and explicit user evidence. A source check is distinct from professional confirmation.
4. Add read-only milestone integration, Overview, reporting and controls. Test ownership, locking, stale writes, rollback, restore, money invariants and both existing domains before releasing only generic application code.

Threat model covers stolen browser storage, accidentally shared exports, malicious imports, simultaneous editors, shared devices and compromised hosting. A malicious origin, browser extension or compromised machine can see unlocked content. Prefer an isolated trusted self-hosted origin. No migration changes any existing table, RLS policy or browser record. A new origin has separate storage.

Calculation contract uses fixed-point decimal inputs, missing-value propagation, dated snapshots, distinct planned and posted flows, and exclusive funding. No automatic transactions, legal determinations, study plan rewrites or assumed asset values.

Exercises
1. Diagram the four existing storage namespaces and identify origin boundaries.
2. Design a restore drill that cannot overwrite production records.
3. Compare a file vault and a browser store under concurrent writes.

Interview questions
1. What does same-origin isolation protect?
2. Why separate seed data from user state?
3. When is a migration additive?
4. How do you verify backup integrity?
5. What can a static host observe?

## Phase 1 — private storage

finance-vault.js exposes identity, keys, capture, pack, unpack, read and commit. A hashed owner scope combines the current account (or local namespace) and local profile name. The local login derives a nonextractable key with PBKDF2-SHA256, 600,000 iterations and a random 16-byte salt. A wrapped random token and a separate Finance phrase derive the content key. Web Crypto AES-256-GCM uses fresh 96-bit IVs and authenticates purpose, owner, schema and revision. Neither password nor the plaintext key goes in storage. These are two secrets, not multi-factor authentication.

The separate arjuna-private-finance-v1 IndexedDB contains one sealed record per profile, revision, rotation time and up to seven encrypted snapshots. Atomic compare-and-swap checks the prior ciphertext IV. Conflicting saves fail. Baseline recovery reads existing stores and history into isolated in-memory maps and checks them against the source. It never restores over active records. It does not include remote Supabase rows, credentials or other origins. An existing cloud deployment needs its own provider backup before schema work. No cloud schema change is involved.

Run node tests/vault.cjs. Credential, owner, ciphertext tamper and recovery checks passed locally. Remaining work is application-level recovery and stale-tab testing.

Exercises
1. Diagram the two-key recovery flow.
2. Model a stale writer racing a rotation.
3. Design an offline recovery checklist.

Interview questions
1. What metadata is authenticated?
2. What does a random salt achieve?
3. Why compare versions inside a transaction?
4. How does account switching affect memory?
5. Why is a browser snapshot insufficient after disk loss?

## Phase 2 — accounting and ingestion

finance-schema.js defines the record kinds, fields, references and select options. finance-model.js handles money, valuation and postings. finance-files.js handles spreadsheet interchange. finance.js provides editing, filters, import review and reversals. There is no HTTP write API. In the open vault, choose an account, add dated balance snapshots and enter ledger rows separately. A snapshot is authoritative for valuation. Posting transactions does not update that snapshot. Reconcile using opening immediately before the first included day and closing at the end of the last day. Include explicit fees where applicable. Omitted fees add no charge. Compare totals against statements before using them.

Money.decimal stores eight fractional places in integer arithmetic. Division rounds ties away from zero. Display rounds independently. INR per AED is the quote convention. Posted flows use their own FX. Current positions use quotes through the valuation date. Missing data can leave partial totals. An explicit zero is meaningful. Only external flows and charges change savings. Two internal postings move funds between accounts. Budget annual and quarterly lines divide by twelve and three. Planned activity requires review before posting.

Use a flat UTF-8 CSV or first worksheet of a simple XLSX with headers, ISO dates and plain decimal values. Map columns and review duplicates before committing. Use a stable external identifier. Keep formulas, macros, passwords, merged headers and complex bank layouts out of source sheets. Convert unsupported statements locally. Batch rollback is a new audited change. Check dependent rows first. tests/finance.cjs and tests/finance-web.cjs passed posting, FX, preview, duplicates, rollback and spreadsheet checks. The separate private budget fixture passed monthly expense, surplus and rounded projection checks. Next, test time-sensitive funding.

Exercises
1. Trace a card repayment through both postings.
2. Design an idempotent importer for reordered files.
3. Reconcile the same period before and after reversing a batch.

Interview questions
1. Why avoid binary floats for postings?
2. When can two identical payments be legitimate?
3. How is an unknown balance represented?
4. Which timestamp selects FX?
5. Why neutralize spreadsheet formulas?

## Phase 3 — decisions and evidence

finance-planning.js provides reducing-balance EMI, zero-interest amortization, period-based deposit calculations, gold valuation, dated travel, eligible goal funding, investment lot returns and scenario projections. Rates and assumptions must be supplied. Floating-point exponentiation and iterative returns are estimates. Verify lot selection before reporting gains. XIRR searches a bounded interval for sign changes and can miss tangencies. Deposit terms must match whole contractual periods. Enter a pure-gold reference price when using purity. FI is inflated annual expenditure divided by an assumed withdrawal fraction. Include healthcare and tax in spending.

Compare monthly budgets at scenario FX independently of actual liquidity. A flat annualized surplus does not establish readiness. Forecasts start with eligible cash, consider a full first calendar month, apply reserve and income assumptions and charge approved deadlines. Unknown funding or stale balances can prevent a projection. Review each deadline before approving. No automatic liquidation or resignation decision.

Source register checked 2026-12-26 using the [Indian tax transition FAQ](https://www.incometaxindia.gov.in/documents/81799/11848482/Updated-FQAs-on-Interplay%26Transitions.pdf#page=90), [RBI deposit direction](https://www.rbi.org.in/Scripts/BS_ViewMasDirections.aspx?id=10198) and [UAE FTA certificate service](https://www.tax.gov.ae/en/services/issuance.of.tax.certificates.aspx). See the in-app references for date scope. Leave unknown effective dates empty. Review official changes manually and keep superseded versions. Attach dated evidence and seek professional confirmation independently of travel counts. No filing, residency status, eligibility, tax liability or coverage is inferred.

Calculation tests passed for debt, deposits, returns, leap-year travel, overlap, eligible earmarks and deadline shortfalls. An isolated local browser accepted the encrypted private plan and opened all seeded views. Next, test recovery and distribution.

Exercises
1. Create a synthetic liquidity shortfall before a later surplus.
2. Compare two deposit compounding conventions.
3. Model a rule change without rewriting historical evidence.

Interview questions
1. Why can XIRR have several roots?
2. When is CAGR misleading?
3. How can collateral be double counted?
4. Why separate effective and review dates?
5. How would you detect conflicting travel intervals?

## Phase 4 — integration, operation and release

index.html and app.js provide Personal Mission Control. The Finance card always masks values. financials.html and finance.css scope the desktop interface. Use Milestone planning in Finance to review study context. Keep a single budget representation for shared expenses. Approve commitments explicitly. Study activity and progress remain independent. Use Reports for period review and print to a trusted PDF destination. Treat revealed exports and printed material as plaintext. Keep them outside the site folder. Reminders are optional generic notifications when unlocking with pending items.

### Storage and recovery runbook

1. Use a trusted desktop HTTPS origin or serve the static files on localhost. No remote financial tables or policies are installed. Browser profiles, ports and origins are separate. If cloud login is configured use the same identity at recovery.
2. Select Set up profile with a stable name and two distinct secrets. Store both in a password manager. Download the encrypted pre-install workspace and select it again. finance-vault.js verifies authenticated decryption, restores rows into isolated maps and compares with the current workspace before initial commit. Close competing study editors. Retry if anything changed. This is a local recovery check, excluding Supabase, session credentials and untracked data. Keep the original credentials with this backup. It is separate from a Finance backup.
3. Reveal, open Settings and load the private plan with its separate key. Review proposals and unresolved evidence before importing. Keep the key apart from ciphertext. Enter actual amounts manually. Check dates and review any unknowns each month.
4. Version 1 of arjuna-private-finance-v1 stores a profile-scoped encrypted document with rows, preferences, audit and local checkpoints. Identity metadata, versions, size and timing can be visible. Commit compares the old record inside a write transaction. Reopen on conflicts. Local snapshot history shares browser quota and failure modes. Daily checks run while unlocked. Keep independent encrypted downloads after changes and before rotation.
5. Test Recover backup in a clean profile with the original identity and secrets. Verify the local baseline there too. Compare records, dates and balances before replacing anything. Never clear the original browser to test a restore. For rollback, revert the static release while retaining vault files and original credentials. The earlier version ignores the separate store. Vault deletion cannot remove downloaded copies or copies in other profiles. Neither the host nor a password reset can recover lost secrets.

### Test and release boundaries

Run npm test with Chromium installed. The verification workflow runs the same synthetic checks including tests/vault.cjs for wrong credentials, tampering and owner isolation and tests/finance-web.cjs for setup, history preservation, lock, import and recovery. Keep real fixtures outside CI. Verify both protected branches and compare live asset bytes after publication. Never include credentials, statements, seed, backups, keys or screenshots of unlocked data in artifacts. Use a dedicated trusted origin for real data. GitHub Pages paths on one host share browser storage. A malicious script on that origin could intercept secrets. No automatic remote backup or multi-device Finance replication.

Remaining work includes provider-specific statement and price adapters, expanded corporate-action and tax-lot methods, weighted overlap and full stress modelling, automated source monitoring, richer cross-domain conflict handling and an independently verified full-year professional report. Record forms do not establish calculation coverage. Browser-closed scheduling, remote authorization testing for Finance and production recovery with real records are outside the local tests. Test large attachments against browser quota before relying on them.

Exercises
1. Test a recovery drill using a fresh browser profile.
2. Compare asset hashes across a two-branch release.
3. Simulate two open tabs and a stale save.

Interview questions
1. What isolates two origins?
2. What remains visible in encrypted storage?
3. How do local checkpoints affect recovery objectives?
4. Why verify deployed bytes after passing CI?
5. How would you roll back code without deleting records?
