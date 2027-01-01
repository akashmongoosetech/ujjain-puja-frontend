# Environment Variables

Source of truth: `backend/src/config/env.js` loads `.env.${NODE_ENV}` then `.env`. Frontend uses `VITE_*` variables via `import.meta.env`.

No secret values are printed below.

## Backend Variables (`backend/src/config/env.js`)

| Variable | Used In | Purpose | Required | Default | Environment |
|----------|---------|---------|----------|---------|-------------|
| PORT | server.js, env.js | Server port | No | 5000 | Both |
| NODE_ENV | env.js, db.js, app.js | Environment (development/production) | No | development | Both |
| FRONTEND_URL | env.js (allowedOrigins, siteUrl, frontendUrl) | Allowed CORS origins + frontend base URL | No | http://localhost:3000 | Both |
| SITE_URL | env.js (siteUrl) | Canonical site URL | No | FRONTEND_URL | Both |
| MONGODB_URI | env.js, db.js | MongoDB connection string | Yes (prod) | mongodb://127.0.0.1:27017/poojan | Both |
| JWT_SECRET | env.js (auth) | JWT signing secret | Yes (prod) | dev_only_change_this_secret_before_deploy_32chars | Both |
| JWT_EXPIRES_IN | env.js | JWT expiry | No | 7d | Both |
| JWT_COOKIE_NAME | env.js, middleware/auth.js | Auth cookie name | No | poojan_token | Both |
| BREVO_API_KEY | env.js, emailService | Brevo API key (server-side only) | Yes (prod) | '' | Both |
| EMAIL_FROM | env.js, emailService | Sender email | No | admin@sosapient.in | Both |
| EMAIL_FROM_NAME | env.js, emailService | Sender display name | No | Ujjayini Puja | Both |
| ADMIN_EMAIL | env.js, notificationService | Admin notification address | No | admin@sosapient.in | Both |
| EMAIL_REPLY_TO | env.js, emailService | Default Reply-To | No | admin@sosapient.in | Both |
| OTP_EXPIRY_MINUTES | env.js, otpService | OTP expiry | No | 5 | Both |
| OTP_RESEND_COOLDOWN_SECONDS | env.js, authController | OTP resend cooldown | No | 30 | Both |
| OTP_MAX_ATTEMPTS | env.js, authController | Max OTP attempts | No | 5 | Both |
| PAYMENT_PROVIDER | env.js | Payment provider (cashfree) | No | cashfree | Both |
| CASHFREE_ENVIRONMENT | env.js, paymentService | Cashfree SANDBOX/PRODUCTION | No | SANDBOX | Both |
| CASHFREE_APP_ID | env.js, paymentService | Cashfree app ID | Conditional | '' | Both |
| CASHFREE_SECRET_KEY | env.js, paymentService | Cashfree secret key | Conditional | '' | Both |
| CASHFREE_API_VERSION | env.js, paymentService | Cashfree API version | No | 2025-01-01 | Both |
| CASHFREE_WEBHOOK_SECRET | env.js, paymentController | Cashfree webhook HMAC secret | Conditional | '' | Both |
| BACKEND_URL | env.js | Public backend base URL | No | http://localhost:PORT | Both |
| UPLOAD_DIR | env.js, app.js | Upload directory | No | uploads | Both |
| FRONTEND_DIST_DIR | env.js, app.js | Built frontend dir for single-origin serving | No | '' (auto-detect) | Both |
| MAX_UPLOAD_SIZE_MB | env.js | Max upload size MB | No | 2 | Both |
| PUBLIC_BASE_URL | env.js | Public base URL | No | http://localhost:PORT | Both |
| SEED_ADMIN_EMAIL | env.js (seedAdmin) | Seed admin email | No | admin@ujjayini-pooja.sosapient.in | Both |
| SEED_ADMIN_USERNAME | env.js (seedAdmin) | Seed admin username | No | admin | Both |
| SEED_ADMIN_MOBILE | env.js (seedAdmin) | Seed admin mobile | No | 9876543211 | Both |
| SEED_ADMIN_PASSWORD | env.js (seedAdmin) | Seed admin password | No | '' | Both |
| SEED_ADMIN_FULL_NAME | env.js (seedAdmin) | Seed admin full name | No | Pt. Govind Narayan Sharma | Both |
| SEED_ADMIN_TITLE | env.js (seedAdmin) | Seed admin title | No | Chief Coordinator & Administrator | Both |
| AI_PROVIDER | env.js, aiProvider | AI provider (gemini/openai) | No | gemini | Both |
| GEMINI_API_KEY | env.js, geminiProvider | Gemini API key | Conditional | '' | Backend |
| GEMINI_CHAT_MODEL | env.js | Gemini chat model | No | gemini-helium | Backend |
| GEMINI_EMBEDDING_MODEL | env.js, embeddingService | Gemini embedding model | No | gemini-embedding-2 | Backend |
| OPENAI_API_KEY | env.js, openaiProvider | OpenAI API key | Conditional | '' | Backend |
| OPENAI_CHAT_MODEL | env.js | OpenAI chat model | No | gpt-4o-mini | Backend |
| OPENAI_EMBEDDING_MODEL | env.js | OpenAI embedding model | No | text-embedding-3-small | Backend |
| VECTOR_SEARCH_INDEX_NAME | env.js | Atlas vector search index name | No | chat_knowledge_vector_index | Backend |
| VECTOR_SEARCH_NUM_CANDIDATES | env.js | Vector search candidates | No | 60 | Backend |
| RAG_MIN_RELEVANCE_SCORE | env.js, chatService | RAG relevance threshold | No | 0.58 | Backend |
| RAG_MAX_CONTEXT_DOCS | env.js, chatService | RAG max context docs | No | 6 | Backend |
| RAG_MAX_HISTORY_MESSAGES | env.js, chatService | RAG max history | No | 8 | Backend |
| RAG_ENABLE_COSINE_FALLBACK | env.js | RAG cosine fallback | No | true | Backend |
| RAG_AUTO_SYNC_ON_START | env.js | RAG auto-sync on start | No | false | Backend |
| CHATBOT_CONTACT_NUMBER | env.js | Chatbot contact number | No | '' | Backend |
| CHATBOT_WHATSAPP_NUMBER | env.js | Chatbot WhatsApp number | No | '' | Backend |
| CHATBOT_SUPPORT_EMAIL | env.js | Chatbot support email | No | '' | Backend |
| GSC_PROPERTY_URL | env.js, indexingProvidersService | GSC property URL | No | '' | Backend |
| GSC_ACCESS_TOKEN | env.js | GSC access token | No | '' | Backend |
| GSC_SERVICE_ACCOUNT_JSON | env.js | GSC service account JSON | No | '' | Backend |
| GSC_CLIENT_EMAIL | env.js | GSC client email | No | '' | Backend |
| GSC_PRIVATE_KEY | env.js | GSC private key | No | '' | Backend |
| BING_WEBMASTER_API_KEY | env.js | Bing Webmaster API key | No | '' | Backend |
| BING_SITE_URL | env.js | Bing site URL | No | '' | Backend |
| SEO_JOB_WORKER_ENABLED | env.js, seoJobQueueService | SEO job worker toggle | No | true | Backend |
| SEO_JOB_POLL_INTERVAL_MS | env.js, seoJobQueueService | SEO job poll interval | No | 15000 | Backend |

