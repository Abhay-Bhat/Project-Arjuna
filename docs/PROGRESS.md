# Phase 1 progress

Implemented four shared themed entry points, public seed, editable technical timeline and board, milestone filters, effort, evidence, dependencies, status history, aggregate Home metrics and JSON/CSV export. Added browser-local persistence, tab updates and a Supabase adapter for email accounts, password reset, PostgreSQL and Realtime. Config is blank by default. Database scripts are not applied remotely.

Verified in Edge using the bundled Node and Playwright runtime. The web test covered 20 page/width combinations, two simultaneous tabs, retained drafts, history, theme persistence, filters, export, import and Home counts. PGlite checks passed for valid and invalid writes, isolation, history, stale revisions and anonymous denial. No hosted sign-in, remote subscriptions, multi-device sessions or live Pages deployment were tested. Docker is unavailable on PATH. No public deployment performed.

Next steps are hosted validation and Phase 2 per IMPLEMENTATION_PLAN.md. Later modules, including time tracking, certification and independent assessment metrics, remain pending. Seed defaults are public and minutes are unset until estimated. Only edited rows are persisted. Dependencies are informational. No automatic rescheduling or field-level merging. Themes are device-local. Cloud writes require connectivity. A JSON import restores latest snapshots only and never replaces an edited row. Browser rendering loads all records for this personal 2027 plan. Load testing beyond the personal workspace is pending.

## Multi-certification update

Added the 17-entry plan catalog, shared evidence and objectives, scenario previews, workload warnings, independent readiness gates, attempts, certification costs, renewal advice and timeline/calendar views. Added an additive SQL migration, independent local storage and free-tier gated CI. The roadmap's 12 default tracks and saved milestone IDs are unchanged.

Local checks passed for static policy, clean lockfile installation with integrity verification, certification calculations, PostgreSQL constraints and isolation, and Playwright flows including shared evidence on Edge. GitHub-hosted execution and hosted Supabase are unverified. No remote resources provisioned.

Catalog information remains unverified until the user supplies a source and verification date. Month-only windows use first and last days for visualization. Future entries default to 2028 as a planning placeholder. Unknown exam costs remain blank. Activity evidence and workplace experience are user-entered. Links are application-managed. Overlap detection depends on preparation dates. Certification JSON export has no automatic restore UI. Local and cloud workspaces remain separate.

## Curriculum v1 and visual dashboard

Implemented Phase 1 curriculum and navigation on the existing local and Supabase shell. Partial Phase 2 covers time logging, the skills heatmap, dated assessments and starter lab records. Added the exam alignment view and CSV. See CURRICULUM_COVERAGE.md for generated counts and CERTIFICATION_VERIFICATION.md for verification limits.

Local checks used python data/build.py, node tests/seed.cjs --report, tests/policy.cjs, tests/database.cjs, tests/certifications.cjs and Playwright with Edge. Verified HTTP delivery of all four pages and their scripts and styles using Python on loopback. Reviewed light/dark screens and checked seven technical views at 320px. Docker CLI unavailable. No live migration, hosted sign-in, CI run or deployment performed.

Next increment is Phase 2 weekly planning, workload modes, configurable learning stages and detailed lab instructions. Other incomplete areas include interactive command practice, full credential verification and supplementary topics, question bank, AI independence, portfolio workflows, technical reports, complete learning restore and release hardening. The current navigation uses tabs. No external assessor validates user-provided evidence. Existing browser storage and roadmap progress are unchanged.
Final local Playwright run passed including topic updates, skill validation, study persistence, all 40 lab entries, five CKA groups, certification workflows and the four-page 20-layout regression set. Seed, policy, PostgreSQL and certification tests passed locally. The Git diff whitespace check reported only line-ending conversion warnings.

## Responsive roadmap refinement
Removed the fixed page width, grouped overview panels, added a chart toggle and shortened milestone and certification cards. Board lanes use available width and hide empty groups. Full details remain in the editors. No schema or saved-record changes. The Edge regression suite passed including 24 page-width combinations. Checked the board and timeline at eight widths from 320 to 2560 pixels. Policy, seed, database and certification checks passed. Updated the local previews. No deployment.

## UPSC Mission 2028 · 26 December 2026

Baseline on main was clean. The four static pages used app.js, styles.css, IndexedDB and optional Supabase. UPSC was an outline. Existing policy, Technical seed, PostgreSQL, certification and browser checks passed before integration, including 24 layout checks. The Technical rebuild retained 1,598 topics, 22 certifications and 242 planned hours.

