FROM nginx:1.28-alpine
COPY finance.css finance-cloud.js finance-quotes.js finance-model.js finance-planning.js finance-schema.js finance-vault.js finance-files.js finance.js mission.js mission-seed.js mission-model.js mission.css index.html technical.html upsc.html financials.html styles.css app.js roadmap.js config.js store.js forge.js cert-model.js cert-center.js curriculum.js syllabus.js alignment.js learning.js portfolio.js workspace.css /usr/share/nginx/html/
COPY docs/MISSION-COVERAGE.md /usr/share/nginx/html/docs/
COPY assets/logos/ /usr/share/nginx/html/assets/logos/
COPY assets/img/ /usr/share/nginx/html/assets/img/
