# Deployment
For local HTTP use python -m http.server 8080 --bind 127.0.0.1 or docker compose up --build. Open http://127.0.0.1:8080/technical.html. Keep the same origin to retain local data. GitHub Pages uses relative paths. Include every runtime JS and CSS file and assets directory. No server build is required. Use only non-sensitive public data in the published tree.

For hosted accounts apply database.sql, certifications.sql and learning.sql in that order once. Existing projects with the first two applied need only learning.sql. Configure the publishable project key and redirects in the README. The CI workflow only verifies changes. Publishing and hosted migrations are separate operations.