Added the [Mission planner](MISSION.md), shared capacity, study records, estimated calendar, optional cloud migration and rollback, versioned study seed, [coverage report](MISSION-COVERAGE.md) and CI checks. Tested locally with Edge and PGlite. No public deployment or remote database changes. Remaining verification includes 2028 rules, individual official subclauses and owned resource editions, private access and real cross-device cloud operation. Manual mentor sharing and private file links only.

## Dashboard section boundaries

Home combines both tracks. UPSC has its own agenda, weekly study limits, deadlines, analytics and exam previews. Technical Plan → Study log owns workplace entries and personal availability. Existing capacity records remain readable. All pages share layout tokens. Local browser checks cover section boundaries, cross-tab updates and matching navigation, content and heading positions at six widths. No remote changes.

The standard release process now includes testing, committing, pushing, merging protected pull requests and verifying the deployed GitHub Pages site. The published configuration uses local storage unless a separate Supabase deployment is configured.

## Personal Mission Control · Finance

See [Finance design, interfaces, phased verification, recovery and open items](FINANCE.md). Finance supports separate local and owner-provisioned encrypted vaults. See [Wallet setup and access controls](WALLET.md).

## Guided Finance entry

Finance now suggests an action based on existing accounts and dated balances. The first five everyday tools have short forms. Advanced modules and the detailed overview remain available. Quick entries use the existing validation, approval, audit and encryption paths. No schema migration or profile reset. Browser coverage includes zero balance, approved income, monthly budget, restore and study history preservation.

## Finance section guide and record removal

Added a linked guide and inline instructions for every Finance record type. Previous archived rows appear in Trash using the existing deletion marker. Single and selected deletion, restoration and explicit permanent removal use the existing encrypted transaction, dependency validation and audit flow. No migration. Synthetic Playwright cases cover guide completeness, navigation, linked record protection, cancellation, exclusion from savings, restoration and permanent removal confirmation.

## Supabase study workspace

Verified an empty application baseline and tested encrypted recovery in isolated PostgreSQL before the additive production migration. Installed the milestone, history, learning, certification and mission tables. Catalog verification returned five RLS tables, five policies, no anonymous table read grants and four publication entries. Email confirmation and a 12-character minimum are enabled. Production redirects target the deployed site and technical.html. No Finance or portfolio tables were deployed.

The public browser config contains only the project endpoint and publishable key. Sign-in is opt-in and Finance bypasses the cloud client. tests/cloud.cjs exercises simulated login, owner-filtered reads and subscriptions, local return and Finance isolation. The real SDK and public auth settings were checked separately. Actual email delivery, authenticated persistence and two-device Realtime still require a confirmed application account. No existing browser records were migrated.

## Daily wallet and private portfolio

Added finance-cloud.sql and finance-cloud.js for owner-bound encrypted saves and conflict handling. Extended the Finance model, editor, charts, quotes and numeric Excel export. Added synthetic PostgreSQL and browser tests to CI. Local isolated import checks passed for first installation, unconfirmed-account rejection and duplicate prevention. Live database backup, restore rehearsal, provisioning and authenticated cross-device validation remain separate operational steps. See [wallet operations](WALLET.md).

## Imported portfolio visibility

Financials now separates local profiles from the synced portfolio. Sign-in initiated from Financials returns to Financials. Authenticated vault unlock opens editable holdings directly and the mask control remains available. The verified account and vault secret are both still required. Browser tests check the sign-in return path, immediate visibility and reopening after an encrypted save. No data migration is required for this UI change.

## Finance navigation and browser pairing

Added consistent category pictograms, donut breakdowns, largest holdings, cash flow bars and responsive navigation. The hosted page uses a single synced wallet with verified dashboard identity and optional one-time browser pairing. Added tests for unchanged synthetic ciphertext, account mismatch after pairing, mask, mobile width, remote changes and local key removal. No production data, ownership, encryption wrappers or SQL changed. Quote changes now require explicit refresh. Cross-device checks use a simulated backend.

Exercise: simulate a stale tab returning online before an edit and check the resulting revision. Interview question: why does non-exportable key storage still require server authorization and protection against script injection?

## Transaction propagation and duplicate review

Wallet and dashboard views share signed cash-flow calculations and indexed account postings. Optional counterpart IDs link loans and receivables. A postedAt timestamp distinguishes a planned entry posted after a same-day balance. No data migration or automatic deletion is needed. Regression tests exercise transfers, refunds, fees, edits, reopening, duplicates, recurring changes and balance cutoffs with synthetic records. See [wallet guide](WALLET.md).

Exercise: post a transfer with a fee, edit the destination, then archive and restore it. Verify that only the fee affects spending. Interview question: why should matching amounts trigger review while a repeated bank reference can block an import?

## Finance balance propagation and manual refresh