### Required in Production
- `MONGODB_URI`
- `JWT_SECRET`

### Conditionally Required
- `CASHFREE_APP_ID`, `CASHFREE_SECRET_KEY`, `CASHFREE_WEBHOOK_SECRET` — for live Cashfree payments
- `GEMINI_API_KEY` / `OPENAI_API_KEY` — for AI chatbot
- `SMTP_HOST/USER/PASS` — for email delivery

## Frontend Variables

Frontend reads via `import.meta.env.VITE_*`.

| Variable | Used In | Purpose | Required |
|----------|---------|---------|----------|
| VITE_API_BASE_URL | src/services/apiClient.ts | Backend API base URL | Yes (to enable backend) |
| (other VITE_*) | — | Per .env.example | Conditional |

### Frontend Backend-Enable Logic (`apiClient.ts`)
`isBackendApiEnabled()` returns true only when `VITE_API_BASE_URL` is set AND does NOT point at localhost on a hosted origin. On `localhost`, backend is considered DISABLED -> static mock data used.

## Env Mismatches / Gaps

- Frontend `VITE_API_BASE_URL` must be set to reach backend; defaults to disabled on localhost.
- Backend `FRONTEND_URL` default `http://localhost:3000`; frontend dev runs on port 3000 (`vite --port=3000`).
- No `.env` files committed (only `.env.example`, `.env.production` templates).
- Production requires `MONGODB_URI` + `JWT_SECRET` (validated in env.js).

## .env.example Files

- `backend/.env.example` — backend template
- `frontend/.env.example` — frontend template
- `backend/.env.production`, `frontend/.env.production` — production templates

Never print actual secret values.
