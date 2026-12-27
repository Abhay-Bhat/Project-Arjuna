# SkillForge storage contract

The static frontend uses the existing Supabase client. Apply database.sql once for the roadmap and certifications.sql once for the Certification Center. A fresh local browser uses two independent IndexedDB databases. No migration touches the roadmap seed, IDs, or stored versions.

- GET /rest/v1/forge_cert_records selects the signed-in owner's rows in ID order, 250 at a time.
- POST to the same resource inserts owner, id, version 1 and payload. Omitted seed rows resolve to public defaults.
- PATCH filters by owner, id and expected version, requesting the changed ID. Set the new version to expected + 1. A stale filter returns no row. A duplicate insert is a conflict. Copy any draft before reopening.
- Realtime changes queue a snapshot refresh. Prefer stable IDs in links. Browser clients have no DELETE grant. Use Archived or Deferred to retain history.

The payload discriminant is kind. See cert-model.js and cert-center.js for the client fields. Attempts, objectives and shared activities are independent rows. An export is a private snapshot of the merged certification records. Roadmap import is separate and cannot restore certification exports.

The forge_learning resource uses the same owner-filtered GET, version-1 POST and version-checked PATCH contract as forge_cert_records. Learning records have topic, session, skill or lab kinds. No public writes are permitted.

## Personal Mission Control · Finance

See [Finance design, interfaces, phased verification, recovery and open items](FINANCE.md). Finance supports separate local and owner-provisioned encrypted vaults. See [Wallet setup and access controls](WALLET.md).
