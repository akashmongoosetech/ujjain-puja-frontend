# Improvement Roadmap

Based on the Phase 1 audit. Order: stabilize & secure first, then SEO/AEO/GEO, then testing, then production readiness.

## Phase 2 — Fix & Improve (Stabilize & Secure)

1. **JWT secret enforcement** (`backend/src/config/env.js`) — fail in prod if `JWT_SECRET` is the dev default. (High)
2. **Unify auth token mechanism** — remove localStorage token storage; rely on httpOnly cookie (`apiClient.ts`, `UserAuthContext.tsx`). (Low)
3. **Remove legacy `sessionService` demo sessions** or mark clearly. (Low)
4. **Dedup payment routes** — remove `POST /orders` duplicate (`paymentRoutes.js`). (Low)
5. **Dedup `/api/*` aliases** — keep canonical `/api/v1/*`. (Low)
6. **Add production index migration** — Mongoose `autoIndex: false` in prod needs a seed/migrate step. (Medium)
7. **Confirm/set cookie SameSite=Strict + Secure** in `tokenService.js`. (Medium)
8. **Confirm image MIME-type restriction** in `createImageUploader`. (Medium)
9. **Add ESLint** alongside `tsc --noEmit`; rename placeholder package `react-example`. (Informational/Low)
10. **Set `VITE_API_BASE_URL`** for local dev so frontend connects to backend. (Medium)

## Phase 3 — SEO, AEO, GEO & LLM Optimization

1. **Confirm prerender covers all public routes** (`scripts/prerender.mjs`); add missing routes. (Medium)
2. **Add LocalBusiness JSON-LD** using `SeoSetting` address/phone. (Medium)
3. **Add FAQ schema** for /faqs, Puja.faqs[], ChatbotSettings.publicFaqs. (Medium)
4. **Add HowTo schema** for booking flow and kundli flow. (Medium)
5. **Add BlogPosting / Article schema** for blogs. (Medium)
6. **Add BreadcrumbList schema** (Breadcrumbs component exists). (Low)
7. **Add Product schema** for puja packages/pricing. (Low)
8. **Add Person author schema** for blogs and pandits. (Low)
9. **Populate `SeoSetting`** logoUrl, twitterHandle, verifiedStreetAddress, verifiedPostalCode, contactPhone. (Medium)
10. **Verify per-page `<Seo>` title/meta** on all lazy pages. (Medium)
11. **Optimize og:image** asset (timestamped URL may 404 in prod); add image alt/secure_url. (Low)
12. **Confirm llms.txt / llms-full.txt content completeness**. (Low)

## Phase 4 — Testing & Verification

1. **Frontend:** run `npm run lint` (tsc) + `npm test` on builds.
2. **Backend:** run `npm run check`; seed DB; test auth/register/login/booking/payment flows.
3. **API:** test all endpoint authz (USER vs ADMIN), rate limits, validation errors.
4. **Auth:** email verification OTP, password reset, logout, session restore.
5. **Security:** verify CSRF SameSite, output encoding, file type limits.
6. **Responsive:** test mobile/tablet/desktop layouts.
7. **SEO:** verify sitemap.xml, robots.txt, llms.txt, rss.xml render correctly.

## Phase 5 — Production Readiness

1. **Compression:** add `compression` middleware (gzip/brotli).
2. **Bundle analyzer:** add to Vite config.
3. **Image optimization:** responsive images, WebP/AVIF, lazy-loading.
4. **HTTP caching headers:** Cache-Control for static assets.
5. **React Query / TanStack Query:** dedup + cache API fetches (optional).
6. **Cloud storage for uploads** (S3) for multi-instance safety.
7. **Structured logging + error tracking** (e.g., Sentry).
8. **MongoDB backups** (Atlas).
9. **GitHub Actions CI** (lint + build + test) for both projects.
10. **Set production env:** `MONGODB_URI`, `JWT_SECRET`, `FRONTEND_URL`, Cashfree PRODUCTION keys, SMTP, Gemini key.
11. **Domain/DNS/SSL** configuration.

## Recommended First Implementation

**Start with Phase 2 items 1–6** (security + stability), as these are the highest-risk verified issues. Then proceed to Phase 3 SEO/AEO/GEO.
