# Project Arjuna

Home, Technical Plan, UPSC and Financials are static HTML entry points compatible with GitHub Pages under /Project-Arjuna/. Technical Plan contains DevOps SkillForge 2027. UPSC Mission 2028 includes a backward planner and shares Technical capacity on Home. [Finance](docs/FINANCE.md) adds encrypted vaults, a daily wallet, planning and reports to Personal Mission Control. See [Mission setup and use](docs/MISSION.md). No APK, private API server or frontend build is needed.

## Start locally

Run `docker compose up --build` and visit http://localhost:8080/technical.html or run `python -m http.server 8080 --bind 127.0.0.1` from the repository root. Use a stable origin, since local data belongs to that browser, hostname and port. Avoid file URLs. The container serves only the web assets. It does not run a database.

With blank config.js, IndexedDB stores edits on this device. This is an unauthenticated workspace. Export JSON from Technical Plan → Import / export before switching devices, clearing site storage or enabling cloud sync.

## Enable sign-in and shared data

The deployed study workspace is already configured. Select Sign in → Create account on Home or either study page. Use the email on your Supabase team with the [default mail service](https://supabase.com/docs/guides/auth/auth-smtp). Open the confirmation link in the same browser. If you already registered, use Sign in. The Supabase dashboard account and app account are separate. Finance keeps local profiles separate. [Synced Finance](docs/WALLET.md) requires private provisioning.

For a new installation only

1. Use a dedicated Supabase project. Verify a backup, then apply database.sql, certifications.sql, learning.sql and mission.sql once in that order. It expects Supabase Auth roles and the supabase_realtime publication.
2. In Authentication enable email/password, email confirmation, at least 12-character passwords and appropriate rate limits. Set the site URL and allow the exact recovery/confirmation URLs, e.g. https://YOUR-ACCOUNT.github.io/Project-Arjuna/technical.html and http://localhost:8080/technical.html. Open email links in the initiating browser for PKCE.
3. Set url and publishableKey in config.js to the project URL and browser publishable key. Never supply secret keys. Rebuild the local container after edits. When ready, serve the four pages, scripts, stylesheet and assets folder from the configured Pages branch root. The previous site used gh-pages.
4. Create and confirm an account. Sign in on each device with that account. Signed-out browsers start in local mode. Cloud workspaces are separate. Nothing automatically uploads local progress. To copy eligible roadmap milestones, export JSON locally and preview the import after signing in. Other module exports and past revisions are separate. Sign out to return to local study data. Reload previously open tabs after switching workspaces. Confirm that the indicator says Live on both devices. Try the checks in docs/TESTING.md before relying on sync.
5. For personal use, disable additional signups after registration. Keep independent backups. See docs/SECURITY.md for isolation, shared-origin risks and recovery limits.

## Use the roadmap

Click any month to filter, or switch among Year, Quarter, Month and Week. Week uses a date inside the desired week. Click a milestone in Timeline or Board to edit it. Priority P0 is mandatory, P1 a target and P2 a stretch. Select History to inspect saved versions. Concurrent edits require manual review. Work on different milestones can proceed independently.

JSON exports contain current records and evidence. Import validates records, previews counts and skips saved IDs. CSV is for analysis. This version does not import legacy Project Arjuna browser or Firebase data. Preserve previous exports separately.

See docs/PROGRESS.md for release limits and docs/ARCHITECTURE.md for engineering exercises.

## Certification Center

Open Technical Plan → Certifications or technical.html#certifications. CKA starts planned. Other entries stay in the catalog until selected. The year selector controls annual totals. Use Only year to narrow the catalog. Select Customize to change a scenario, which only previews workload. Open a credential to edit it, define objectives, link shared activities, record attempts or manage certification costs. The color key is paired with text and timeline markers.

For an existing Supabase installation, run certifications.sql once after the original database.sql. Keep existing tables intact. For local mode there is no setup. Preserve a private copy of certification exports. See docs/API.md.

### Free-tier CI

Run npm ci --ignore-scripts --no-audit, npx playwright install chromium and npm test. These are test dependencies only. The site remains build-free. See docs/TESTING.md for optional Edge and private Actions setup. The workflow has no deployment or cloud login step.

## SkillForge curriculum v1

Open Technical Plan for charts, curriculum, skills, study time, labs and exam mapping. Review the [light](docs/skillforge-light.png) and [dark](docs/skillforge-dark.png) previews. See [User guide](docs/USER_GUIDE.md) and [deployment](docs/DEPLOYMENT.md). For an existing cloud installation apply learning.sql once after certifications.sql. Local browsing needs no migration. Publish the new runtime files including learning.js, workspace.css, curriculum.js, syllabus.js, alignment.js and assets/logos. Technology marks are bundled from [Devicon](https://github.com/devicons/devicon) under the [included license](assets/logos/LICENSE).

## Recruiter highlights

Open Technical Plan and choose Portfolio. Select the completed work you want to share, review each title and description, and download selected.json for the separate portfolio. Keep the file and résumé outside this repository.

For optional cloud publishing, apply portfolio.sql to the same Supabase project and sign in. Publishing replaces the entire public selection. Anyone with the handle can read it. Removing it stops future cloud reads but cannot recall downloads or remove a separately hosted PDF.
