# UPSC Mission 2028

Open upsc.html from the same HTTP origin as Technical Plan. The hash tabs are bookmarkable. Home reads both tracks and shows conflicts, the shared agenda and capacity. UPSC reads only its planning store. For the personal Technical ceiling and approved workplace time open Technical Plan → Study log → Capacity. Workplace sessions are excluded from UPSC analytics, revision and exports. No UPSC action writes to a Technical store. Keep the same hostname and port to see existing local data.

## First use

1. In Overview open Preferences to review your work pattern, trial review, weekly ceilings, subscription dates and eligibility. No 2027 attempt is scheduled. The 2029 interview window belongs to the 2028 attempt. No second attempt is scheduled.
2. Open Roadmap for exit criteria. Select a month in the chart, then a day, or use the planner's week view. All dates use Indian calendar days. Rest, buffer and examination days have no routine study. Log time once against an activity, a practice entry or a separate session. Minutes on an existing activity are cumulative. Workplace time is separate. Do not duplicate certification work already logged as core Technical time.
3. In Curriculum open a module and select a leaf. Record the Notewise reference and application evidence. Mark first pass only after recall and practice. Lecture and planner completions never check off the syllabus. Use Revision to update the next date after recall. Only topic evidence contributes to the first-pass counter. PYQs and Tests uses configurable per-paper penalties. A blank is worth zero.
4. Keep the general English subscription and optional access separate. Review Sociology after four to six weeks, confirm lawful access and avoid automatic renewal. Record actual classes individually or import UTF-8 CSV using the displayed header. Use one line per class, stable IDs and subject codes from the import window. Repeated IDs are skipped. Selected video effort includes pauses, reading and practice. Use HTTPS links to private answers, never upload personal files to the static site.
5. Use Overview → Export records for a private JSON snapshot including configuration history. The Technical export remains separate. Use Technical Plan → Study log → Capacity → Export capacity for a private backup of the weekly ceiling and workplace records. Keep exports out of Git. This version has no automated UPSC restore interface.

## Calendar and workload

The [2026 notice](https://upsc.gov.in/uploads/2026/05/Civil-Services-Preliminary-Examination-2026-Notice-E.pdf) supplies the baseline. Check the [calendar](https://www.upsc.gov.in/examination-calendar/) and applicable notice again. The [mapping report](MISSION-COVERAGE.md) uses local clause aliases. Estimates never become official automatically.

Open Exam Cycle, choose an event and retain its estimate. To switch to an official date, enter the date, the specific UPSC notice URL and verification confirmation. Enter a reason and preview. Close to cancel or apply explicitly. Clear the official date to fall back to the estimate. The app records the verification timestamp and retains prior configurations. Logged task snapshots retain the original date and description. Current plans are derived from the last approved configuration. No external bookings, leave requests or messages are created.

| Milestone | Initial planning basis |
|---|---|
| GS, Essay and Sociology audit | 31 Dec 2027 internal target |
| Application check | 1 Feb 2028 reminder, deadline unverified |
| Residual closure | 5 Feb 2028, Prelims minus 113 days |
| Prelims transition | 6 Feb, minus 112 days |
| Intensive mocks | 5 Mar, minus 84 days |
| Final revision | 30 Apr, minus 28 days |
| Prelims | 28 May 2028 estimated |
| Mains preparation | 29 May to 17 Aug, 81 days including rest days |
| Mains begins | 18 Aug 2028 estimated |

The first 2027 study week starts 4 January. The first two weeks use 12 UPSC and 2.5 personal Technical hours. Eight buffer weeks are reserved. The 792-hour target covers 415 GS and Essay, 180 Sociology, 66 press, 44 CSAT, 43 recall and 44 test hours. The optional split of 105 and 75 hours is a planning choice. The default daily distribution leaves 20 hours outside available blocks. Deferred work remains on its original activity. Review carry-over before starting a new primary subject. Prerequisites are advisory. A capacity warning never marks a topic complete.

Use Planner → Change on-call week for a Monday-based override. Busy caps study at 9 and 2 hours. Critical permits only recall up to the configured 0–2 hours. Sunday rest is movable by explicit choice. The long-block ceiling can be lowered. No catch-up hours are booked. Check Analytics for effort and a four-week projection. The 2028 ceiling is a scenario without leave. Protect 16 weeks for Prelims, then start Mains immediately. Confirm the interview shortlist in Preferences to enable personality topics.

## Storage and operations

Local use needs no SQL. IndexedDB uses the existing items/history adapter under arjuna-mission. Cloud use shares Supabase Auth, version checks and Realtime. Before any live change, take a verified private database backup and export the Technical records. Apply mission.sql once after certifications.sql and learning.sql. Only mission_records is added. The migration reuses cert_version. Check owner isolation and both tracks in a staging copy first. To roll back, revert the client and run mission-down.sql once. It removes publication membership and archives the table without deleting records. Restore by renaming the archive, granting select, insert and update to authenticated and restoring publication membership. Do not rerun the create script over an archive.

The public study taxonomy is a build-free, version-controlled seed. Rebuild with `python data/mission.py ../UPSC_Mission_2028_Codex_Master_Prompt.md` and `node tests/mission.cjs --report`. Keep the source prompt private. Topic IDs use subject, module and leaf positions. Migrate keys before changing ordering. Run `npm test`. The PostgreSQL test upgrades an isolated populated fixture and checks rollback. Playwright uses local routes with synthetic data and a simulated official date. No live database, login or deployment is involved.
