# Phase 2 Changes (Fix & Improve) — Implemented & Verified

> Phase 1 corrections first (evidence from runtime smoke tests supersedes Phase 1 text):
> 1. **Backend could not start at all** (Phase 1 only ran `node --check`): (a) `zod` imported by `seoValidators.js` but missing from backend deps; (b) `adminSeoRoutes.js` imported a non-existent `validate` export from `middleware/validate.js`; (c) `chatService.js` imported non-existent `serviceUnavailable` from `utils/ApiError.js`. All fixed (below); systematic import/export audit now reports 0 problems.
> 2. Booking-create and payment routes **did** already have validators (Phase 1 overstated this). Real gaps were puja/category PUT and all pandit writes — now fixed.

## Backend fixes
- `src/utils/ApiError.js`: added `serviceUnavailable` (503).
- `src/middleware/validate.js`: added zod-schema `validate(schema)` factory (parses body, applies defaults, VALIDATION_ERROR envelope).
- `package.json` + lock: added `zod ^4.6.7` (installed; `npm install` run).
- `src/config/env.js`: loads `.env.<NODE_ENV>` before `.env` (host sets NODE_ENV=production → `.env.production` applies; real host env vars still win).
- `src/validators/commonValidators.js`: added `pujaUpdateValidators`, `categoryUpdateValidators`, `panditValidators`, `panditUpdateValidators`; wired into `pujaRoutes` PUT, `categoryRoutes` PUT, `panditRoutes` POST/PUT (after multer).
- `src/services/emailService.js`: `sendBookingConfirmationEmail` now HTML-escapes all user/booking fields.
- `src/utils/seedContent.js` + `seedContentData.json` (new): idempotent `npm run seed:content` upserts 7 categories + 18 pujas (generated from frontend static catalogue, modeConfig defaulted via `getDefaultModeConfig`) by slug. Validated 25/25 docs against Mongoose schemas offline. **Not executed against a live DB in this session (no MongoDB available) — operator runs it against the target Atlas/local DB.**

## Frontend fixes
- Auth unification: `UserAuthContext`/`AdminAuthContext` rewritten backend-first. When `VITE_API_BASE_URL` is configured, login/signup (multipart avatar File)/OTP verify+resend/profile (multipart)/change-password all call backend APIs; session restores via `GET /auth/me` using the httpOnly cookie (JWT is no longer persisted to localStorage by the new code); logout calls backend. Legacy local demo auth remains **only** as offline-preview fallback when no backend URL is configured. Guard components wait for restore (`authLoading`) instead of flashing redirects.
- Callers updated to async: user/admin login, signup (captures avatar `File`), verify-email, profile (avatar File + `resolveUploadUrl` display), change-password (min 8 chars to match backend strong-password rule). Demo-credential helper boxes render only in preview mode.
- Forgot/Reset password pages wired to real backend endpoints (reset reads `?token=`); removed "simulated/demo" flows in backend mode.
- `/puja/:slug` now redirects (replace) to canonical `/pujas/:slug` (`PujaAliasRedirect` in `App.tsx`).
- Tests repaired: 9 `*.test.ts` files now import `../../../ujjain-pooja-backend/src/...`; added `npm test` (`node --import tsx --test`). Fixed real divergence found by tests: frontend `validateKundliBirthDate` used local-time "today", backend UTC — frontend aligned to UTC (`kundliRules.ts`).
- `.env.example` (tracked): local-dev values, unused `GEMINI_API_KEY`/`APP_URL` removed. `.env`/`.env.production` (gitignored, local files): frontend prod now `VITE_API_BASE_URL=/api/v1`, `VITE_SITE_URL=https://ujjayini-pooja.sosapient.in`, secret vars removed; backend prod template now `NODE_ENV=production`, canonical URLs, `CASHFREE_ENVIRONMENT=PRODUCTION`, **all secrets blanked** for host secret-manager injection. No secret values were printed in docs/chat. Operator must still inject real secrets (Mongo URI, JWT secret, Cashfree, SMTP, AI keys) in the host — templates intentionally contain none.

## Verification (executed)
- Frontend: `npm run lint` exit 0; `npm test` **106/106 pass**; `npm run build` exit 0 (main chunk ~757kB warning pre-existing).
- Backend: `node --check` all files pass; import/export audit 0 problems; live smoke (ephemeral port, no DB): `GET /api/v1/health` 200, unauthenticated pandit/puja-PUT 401, empty login body 400 VALIDATION_ERROR, unknown route 404 ROUTE_NOT_FOUND.
- Zod SEO schemas parse/reject correctly (sample redirect + settings schemas).
- `npm audit`: frontend 0 vulnerabilities; backend 3 (critical mongodb driver via mongoose 8, high nodemailer) — fixes require breaking majors (mongoose 9 / nodemailer 11), **deferred to Phase 4** with testing; not force-upgraded.

## Residual / next (not done in Phase 2)
- Catalogue/bookings/users ADMIN pages (pujas, categories, pandits, bookings, users, dashboard) still use the local DataStore in preview mode; in backend mode auth is real but those lists remain local-seeded until migrated page-by-page to existing `poojanApi` services (Phase 2b/3). Public puja pages likewise read local static/store; seeded Mongo content now powers backend sitemap/RAG instead of being empty.
- No live MongoDB/Cashfree/SMTP/AI credentials were available to test end-to-end authenticated flows; run `seed:content` + a real login smoke after injecting host secrets.
- Phase 3 (SEO/prerender/single robots-sitemap owner), Phase 4 (full runtime/a11y/audit testing), Phase 5 (hosting config, backups, monitoring) not started.
