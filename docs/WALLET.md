# Daily wallet and synced Finance

## First use

1. Sign in with the assigned dashboard account. On Financials choose **Reveal portfolio**. The hosted page only offers synced Finance. Legacy device-only profiles remain in their original browser storage.
2. On a new browser use the existing Finance password if one was previously set, or select the offline recovery key. No new password is created. On a private device, select **Trust this browser** to skip further pairing. In Settings choose **Forget this browser** to remove its saved key and lock Finance. Keep the recovery key offline.
3. Accounts shows bank, cash, card and loan balances. Choose a card to review it. Use + Transaction for movements and the period controls for spending, cash flow and the balance trend. The trend excludes investments. Investments groups holdings by type and charts known positive values. Plans & suggestions connects cash, goals and budgets. More tools opens the detailed registers. Mask hides figures and Lock vault closes Finance.
4. Use **Daily wallet** to post income, expenses and transfers. Choose the paying account and date. Confirm recurring occurrences after checking the amount. Record both sides of investment trades using the holding link. Link borrowing to a Loan and lending to an Other asset receivable in the same currency to update both balances. Unlinked payments affect cash only.
5. Review categories and trends, then close reconciled months. Reopen before correcting transactions. Review budget essentials before using reserve suggestions. A suggested allocation needs confirmation.
6. Excel exports contain readable active records. Protect the exported file. They exclude prior versions and attachments. Deleting a record removes it from current totals. Historical copies and backups may still contain it.

## Record once, review everywhere

Use **+ Transaction** to create one record. Review the affected accounts, net worth and unallocated funds before approving. Transfers and card repayments include both accounts in the same record. For conversions, enter the actual amount received. Fees affect the paying account and spending. Refunds and reimbursements reduce spending in the chosen category. Choose the original expense category for a matching offset. The donut shows positive net expenses and lists categories with net credits separately.

Daily wallet shows current balances through the reporting date. Its date range filters transactions and cash flow, while balances include earlier activity. Use **History & imports** for the complete register, including planned items. Change or delete the original payment there or in Daily wallet. Deleting a payment moves it to Trash. Restore it there to include it again. A planned payment starts affecting balances when posted. Editing a recurring payment changes only that occurrence unless you select the option to update future payments.

Possible duplicates are grouped by paying account, date, flow, normalized description, amount and destination. Compare them in Daily wallet before removing anything. Distinct purchases can have identical descriptions. Existing matches remain counted until reviewed. A repeated external statement reference on the same account is blocked. Use Sync now to load edits from another device.

Enter a confirmed starting statement for each linked account, loan or receivable. A later statement supersedes earlier activity for that instrument. Do not re-enter a transfer as another income or expense. Investment purchases and redemptions need an explicit holding link and units. Unlinked movements do not infer an asset or invent a value. Budgets stay as targets. The monthly budget left is derived from posted spending. Missing conversion rates leave the remainder unknown.

## Resolve missing or unexpected values

1. In Accounts or Investments, expand Action items. Check the date beside Show totals as of. Choose Enter balance beside the instrument. The form shows the value currently used across Finance.
2. Enter the statement total in the instrument currency and its date. For EPF and PPF, contributions are a separate input. Use the checkbox only when the contribution figure matches the statement closing balance. Leaving the new balance blank keeps the existing valuation. Enter zero only for a confirmed zero.
3. Review the effective value and date before approving. An earlier statement remains historical if a newer valuation exists. A same-date revision replaces the valuation used for that day and preserves its previous version in history. Include already posted transactions when replacing the balance. Later postings adjust the new total.
4. For manual allocations, open a spendable account and confirm under More options that the money is available now. Leave it unchecked if uncertain. Saved restrictions still apply. Unallocated cash additionally subtracts approved earmarks. Missing rates or balances may leave a partial subtotal.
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

## Moving money into investments

Choose + Transaction and Transfer. Select the payment account and receiving deposit. Enter a dated opening balance first, using zero only for an empty deposit. New payments count once after that statement. A later statement supersedes earlier postings. For deposits with contractual maturity values, review the terms separately.

Selecting shares or a fund in the quick transfer form opens Investment purchase. Enter the units bought and use an account in the holding currency. Holdings use their saved price. Market value may differ from purchase cost. A pending transaction has no effect until posted.

