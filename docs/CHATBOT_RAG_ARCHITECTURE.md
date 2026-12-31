# Poojan Application — RAG Chatbot Technical Analysis & Architecture

## 1. Existing Frontend Architecture
- Root workspace (`/`): React 19 + TypeScript + Vite 8 + Tailwind CSS v4.
  - Design tokens (`src/index.css`): Saffron `#E87516`, Maroon `#701F27`, Gold `#D4A64A`, Cream `#FFF9F0`, Surface `#FBF2E4`, Border `#E8D9C3`, Earth `#35251D`, Muted `#665045`. Fonts: `Playfair Display`, `Poppins`, `Noto Sans Devanagari`.
  - Public shell (`src/components/layout/Layout.tsx`): `Header`, `<Outlet />`, `Footer`, `BackToTop` (`fixed bottom-20 md:bottom-6 left-4 z-40`), `ToastContainer`. Floating chatbot button sits on the bottom-right (`bottom-5 right-5 z-40`) with zero overlap.
  - State & API: `DataStoreContext` (`localStorage` preview catalog) + `src/services/apiClient.ts` (`VITE_API_BASE_URL`) + `src/services/poojanApi.ts`.
  - Admin Portal: `src/pages/Admin/AdminPortalLayout.tsx`, `AdminSettingsPage.tsx`.
  - Public FAQs: `src/data/faqs.ts` (`ALL_FAQS`).
- **Environment note**: AI Studio runs the live dev server from workspace root on port 3000. Do not move root files into `/frontend/` inside AI Studio; `README.md` provides the local move commands for `Poojan-Application/frontend/`.

## 2. Existing Backend Architecture (`/backend/`, 100% pure `.js` ESM)
- Express 4 + Mongoose 8 + JWT (`auth.js`) + `express-validator` + `helmet` + `cors` + `express-rate-limit` + `express-mongo-sanitize` + `multer` + `nodemailer`.
- Existing models (10): `User`, `Admin`, `Category`, `Puja`, `Pandit`, `Booking`, `Payment`, `Notification`, `ContactEnquiry`, `Setting`.
- Existing mutation controllers requiring live RAG sync hooks: `pujaController.js`, `categoryController.js`, `panditController.js`, `settingController.js`.

## 3. Public vs. Private Knowledge Boundary
- **INDEXED (Public only)**: `Puja` (name, sanskritName, category, pricing, online/offline modes, duration, location, description, significance, benefits, vidhi, samagri, packages, FAQs), `Category` (name, sanskritName, description, overview, keyDeities), `Pandit` (name, experienceYears, specialization, languages, availability, status=ACTIVE, bio), `Setting` (public platformName, supportPhone, supportEmail, announcementBanner), `ChatbotSettings` (businessInfo, FAQs/policies).
- **NEVER INDEXED (Private)**: `User`, `Admin`, `Booking`, `Payment`, `Notification`, `ContactEnquiry`, `CustomerQuery`, passwords, OTPs, tokens, pandit mobile/address, internal admin remarks.

## 4. Dual Independent Real-Time Systems
- **System A — Real-Time Response Streaming**: `POST /api/v1/chat/stream` emits SSE events (`meta` -> `token` chunks -> `done` / `error`) using `@google/genai` `ai.interactions.create({ model: 'gemini-helium', stream: true })` (or OpenAI SSE when `AI_PROVIDER=openai`).
- **System B — Live Knowledge-Base Synchronization**: `knowledgeSyncService.js` runs SHA-256 content-hash diffing, stores `sourceId` + `sourceUpdatedAt` on every `ChatKnowledge` vector document, queues async background upserts/deletes with retry on every Puja/Category/Pandit/Setting change, and verifies live source freshness at retrieval time so stale or deleted records are never served.

## 5. Vector Search & Compatibility
- Primary: MongoDB Atlas Vector Search (`$vectorSearch` on `chatknowledges.embedding` with index `chat_knowledge_vector_index`).
- Compatibility fallback: If the connected MongoDB server is non-Atlas / lacks `$vectorSearch`, `vectorSearchService.js` transparently falls back to cosine similarity over active `ChatKnowledge` vectors (controlled by `RAG_ENABLE_COSINE_FALLBACK=true`) and reports the active engine in `GET /api/v1/chat/knowledge/status`.

## 6. Security Safeguards
- Server-only API keys (`GEMINI_API_KEY`, `OPENAI_API_KEY`) — never exposed to browser.
- Per-session SHA-256 hashed access token (`x-chat-session-token`) + `ownerUserId` check prevents cross-user conversation access.
- Retrieved database chunks are wrapped as untrusted data blocks with explicit prompt-injection guard instructions.
- Dedicated rate limiters on chat streaming and query submission routes.
