# Production Runbook (Phase 5)

Single-origin deployment: one Express process serves the built frontend (with
prerendered route shells), `/api/*`, `/uploads/*`, and the dynamic SEO
endpoints (`/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/llms-full.txt`,
`/rss.xml`). No separate frontend host or rewrite rules are required.

## Prerequisites (operator-provided, never commit these)
Set real values via host secret manager or `ujjain-pooja-backend/.env.production`
(gitignored; template has secrets blanked):
`MONGODB_URI` (Atlas), `JWT_SECRET` (≥32 random chars), `SEED_ADMIN_*`
(first deploy only), `SMTP_*` (real mail server — OTP/reset/booking mail),
`CASHFREE_APP_ID/SECRET_KEY/WEBHOOK_SECRET` + `CASHFREE_ENVIRONMENT=PRODUCTION`,
`GEMINI_API_KEY` or `OPENAI_API_KEY` (+ `AI_PROVIDER`), optional GSC/Bing keys.
Non-secret canonical values are already set: `FRONTEND_URL/SITE_URL/BACKEND_URL/
PUBLIC_BASE_URL=https://ujjayini-pooja.sosapient.in`, `NODE_ENV=production`.

**Rotate every secret that ever existed in a shared `.env` file.**

## Deploy (Docker, recommended)
```bash
# from project root (parent of both sub-projects)
docker compose up -d --build
docker compose exec web npm run seed:content   # first deploy: 7 categories + 18 pujas
docker compose exec web npm run seed           # first deploy: admin from SEED_ADMIN_*
curl -fsS http://localhost:5000/api/v1/health  # expect {"status":"ok",...}
```
Front the container with your TLS reverse proxy / load balancer terminating
HTTPS for ujjayini-pooja.sosapient.in → port 5000. Uploads persist in the `uploads` volume;
back it up with the database (or migrate `UPLOAD_DIR` to object storage later).

## Deploy (bare metal)
```bash
# frontend
cd ujjain-pooja-frontend && npm ci && npm run build:prerender
# backend (serves ../ujjain-pooja-frontend/dist automatically, or set FRONTEND_DIST_DIR)
cd ../ujjain-pooja-backend && npm ci --omit=dev && NODE_ENV=production npm start
npm run seed:content && npm run seed   # first deploy only
```

## Atlas prerequisites (one-time)
- Create the Vector Search index on `chatknowledges` from
  `ujjain-pooja-backend/docs/atlas-vector-search-index.json`
  (numDimensions must match the embedding model: 3072 Gemini / 1536 OpenAI).
- Enable scheduled backups / cloud snapshots; test a restore before launch.
- Database user scoped to this app's database only.

## Backups & restore
- Mongo: `mongodump --uri "$MONGODB_URI" --out backup-$(date +%F)` (or Atlas
  snapshots). Restore: `mongorestore --uri "$MONGODB_URI" backup-YYYY-MM-DD`.
- Uploads: snapshot the `uploads` Docker volume / `UPLOAD_DIR` directory.
- Keep backups encrypted and off-host; verify a restore quarterly.

## Monitoring & operations
- Liveness: `GET /api/v1/health` (wired as Docker HEALTHCHECK).
- Logs: stdout (morgan in non-prod; add log shipping at host level). Email
  failures log `[EMAIL] send failed ...` without failing requests.
- SEO admin (`/admin/website-seo`): sync URLs, submit sitemap to GSC/Bing
  when those credentials are configured; statuses are shown honestly.
- Chatbot without AI keys returns `AI_NOT_CONFIGURED` — set keys before
  enabling the widget in production.

## Known deferred items
- `npm audit` (backend): critical mongodb-driver (via mongoose 8) + high
  nodemailer advisories; fixes are breaking majors (mongoose 9,
  nodemailer 11) — upgrade with full regression testing (Phase 4 follow-up).
- Legal pages still contain "sample/demo" template wording — replace with
  legally reviewed Privacy/Terms/Cancellation/Booking policies before launch.
- Admin catalogue pages (pujas/pandits/bookings/users) still partly use the
  browser-local store in preview mode; migrate each to its existing API
  service and re-test before relying on them for live operations.