An unused credit card has zero outstanding debt. Enter zero in the debt field, or enter the entire limit as available credit. The limit itself is never an asset.

## Reading Investments

Expand a type to see its holdings. The heading subtotal uses the dashboard currency. Each row uses the holding currency and shows its converted current value when different. Choose a current value to record a statement or use Refresh prices for supported instruments. An old or unavailable quote needs review.

Invested cost for shares and funds starts with the original invested amount. Purchases add cost and fees. Sales remove the specified disposed cost or, if omitted, the proportional weighted average cost. Gold uses its recorded purchase cost. Fixed deposits use principal. For EPF and PPF, Add cost opens the optional total paid in before tracked transfers. Exclude interest and payments already recorded as transfers. A closing balance alone cannot establish this figure.

Gain equals current value less remaining invested cost. Return divides that gain by positive invested cost. This is a simple unrealized percentage, excluding distributions, realized proceeds and tax. It is not annualized. Portfolio gains and return use only positions with both values in the reporting currency, at the same reporting exchange rate. The coverage count indicates how many are included. A later balance statement replaces earlier valuations while posted contributions continue to count toward cost.

## Editing and funding

Use the labeled cells in each edit form like a spreadsheet row. More options retains the less common fields. Review changes before approving. In Accounts, open a card, select Edit and choose Delete account, Delete card or Delete loan. Review the list and confirm Move to Trash. The balance leaves current totals. Linked transactions remain in Transactions with the deleted account name. Transfers still affect the other account and investment purchases still affect holdings. Recurring payments pause and goal allocations are released. Under More tools → Trash, restore the account to restore its grouped records and resume schedules. An account retained for history cannot be permanently purged while archived.

In + Transaction, select the paying account. In Category or investment, choose the entry starting with Invest and the holding name. Deposits use Transfer. Stocks, funds and gold use Investment purchase. Use grams for gold of the same purity. Select a different holding for a different purity. Charges and quantities belong on the same transaction. Review the before and after balances.

In Plans & suggestions, set current costs for Property, Marriage, Retirement and Education. Property includes Villa and Land. Retirement includes FI. Approve a target to see an automatic estimate. No allocation is required. Confirmed allocations are shown separately.  Review an earlier goal's target if it was entered in future prices.

Holdings below cost appears only for individual negative unrealized gains. Check the valuation date before relying on an alert.

## Automatic goal estimates and overrides

The read-only estimate uses the selected reporting date, currency and saved exchange rate. It deducts negative balances, reserves approved allocations once, and excludes closed, pledged and explicitly ineligible positions. Restricted positions are excluded except for EPF and PPF, which are used only for retirement. Other unassigned balances cover remaining approved targets proportionally, including goals outside the four headline categories. Surplus above targets stays unassigned. Stale valuations are flagged and included at their last known value. Missing asset values are excluded. Missing debt valuations block the automatic estimate.

Choose Override on a goal to approve a manual amount from an eligible account. That goal then uses only confirmed allocations. Edit the amount or remove its last allocation to return to automatic estimates. Estimates never post transactions or change balances.

Fixed deposit return at maturity is (maturity amount − invested principal including posted top-ups) divided by invested principal, expressed as a percentage over the full term. Confirm updated maturity proceeds after a top-up. Net worth and readiness use the current valuation. Select Needs review in Investments to open the affected holdings and choose a specific correction.

## Home and missing figures

On a trusted private browser, sign in and choose Reveal on the Home Finance card. This reads the encrypted wallet on demand and shows net worth, current month cash flow and approved goal count. Hide, changing tabs, a sign-out or 60 seconds will mask the summary. If this browser is unpaired, open Finance first. Never trust a shared browser.

The five budget and cash flow cards open their missing input when unknown. The surplus shortcut first asks for missing income and then missing outflow. Posted savings and budget remaining use actual transactions. Missing conversion rates open the exchange rate or transaction that needs correction. No amounts are invented.

## Transactions by account

Select a bank, wallet or credit card to see its full history. Choose + Transaction to start with that account selected. Use Edit account or Edit card for the account details. Loans show linked borrowing records and offer Record borrowing with the loan selected.

Transactions defaults to All dates and returns to that view after a save. Selected period shows posted entries in the dashboard date range. Planned and future entries are labeled in the full list. A transfer has one shared record visible from both accounts. Editing or deleting it changes that same record everywhere.
