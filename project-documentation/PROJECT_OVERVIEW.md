# Project Overview

## Business Domain

**Ujjain Puja** is a spiritual services and pilgrimage travel platform based in Ujjain, Madhya Pradesh, India. It connects devotees across India and abroad with experienced Vedic pandits for:

- Vedic puja booking (online via live video sankalp, or offline at temple pavilion/ghat)
- Janam Kundli (birth chart) making and delivery
- Local darshan/sightseeing taxi bookings (Ujjain, Nalkheda, Omkareshwar, Indore visiting)
- Long-distance intercity cab bookings
- Blog / Vedic knowledge articles
- Gallery of temple and ritual imagery
- AI chatbot assistant (RAG over puja/category/pandit/FAQ content)
- Newsletter subscriptions

Site URL (from `index.html` canonical/OG): `https://ujjayini-pooja.sosapient.in/`

## Repository Layout

```
ujjain-pooja-main/                 # Monorepo root (two independent projects)
├── ujjain-pooja-frontend/         # Vite + React 19 + TypeScript SPA
└── ujjain-pooja-backend/          # Node.js + Express + MongoDB REST API
```

The two projects are separate folders with independent `package.json`, `node_modules`, and lockfiles. They communicate over HTTP via `VITE_API_BASE_URL` (frontend) and the backend exposes `/api/v1/*` plus dynamic SEO endpoints (`/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/llms-full.txt`, `/rss.xml`).

## Technology Stack

### Frontend (`ujjain-pooja-frontend`)
- React 19.0.1, TypeScript, Vite 8.3.0
- Tailwind CSS v4 (`@tailwindcss/vite`), custom design tokens in `src/index.css`
- React Router DOM 7.18.8 (client-side routing, lazy route splitting)
- React Hook Form 7.94.0 + Zod 4.6.7 (form validation via `@hookform/resolvers`)
- Framer Motion 15 (animations), Lucide React (icons), Recharts 3.11.3 (charts)
- date-fns, @google/genai 2.4.0 (Gemini client-side usage), dotenv, express (dev/SSR helper)
- State: React Context (`AppContext`, `SeoConfigContext`, `UserAuthContext`, `AdminAuthContext`), `DataStoreContext`
- Tests: `tsx` + native `node --test`, co-located `*.test.ts` files under `src/utils/` and `src/auth/`
- Lint: `tsc --noEmit` (no ESLint configured)
- Build: `vite build`; `build:prerender` runs `vite build && node scripts/prerender.mjs`
- Node engines: `^20.19.0 || >=22.12.0`

### Backend (`ujjain-pooja-backend`)
- Node.js (>=18.18.0), Express 4.21.2, Type: module (ESM)
- MongoDB via Mongoose 9.0.0
- bcryptjs (password hashing), jsonwebtoken (JWT, httpOnly cookies)
- cookie-parser, cors (credentialed, origin allowlist), helmet, express-rate-limit, express-mongo-sanitize
- express-validator + zod (validation), multer (file uploads), nodemailer (email/OTP)
- morgan (dev logging), dotenv
- @google/genai 2.4.0 (Gemini chat + embeddings), OpenAI provider fallback
- Services: payment (Cashfree), email (Nodemailer), OTP, newsletter, SEO automation/job queue, chatbot RAG, indexing providers, embeddings
- Build/check: `node --check server.js && node --check src/app.js`; `seed` / `seed:content` utilities

### Shared
- zod 4.6.7 on both frontend and backend (validation schemas)
- @google/genai 2.4.0 on both (AI)

## Key Design Decisions Observed

- **Auth is backend-only**: The frontend `UserAuthContext` explicitly states there is no local demo-account fallback; when `VITE_API_BASE_URL` is not configured all auth operations fail explicitly. JWT is issued as an httpOnly cookie by the backend; the frontend also keeps a `sessionService` localStorage demo-session helper (appears legacy/demonstration).
- **Cookie-based JWT**: Backend `authController.loginUser`/`loginAdmin` call `setAuthCookie`; frontend `apiRequest` sends `credentials: 'include'` and reads tokens from `localStorage`/`sessionStorage` via `getStoredAuthToken` (dual mechanism).
- **Single-origin serving**: Backend `app.js` can serve a built frontend `dist/` directory so `/api`, `/uploads`, and dynamic SEO endpoints share one domain (Phase 3/5).
- **Dynamic SEO**: `/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/llms-full.txt`, `/rss.xml` are generated from MongoDB (`SeoSetting`, `Blog`, etc.) via `seoController`.
- **AI chatbot RAG**: `ChatKnowledge` collection stores embedded content; `ChatSession`/`ChatMessage` store conversations; vector search via Atlas with cosine fallback.

## Contact / Support Info (from code defaults)

- Support email: `support@ujjayini-pooja.sosapient.in` (Setting, SeoSetting, KundliServiceSetting defaults)
- Support phone defaults: `+91 98260 00000` (kundli), `support@ujjayini-pooja.sosapient.in`
- Seed admin: `admin@ujjayini-pooja.sosapient.in` / `admin`

## Out of Scope for Phase 1

- No implementation, fixes, or refactoring.
- No dependency installation or upgrades.
- No deployment execution.
