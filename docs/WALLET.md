# Daily wallet and synced Finance

## First use

1. Open Financials and choose **Sign in to Finance** if needed. Sign in with the provisioned and verified app account. Choose **Open synced Finance**. A separate local profile will not display your imported records.
2. Select the recovery key from separate offline storage on first use. Choose a unique Finance password of at least 12 characters. Later devices need both the account session and Finance password. The recovery key can reset that password. Losing both secrets makes recovery impossible.
3. Unlocking synced Finance displays **Accounts & investments** with values visible. Check opening dates and balances. Select **Mask** for privacy or **Lock vault** to end the session. Use the portfolio editor for corrections and dated valuations. The synced vault becomes the working copy. Existing device-only profiles stay separate and never auto-merge.
4. Use **Daily wallet** to post income, expenses and transfers. Choose the paying account and date. Confirm recurring occurrences after checking the amount. Record both sides of investment trades using the holding link. Lending and borrowing entries affect cash. Maintain outstanding loan or receivable balances separately.
5. Review categories and trends, then close reconciled months. Reopen before correcting transactions. Review budget essentials before using reserve suggestions. A suggested allocation needs confirmation.
6. Excel exports contain readable active records. Protect the exported file. They exclude prior versions and attachments. Deleting a record removes it from current totals. Historical copies and backups may still contain it.

## Accounting and price limits

A balance is an opening snapshot. Later postings adjust it until superseded by a new snapshot. For same-day changes, entry creation order matters. Retained closed accounts contribute to worth until their balances are cleared. Restricted deposits contribute to worth but are excluded from available cash. Available credit is subtracted from the credit limit to calculate outstanding debt. Currency grouping is a reporting convention. A blank value is unknown.

Quote refresh uses FXRatesAPI with Frankfurter fallback, MFAPI for fund values, Upstox historical equity candles and Gold API for indicative metal value. Requests expose network metadata and may include a public security identifier. They exclude personal identifiers, balances, positions and workbook contents. Updates depend on provider availability, browser access, market dates and mapping quality. These are dated observations, not guaranteed streaming prices. Upstox v2 may need replacement. Check the source and date and use manual valuations where necessary. Unmatched funds require a verified scheme code. Cost basis alone does not establish past performance.

## Provisioning and recovery

Before touching a live database, encrypt a consistent backup, restore it in an isolated environment and verify schema, ownership and row counts. Apply finance-cloud.sql once using an authorized database administrator. The separate private installation SQL selects exactly one confirmed auth user by email digest and inserts an encrypted opening envelope. Never commit that SQL, the workbook or recovery material. A second installation fails to protect saved changes. Confirm access using a separate test account before relying on the installation. Roll back the UI independently and preserve any initialized table.

The browser reads public.finance_vaults by owner UUID. RLS also checks the authenticated email digest. A digest is pseudonymous. Account email changes require administrator-assisted recovery. The browser can update only envelope and revision. Each update filters on the previous revision and increments it by one. Ciphertext uses AES-GCM with owner digest, vault tag and revision as associated data. Password and offline recovery wrappers protect a random data key. Protect the key separately from backups. A compromised browser or deployed script can read unlocked values.

Open sessions poll every 20 seconds. Separate record edits merge and conflicting edits require a choice. Closing a conflict dialog abandons the pending edit. Server downtime prevents synced saves. The database holds one current envelope. Maintain encrypted database backups independently. Password recovery does not undo record changes. Restore a backup in isolation first and compare revisions before administrative recovery.

## Engineering practice

Run npm test. tests/wallet.cjs checks calculations, concurrent changes and PostgreSQL access policies. tests/wallet-web.cjs uses synthetic browser data and a simulated authenticated service. Neither proves production provisioning.

Exercise: race two updates against the same revision in a disposable database. Assert that only one succeeds, then test a merge after a month closes. Interview questions: Why check both the user ID and the email digest? What does compare-and-swap protect that encryption alone cannot? How would you test recovery without exposing real data?
