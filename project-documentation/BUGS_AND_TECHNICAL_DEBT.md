# Bugs & Technical Debt Report

## Convention
- **Verified** = confirmed by reading source code.
- **Suspected** = likely based on code patterns, not exhaustively verified.
- Priority: Critical / High / Medium / Low / Informational.

## Verified Issues

### 1. Frontend backend disabled on localhost (Verified) — Medium
- **File:** `frontend/src/services/apiClient.ts` (`isBackendApiEnabled`)
- **Problem:** `isBackendApiEnabled()` returns false when `VITE_API_BASE_URL` is unset OR points at localhost on a hosted origin. On `localhost` the backend is considered disabled, so static `src/data/` mock data is used instead of the real API.
- **Impact:** Frontend↔backend not connected by default in local dev; UI appears populated via mock data even with empty DB.
- **Fix:** Set `VITE_API_BASE_URL` to the backend URL (e.g. `/api/v1` same-origin or `http://localhost:5000/api/v1`) in local dev `.env`.

### 2. Duplicate auth token storage (Verified) — Low
- **Files:** `frontend/src/services/apiClient.ts` (`getStoredAuthToken`/localStorage), `frontend/src/auth/UserAuthContext.tsx` (httpOnly cookie from backend)
- **Problem:** Backend issues httpOnly cookie; frontend also reads/writes `localStorage`/`sessionStorage` tokens (`poojan_user_jwt`). Dual mechanism can drift.
- **Impact:** Inconsistent auth state; cookie is authoritative server-side but localStorage read client-side.
- **Fix:** Unify on a single mechanism (prefer httpOnly cookie; remove localStorage token storage or keep only as fallback).

### 3. Legacy `sessionService` localStorage demo sessions (Verified) — Low
- **File:** `frontend/src/auth/sessionService.ts`
- **Problem:** `createDemoSession`/`loadSession`/`saveSession` with `ujjain_puja_user_session_v1` localStorage keys. Not wired into `UserAuthContext` (which uses backend). Appears legacy/demonstration.
- **Impact:** Dead/confusing code; potential for stale demo sessions.
- **Fix:** Remove or clearly mark as legacy; ensure `UserAuthContext` is the single source of truth.

### 4. Duplicate payment routes `/create-order` and `/orders` (Verified) — Low
- **File:** `backend/src/routes/paymentRoutes.js` lines 58-75
- **Problem:** Both `POST /create-order` and `POST /orders` map to `createPaymentOrder` with identical middleware.
- **Impact:** Redundant API surface.
- **Fix:** Remove one (keep `/create-order`).

### 5. Duplicate `/api/*` route aliases (Verified) — Low
- **File:** `backend/src/app.js` lines 176-188
- **Problem:** taxi-bookings, cab-bookings, newsletter, homepage, testimonials, seo (admin variants) mounted twice (`/api/v1/*` and `/api/*`).
- **Impact:** Redundant routing; slight maintenance burden.
- **Fix:** Keep canonical `/api/v1/*`; remove `/api/*` aliases unless legacy clients need them.

### 6. JWT dev default secret (Verified) — High (if prod uses default)
- **File:** `backend/src/config/env.js` line 31
- **Problem:** `jwtSecret` defaults to `dev_only_change_this_secret_before_deploy_32chars`. `env.js` only validates presence in prod, not strength.
- **Impact:** If deployed with default, JWT tokens forgeable.
- **Fix:** Enforce strong `JWT_SECRET` in production; fail if using default.

### 7. `autoIndex: false` in production (Verified) — Medium
- **File:** `backend/src/config/db.js` line 7
- **Problem:** Mongoose `autoIndex: !env.isProd`. Production indexes not auto-created.
- **Impact:** Deployments to prod may run without indexes -> slow queries / missing unique constraints until manually migrated.
- **Fix:** Add index migration/seeding step to deploy.

