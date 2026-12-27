# Data model
One authenticated account owns many milestones. The composite key is account ID and milestone ID. Reserved IDs track-1 to track-12 identify monthly defaults. Custom records use random UUIDs. Each row has an increasing version and chronological status changes. Save against the version that opened the editor. A stale save requires reopening the editor. Dates are calendar days in 2027, history timestamps are UTC.

## Certification extension

certifications.sql adds forge_cert_records with an owner/id primary key, payload, version and server timestamp. The authenticated role has owner-scoped select, insert and update only. A trigger rejects invalid version increments or changing record identity. Payload checks enforce an object with a kind, bounded title, size limit and certification priority, activation, year and effort constraints. Other domain validation and references are application-level.

The cert, scenario, objective, activity and attempt kinds share one versioned table. Objectives and attempts carry cert IDs. Activity links reference one or more objective IDs. Topics reference roadmap IDs. Each scenario stores member IDs independently of activation. IndexedDB uses arjuna-certifications with items and history stores. The original roadmap store remains unchanged. Cloud attempts are separately persisted records. Cloud certification edits do not maintain a full revision archive.

## Learning extension

learning.sql adds forge_learning(owner, id, payload, version, changed) after certifications.sql. Plan-level reference data is public. Owner-scoped JSON rows store topic overrides, custom topics, dated skill assessments, lab records and study sessions. Composite ownership keys and the version trigger prevent stale replacement. Local data uses a separate skillforge-learning IndexedDB database. No destructive migration or automatic legacy import.

## Personal Mission Control · Finance

See [Finance design, interfaces, phased verification, recovery and open items](FINANCE.md). Finance supports separate local and owner-provisioned encrypted vaults. See [Wallet setup and access controls](WALLET.md).
