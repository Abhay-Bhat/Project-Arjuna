# Project Arjuna — Claude Instructions

## Git workflow
- After completing any set of changes: commit, push, merge to main, and delete the remote branch — all automatically, no confirmation needed.
- Always develop on the designated feature branch (`claude/…`).
- Use squash merge when merging PRs.
- Delete the remote branch after merging: `git push origin --delete <branch>`.
- Bump the `?v=N` cache-busting query string on any CSS/JS file you touch.
- After merging to main, push main to gh-pages: `git push origin main:gh-pages`.
## Static website

- Keep the four HTML entry points, shared app.js and styles.css build-free.
- Use relative paths for GitHub Pages and verify all links at mobile and desktop widths.
- Keep private records out of published files.