Added a linked statement balance to instrument editing, with an effective-value preview and one reviewed save. The optional balanceAt timestamp on new or revised valuations records the cutoff for same-day postings. Existing snapshots retain the created timestamp fallback. No SQL or backfill is required. Action items link missing values to the relevant form. Sync now reads a validated revision and keeps the current view on failure.

Synthetic tests cover contribution-only edits, confirmed balances, same-date corrections, liquidity and planning, price edits, manual refresh and offline recovery. No production records were used. Exercise: post an expense before and after a replacement balance and check the resulting total. Interview question: how does a revision comparison protect an edit that overlaps a background refresh?

## Integrated Finance dashboard

Accounts, Investments and Plans & suggestions share the encrypted ledger, reporting date, currency and net worth. Account history charts use dated balances and exclude portfolio assets. Unknown valuations remain gaps. Detailed registers remain under More tools. No schema or private data changes.

Edge tests with synthetic records checked edits across the three views, responsive layout, masking, access, synchronization and recovery. No live wallet was opened. Review any missing valuations before relying on totals.

Practice tracing an expense through the ledger and UI. How would you test that changing a transaction updates every total exactly once?

## Deposit transfers and card opening balances

Posted transfers now move cash into dated EPF, PPF and FD positions. Account history retains destination records for posting validation. Unit holdings route to a purchase with quantity. Statement cutoffs prevent double counting. No database schema changes.

Synthetic tests cover edits, removal, planned transfers, snapshots, unused credit and the transaction preview. Exercise tracing both ledger legs across a statement cutoff. How would you distinguish a new contribution from one already included in a statement?

## Investment reporting by type

Reused the ledger and valuation engine for grouped tables, optional opening cost for provident funds, weighted average sale costs and deposit transfers. Encrypted records remain backward compatible. No database migration or cloud wallet edits. Missing values stay unknown. Browser fixtures verify stock and provident fund percentages and the cost prompt. Ledger cases cover partial disposals, manual overrides, edited transfers, deletions and later statements.

Exercise tracing a partial sale through quantity, cost and current value. How would you prevent an incomplete valuation from distorting an aggregate return?

Added account deletion and restoration with linked-record checks, named holding selection in transaction categories, quantity tracking for gold, goal coverage and individual loss alerts. The usual editor is a responsive grid of labeled cells. No external calls are needed for these calculations. The owner must supply current goal targets and approve allocations. Test funding from an outdated statement, then refresh the statement and repeat. Why must earmarks be checked against a single shared account balance?

## Automatic coverage, FD maturity and review navigation

Added a read-only allocation calculation in finance-planning.js. Manual reservations, retirement funds and unrestricted estimates are separate. No database changes. The full-term FD return uses maturity proceeds and leaves the current valuation intact. Investment review counts and actions share one filtered list. Synthetic tests cover debt, mixed currencies, overrides, retirement restrictions, proportional sharing, FD returns and navigation to a missing input.

Exercise adding two goals in different currencies and a card liability. How would you test that allocated amounts plus residual funds never exceed the available pool after rounding?

## Investment colors

Holding amounts, percentage returns and the combined unrealized result use green for positive values and red for losses. Masked, unknown and rounded zero figures remain neutral. Synthetic Edge checks cover both themes and a change from gain to loss.

## Home reveal and source input shortcuts

Home reads the wallet only on explicit reveal, using the active client, verified owner and existing trusted browser key. No decrypted balance cache or new database fields. Unknown budget and savings cards lead to their source forms. Ordinary edits preserve the three funding flags and no longer generate tasks for them. A single optional confirmation covers manual funding.

Browser tests exercise trusted reveal, wrong-owner masking, hiding, missing-input routes and the manual cash confirmation. Exercise testing a sign-out during an in-flight reveal. What prevents the late response from restoring private content?

Local SVG icons distinguish Finance metrics, payment categories, goals and all 15 UPSC tabs. The mobile UPSC selector shows the current view icon. No account or institution names are sent to an external image provider.

## Account transaction history

Account cards open all linked entries and reuse the shared edit, review and save flow. No new tables, financial data or account-specific copies. Browser fixtures verify preselection, global visibility, transfer membership, isolation, editing and deletion controls. Exercise reversing a transfer. Which views must reflect a change to its destination?

## Preserve transactions on account removal

Accounts with linked records retain a closed reference in the encrypted wallet. Trash restores the prior account status and associated balances, allocations and statements. The transaction ledger is unchanged. No database migration or automatic wallet rewrite. Synthetic browser tests compare encrypted wallet contents after decryption before removal, after removal and after restoration, including both ends of a transfer. Exercise tracing a transfer after its source account leaves current totals. What would break if the source ID were discarded?
