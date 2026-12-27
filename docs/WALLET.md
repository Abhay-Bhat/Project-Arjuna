# Daily wallet and synced Finance

## First use

1. Sign in with the assigned dashboard account. On Financials choose **Reveal portfolio**. The hosted page only offers synced Finance. Legacy device-only profiles remain in their original browser storage.
2. On a new browser use the existing Finance password if one was previously set, or select the offline recovery key. No new password is created. On a private device, select **Trust this browser** to skip further pairing. In Settings choose **Forget this browser** to remove its saved key and lock Finance. Keep the recovery key offline.
3. Accounts & investments groups positions by type. The donut and ranked bars use positive known assets in the selected reporting currency. Debts are shown in the table and still count toward net worth. Choose a category for its holdings. Daily wallet compares six months of cash flow and shows spending by category. Choose Mask to hide values or Lock vault to close. Prices are saved only when you explicitly refresh them.
4. Use **Daily wallet** to post income, expenses and transfers. Choose the paying account and date. Confirm recurring occurrences after checking the amount. Record both sides of investment trades using the holding link. Lending and borrowing entries affect cash. Maintain outstanding loan or receivable balances separately.
5. Review categories and trends, then close reconciled months. Reopen before correcting transactions. Review budget essentials before using reserve suggestions. A suggested allocation needs confirmation.
6. Excel exports contain readable active records. Protect the exported file. They exclude prior versions and attachments. Deleting a record removes it from current totals. Historical copies and backups may still contain it.

## Resolve missing or unexpected values

1. In Accounts & investments, expand Action items. Check the date beside Show totals as of. Choose Enter balance beside the instrument. The form shows the value currently used across Finance.
2. Enter the statement total in the instrument currency and its date. For EPF and PPF, contributions are a separate input. Use the checkbox only when the contribution figure matches the statement closing balance. Leaving the new balance blank keeps the existing valuation. Enter zero only for a confirmed zero.
3. Review the effective value and date before approving. An earlier statement remains historical if a newer valuation exists. A same-date revision replaces the valuation used for that day and preserves its previous version in history. Include already posted transactions when replacing the balance. Later postings adjust the new total.
4. Gross liquidity requires an open instrument with Liquid access, No lien and Confirmed funding eligibility. Check these fields against actual restrictions. Leave restricted or pledged balances excluded. Unallocated cash additionally subtracts approved earmarks. Missing rates or balances may leave a partial subtotal.
5. Choose Sync now on a second device to read and validate the latest encrypted revision immediately. It keeps the current reporting date and filters. It does not post, backfill, refresh prices or write to the server. If offline, the existing view stays open. Finish pending edits before retrying.

A dash marks a column that does not apply to the instrument. Unknown means a required input is missing. Review units and purchase cost for performance, dated FX for conversions, and essential budget amounts for reserves. Current position rows in reports use the same as-of calculation as the dashboard, including statements before the reporting period.

## Accounting and price limits

A balance is an opening snapshot. Later postings adjust it until superseded by a new snapshot. For same-day changes, entry creation order matters. Retained closed accounts contribute to worth until their balances are cleared. Restricted deposits contribute to worth but are excluded from available cash. Available credit is subtracted from the credit limit to calculate outstanding debt. Currency grouping is a reporting convention. A blank value is unknown.

Manual quote refresh uses FXRatesAPI with Frankfurter fallback, MFAPI for fund values, Upstox historical equity candles and Gold API for indicative metal value. Requests expose network metadata and may include a public security identifier. They exclude personal identifiers, balances, positions and workbook contents. Updates depend on provider availability, browser access, market dates and mapping quality. These are dated observations, not guaranteed streaming prices. Upstox v2 may need replacement. Check the source and date and use manual valuations where necessary. Unmatched funds require a verified scheme code. Cost basis alone does not establish past performance.

## Provisioning and recovery

Before touching a live database, encrypt a consistent backup, restore it in an isolated environment and verify schema, ownership and row counts. Apply finance-cloud.sql once using an authorized database administrator. The separate private installation SQL selects exactly one confirmed auth user by email digest and inserts an encrypted opening envelope. Never commit that SQL, the workbook or recovery material. A second installation fails to protect saved changes. Confirm access using a separate test account before relying on the installation. Roll back the UI independently and preserve any initialized table.

The browser reads public.finance_vaults by owner UUID. RLS also checks the authenticated email digest. A digest is pseudonymous. Account email changes require administrator-assisted recovery. The browser can update only envelope and revision. Each update filters on the previous revision and increments it by one. Ciphertext uses AES-GCM with owner digest, vault tag and revision as associated data. Existing password and offline recovery wrappers protect a random data key. Protect the key separately from backups. A compromised browser or deployed script can read unlocked values.

Visible unlocked sessions poll every 20 seconds and recheck after returning to the tab or reconnecting. Separate record edits merge and conflicting edits require a choice. Closing a conflict dialog abandons the pending edit. Server downtime prevents synced saves. The database holds one current envelope. Maintain encrypted database backups independently. Password recovery does not undo record changes. Restore a backup in isolation first and compare revisions before administrative recovery.

## Engineering practice

Run npm test. tests/wallet.cjs checks calculations, concurrent changes and PostgreSQL access policies. tests/wallet-web.cjs uses synthetic browser data and a simulated authenticated service. Neither proves production provisioning.

Exercise: race two updates against the same revision in a disposable database. Assert that only one succeeds, then test a merge after a month closes. Interview questions: Why check both the user ID and the email digest? What does compare-and-swap protect that encryption alone cannot? How would you test recovery without exposing real data?


## Trusted browsers

Pairing stores a non-exportable Web Crypto key in a separate IndexedDB database scoped by verified user ID, email digest and vault tag. Reveal first checks the authenticated account and obtains the RLS-protected envelope. An existing login wrapper change invalidates the saved pairing. Trust persists across logout, while viewing requires the authorized session. A shared browser profile, malicious same-origin script or compromised device can expose unlocked information. Avoid trust on shared machines. Forget the browser before transferring a device. Clearing site storage removes pairing and may erase legacy local data.

The browser never writes to the remote envelope during pairing, masking, reading or forgetting. Existing encryption wrappers are preserved on subsequent explicit saves. For testing, compare synthetic envelope bytes before and after trusted reveal and test access after switching accounts.
