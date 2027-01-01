# Phases 3–5 Changes (SEO/AEO/GEO/LLM, Testing, Production Readiness)

## Phase 3 — SEO / AEO / GEO / LLM
- **Single owner for discovery files:** deleted frontend `public/robots.txt`,
  `public/sitemap.xml`, `public/llms.txt`. Backend dynamic endpoints are now
  the only source (`/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/rss.xml`),
  generated from MongoDB `SeoSetting` + published pujas/categories/blogs.
  Sitemap now also includes category detail pages (`/puja-categories/:slug`)
  with `lastmod` (previously missing; static sitemap had no lastmod/blogs).
- **AI crawler rules:** `buildRobotsTxt` now emits explicit GPTBot,
  ChatGPT-User, ClaudeBot, PerplexityBot groups repeating the public
  allowlist + private disallows (specific groups replace `*`, so disallows
  are repeated). Nothing extra exposed; `*` rules unchanged.
- **`/llms-full.txt`** (experimental convention): new backend endpoint,
  same verified facts as llms.txt without listing caps (500 pujas/200 blogs
  params in `buildLlmsTxt`). `llms.txt` and full share one generator → no drift.
  GEO: llms now injects DB `serviceAreas` when configured.
- **Prerendered meta shells:** `npm run build:prerender` emits
  `dist/<path>.html` for 20 static public routes with route-correct
  title/description/canonical/OG/Twitter (suffix rule mirrors runtime
  `<Seo>`) + `<noscript>` summary. Dynamic routes stay runtime-rendered.
- **Single-origin serving:** Express serves the frontend dist when present
  (auto-detect `FRONTEND_DIST_DIR` → `../ujjain-pooja-frontend/dist` →
  `./public-frontend`), prerendered shells first, then SPA fallback; API,
  uploads and SEO paths never fall through to HTML.
- AEO verified: FAQPage schema source (`ALL_FAQS`) matches the default
  visible accordion content on `/faqs`; puja/kundli/taxi FAQ schema builders
  consume the same data rendered on-page. No new schema types added
  (no fabricated ratings/address/outcomes).

## Phase 4 — Testing & verification
- Real-DB E2E (local MongoDB, throwaway `ujjain_phase4_test`, dropped after):
  **22/22 checks pass** — seed scripts live-run (7 categories/18 pujas +
  admin), health, public pujas, sitemap/robots(GPTBot)/llms/llms-full/rss,
  prerender shells (`/pujas`, taxi subpage), SPA fallback vs API-404 JSON,
  register→login→`/auth/me` (cookie), booking create (offline/cash)→my-bookings,
  admin login→dashboard→SEO providers, text-avatar upload rejection (400).
- Bugs found & fixed by E2E: (1) Windows path handling broke nested
  prerender fallback in `app.js` — fixed relPath join; (2) broken SMTP host
  threw ENOTFOUND and 500'd registration/booking **after** DB writes —
  `emailService.sendEmail` now catches transport errors → `{delivered:false}`.
- A11y: `ConfirmModal` gains Escape-to-close + initial focus on Cancel.
- Cleanup: removed orphan duplicate images `ujjain-pooja-frontend/app/`
  (11 tracked files, byte-duplicates of `public/assets`, zero references).
- Suites: frontend `lint` ✅ `test` **106/106** ✅ `build:prerender` ✅
  `npm audit` frontend 0 vulns; backend audit: 2 critical / 1 high
  (mongoose/mongodb, nodemailer) — breaking-major fixes deferred w/ testing.

## Phase 5 — Production readiness
- `infra/Dockerfile` (multi-stage: frontend build:prerender → backend
  runtime serving `public-frontend`, healthcheck) + root `docker-compose.yml`
  (single `web` service, uploads volume, env_file) + root `.dockerignore`
  (excludes node_modules/.git/**/.env*/dist/uploads — secrets never baked in).
  Docker is not installed in the audit environment: files are written and
  YAML-validated, but **image build was not executed** — first build on the
  target host must be smoke-tested.
- Node pinning: `.nvmrc` (22) in both repos; frontend `engines` widened to
  Vite 8 requirements.
- CI: `.github/workflows/ci.yml` in each sub-repo (frontend: ci/lint/test/
  build:prerender + non-blocking audit; backend: syntax sweep, createApp()
  import smoke, seed-data schema validation + non-blocking audit).
  YAML syntax-validated locally; workflows not executed remotely.
- `PRODUCTION_RUNBOOK.md`: secrets checklist, Docker/bare-metal deploy,
  Atlas vector-index + backup/restore, monitoring, deferred upgrades/legal.

## Still outstanding (operator/next)
Real secrets injection + go-live legal copy; mongoose 9 / nodemailer 11
upgrade with regression tests; admin catalogue APIs migration (pujas/
pandits/bookings/users pages); object storage for uploads at scale;
first Docker build + CI run on the target host.