### 8. CSRF SameSite not confirmed (Suspected) — Medium
- **File:** `backend/src/services/tokenService.js` (`setAuthCookie`/`clearAuthCookie`)
- **Problem:** auth cookie SameSite attribute not confirmed (file partially not read in depth).
- **Impact:** Cookie-based auth vulnerable to CSRF if SameSite not Strict/Lax.
- **Fix:** Audit `tokenService.js`; set `SameSite=Strict` (or Lax) + `Secure` in prod.

### 9. File upload type validation not confirmed (Suspected) — Medium
- **File:** `backend/src/middleware/upload.js` (`createImageUploader`)
- **Problem:** Image MIME-type/extension restriction not confirmed in upload middleware.
- **Impact:** Potentially non-image files uploadable to `uploads/`.
- **Fix:** Restrict to image MIME types; validate file header.

### 10. Output encoding for UGC not confirmed (Suspected) — Low
- **Problem:** Testimonials, blog comments, reviews rendered from DB; output encoding/CSP not confirmed.
- **Impact:** XSS risk if user content contains scripts.
- **Fix:** Confirm escaping in frontend; add CSP headers.

## Suspected / Unverified Issues

### 11. Per-page SEO title/meta not exhaustively verified (Suspected) — Medium
- Only `HomePage.tsx` confirmed using `<Seo>` with title/description. Other lazy pages not read in depth.
- **Impact:** Some pages may use default/empty SEO metadata.

### 12. Prerender route coverage not verified (Suspected) — Medium
- `scripts/prerender.mjs` exists; which routes it prerenders not confirmed.
- **Impact:** CSR-only routes may not be crawlable.

### 13. LocalBusiness schema not confirmed rendered (Suspected) — Medium
- `SeoSetting` has address fields but LocalBusiness JSON-LD render not confirmed.

### 14. Bundle size / bundle analyzer absent (Suspected) — Low
- No bundle analyzer in Vite config.
- **Impact:** Cannot track bundle growth.

### 15. No response compression (Suspected) — Low
- `compression` middleware not in package.json.
- **Impact:** Larger HTTP responses.

### 16. Local disk uploads not multi-instance safe (Suspected) — Low
- `multer` disk storage to local `uploads/`.
- **Impact:** Doesn't scale across multiple backend instances without shared storage.

### 17. Placeholder package name (Verified) — Informational
- **File:** `frontend/package.json` name = `react-example`.
- **Impact:** Cosmetic; misleading.

### 18. Lint is typecheck only (Verified) — Informational
- **File:** `frontend/package.json` lint = `tsc --noEmit`; no ESLint.
- **Impact:** No code-style enforcement.

## Summary Table

| # | File | Problem | Verified? | Priority |
|---|------|---------|-----------|----------|
| 1 | apiClient.ts | Backend disabled on localhost | Verified | Medium |
| 2 | apiClient.ts / UserAuthContext | Dual token storage | Verified | Low |
| 3 | sessionService.ts | Legacy demo sessions | Verified | Low |
| 4 | paymentRoutes.js | Duplicate /create-order + /orders | Verified | Low |
| 5 | app.js | Duplicate /api/* aliases | Verified | Low |
| 6 | env.js | JWT dev default secret | Verified | High |
| 7 | db.js | autoIndex off in prod | Verified | Medium |
| 8 | tokenService.js | CSRF SameSite unconfirmed | Suspected | Medium |
| 9 | upload.js | File type validation unconfirmed | Suspected | Medium |
| 10 | UGC rendering | Output encoding unconfirmed | Suspected | Low |
| 11 | Pages | Per-page SEO unconfirmed | Suspected | Medium |
| 12 | prerender.mjs | Route coverage unconfirmed | Suspected | Medium |
| 13 | SEO | LocalBusiness schema unconfirmed | Suspected | Medium |
| 14 | vite.config.ts | No bundle analyzer | Suspected | Low |
| 15 | app.js | No compression middleware | Suspected | Low |
| 16 | upload.js | Local disk storage | Suspected | Low |
| 17 | package.json | Placeholder name | Verified | Informational |
| 18 | package.json | Lint typecheck only | Verified | Informational |
