# Account and storage boundaries
The roadmap seed and frontend are public. Only supply the public Supabase project URL and publishable key. Never use a service-role key or a database password in the browser. Configure confirmed email, strong password requirements and rate limits in Supabase Auth. For personal use, disable new registrations after creating the intended account. Use HTTPS and exact redirect allowlists. Keep other scripts and sites sharing the same GitHub Pages origin trusted, since session storage is scoped to the origin.

The browser SDK manages password submission, session refresh and bearer tokens. No custom password database or cookie-authenticated API is served by GitHub Pages. PostgreSQL checks ownership via auth.uid(), enforces allowed values and version increments, and writes history transactionally. Clients cannot delete rows or modify history. Keep SELECT access restricted even when testing Realtime. See [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) and [Realtime](https://supabase.com/docs/guides/realtime/postgres-changes).

Local mode uses browser IndexedDB without an account and is unsuitable for a shared device. Clearing browser storage can erase it. Local and synced workspaces are deliberately separate. Export JSON before connecting the cloud project. Restore skips existing saved rows, including conflicting versions. For whole-database recovery including past revisions, arrange private provider backups separately. Deleting an auth account cascades to its data. No retention period or uninterrupted availability is guaranteed. Keep backups encrypted and do not publish personal data.

The learning migration inherits the existing account and version controls. The app never executes curriculum commands. Use private lab notes only. Reference data and bundled icons are public. Authenticated rows remain in the configured service. GitHub Pages exposes files in its published source, so exclude private material and personal exports.

## Personal Mission Control · Finance

See [Finance design, interfaces, phased verification, recovery and open items](FINANCE.md). Finance supports separate local and owner-provisioned encrypted vaults. See [Wallet setup and access controls](WALLET.md).
