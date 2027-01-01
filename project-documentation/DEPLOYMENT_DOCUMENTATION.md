# Deployment Documentation

## Projects

- Frontend: `ujjain-pooja-frontend` (Vite + React SPA)
- Backend: `ujjain-pooja-backend` (Express + MongoDB API)

## Build Commands

Frontend:
- `npm run dev` — `vite --port=3000 --host=0.0.0.0`
- `npm run build` — `vite build`
- `npm run build:prerender` — `vite build && node scripts/prerender.mjs`
- `npm run preview` — `vite preview`
- `npm run lint` — `tsc --noEmit`
- `npm test` — `node --import tsx --test "src/utils/*.test.ts" "src/auth/*.test.ts"`

Backend:
- `npm start` — `node server.js`
- `npm run dev` — `node --watch server.js`
- `npm run seed` — `node src/utils/seed.js`
- `npm run seed:content` — `node src/utils/seedContent.js`
- `npm run check` — `node --check server.js && node --check src/app.js`

## Start Commands

- Backend: `node server.js` (reads `.env.${NODE_ENV}` then `.env`)
- Frontend dev: `vite --port=3000 --host=0.0.0.0`
- Frontend prod: `vite preview` (serves `dist/`)

## Node Requirements

- Frontend engines: `^20.19.0 || >=22.12.0`
- Backend engines: `>=18.18.0`

## Production Deployment Flow (Single-Origin, Backend-Serves-Frontend)

1. Build frontend: `npm run build:prerender` -> produces `dist/`.
2. Backend `app.js` `resolveFrontendDistDir()` auto-detects `../ujjain-pooja-frontend/dist` or `./public-frontend`, or `env.frontendDistDir`.
3. Backend serves `dist/` statically; API (`/api/*`), uploads (`/uploads/*`), and SEO endpoints (`/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/llms-full.txt`, `/rss.xml`) take precedence.
4. SPA fallback: `dist/<path>.html` -> `dist/<path>/index.html` -> `dist/index.html`.
5. Backend listens on `env.port` (default 5000).
6. SEO job worker starts on boot; graceful shutdown on SIGINT/SIGTERM.

## Hosting (inferred, not configured in code)

- Frontend hosting: not configured in code (Vite build output; deploy dist to static host or let backend serve it).
- Backend hosting: not configured (Node.js server; any Node host).
- Database: MongoDB (MONGODB_URI); Atlas required for vector search.
- Domain/DNS/SSL: not in codebase; `SITE_URL`/`FRONTEND_URL` env controls canonical.

## Environment Variables (Production)

Required: `MONGODB_URI`, `JWT_SECRET`.
Conditional: `CASHFREE_APP_ID/SECRET/WEBHOOK_SECRET`, `GEMINI_API_KEY`, `SMTP_HOST/USER/PASS`, `FRONTEND_URL`, `NODE_ENV=production`.

`env.js` throws if `MONGODB_URI` or `JWT_SECRET` missing in production.

## CI/CD

- `.github/` folder exists in both frontend and backend (not audited for workflows).
- No GitHub Actions workflow files confirmed in this audit.

## Logging / Monitoring

- `morgan('dev')` in non-prod only.
- Console logs in `server.js` / `db.js`.
- No structured logging, APM, or error tracking (Sentry) confirmed.

## Backup

- No backup configuration confirmed in codebase.
- MongoDB Atlas backups (if using Atlas) managed externally.

## Env Mismatches (Dev vs Prod)

| Item | Dev | Prod |
|------|-----|------|
| MONGODB_URI | mongodb://127.0.0.1:27017/poojan | Required (Atlas) |
| JWT_SECRET | dev default (insecure) | Required, strong |
| CASHFREE_ENVIRONMENT | SANDBOX | PRODUCTION (if live) |
| NODE_ENV | development | production |
| Frontend port | 3000 | host-dependent |
| Backend port | 5000 | host-dependent |
| autoIndex | true | false (migration needed) |
| morgan logging | on | off |
| 500 error details | exposed | masked |

## Recommendations

- Add GitHub Actions CI (lint + build + test) for both projects.
- Add production index migration script (autoIndex off).
- Add structured logging + error tracking.
- Configure backups for MongoDB.
- Set `FRONTEND_URL` to production domain for CORS.
- Use cloud storage for uploads in multi-instance prod.
