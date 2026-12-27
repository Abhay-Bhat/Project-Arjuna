# Validation

Install test-only dependencies in a disposable checkout with Node 22+.

```sh
npm install --no-save --package-lock=false playwright@1.61.1 @electric-sql/pglite@0.3.14
npx playwright install chromium
node tests/database.cjs
node tests/web.cjs
```

Set BROWSER_CHANNEL=msedge to use an installed Edge. Browser requests use an intercepted localhost project subpath with cloud configuration disabled. The PostgreSQL test bootstraps minimal auth roles and a test UID function in PGlite. It does not simulate a production identity provider.

## Before live use
- Create and confirm an account in a test project. Sign in on a phone and laptop, reload, reset the password and sign out. Check that private evidence disappears on sign-out.
- Edit two independent milestones simultaneously and verify both changes on both devices. Open the same revision twice and save different statuses. The later writer must get a conflict and retain the draft. Verify the old version under History.
- Sign in with a second account. Check that only the default plan is visible. Verify owner filtering and history isolation in the database.
- Disconnect a device, edit on the other device and reconnect. Confirm the latest revision loads before editing again.
- Verify JSON recovery into a fresh workspace. Store the backup privately. Check path-relative assets on the intended Pages origin.

## Internal pipeline

The verification workflow runs on pull requests, main pushes and manual dispatch. Standard Linux runners are free on public repositories. Private runs are gated by repository variable ARJUNA_FREE_ACTIONS_CONFIRMED. Before enabling it, configure and verify an account-level Actions budget that stops additional paid use at zero and check remaining included usage. Set the variable to true only when those controls are in place. Otherwise run npm test locally. Runner timeout is ten minutes. No artifacts are uploaded, no secrets are required and no hosted database is used. See https://docs.github.com/en/billing/concepts/product-billing/github-actions and https://docs.github.com/en/billing/how-tos/set-up-budgets.

Static checks enforce the relative script policy, SDK integrity declaration and RLS declarations. Dependency checks require exact versions, HTTPS registry origins and SHA-512 metadata. npm ci verifies downloaded package integrity with lifecycle scripts disabled. These checks are not a CVE audit. Browser tests exercise text rendering, save confirmation, multi-tab concurrency, shared evidence, timeline and layout. Embedded PostgreSQL tests verify ownership, anonymous denial and version rules. No active security scanning is performed.

Use npm ci --ignore-scripts --no-audit --no-fund followed by npx playwright install chromium and npm test. On Windows with Edge installed, set $env:BROWSER_CHANNEL='msedge' before npm test. The local tests intercept project-relative assets and use fresh browser contexts. Check hosted auth and two-device subscriptions separately.

Run node tests/seed.cjs --report to validate the generated reference relationships and workloads. Browser coverage now includes the curriculum editor, skills evidence gate, study session persistence, charts, lab count and mapping. The database suite applies all three SQL migrations. Check dark/light contrast and mobile chart label wrapping manually.

## Personal Mission Control · Finance

See [Finance design, interfaces, phased verification, recovery and open items](FINANCE.md). Finance supports separate local and owner-provisioned encrypted vaults. See [Wallet setup and access controls](WALLET.md).
