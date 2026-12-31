# Ujjain Puja (Poojan) – Full-Stack Application

A responsive Hindu puja booking platform for Ujjain with **Online/Offline participation modes**, role-based **User & Admin portals**, dynamic **Category & Puja catalog**, **Pandit management**, **Email OTP verification**, **Multer image uploads**, and a **100% JavaScript Node.js + Express.js + MongoDB backend**.

## Workspace Layout & Running Locally

> **Note for AI Studio Preview:** AI Studio runs the live Vite preview from the workspace root (`/`) on port `3000`, and MongoDB (`mongod`) is not installed inside this container. The standalone pure-JavaScript backend is provided cleanly inside `/backend/`. When exporting to your local machine or repository, you can organize the two folders side-by-side (`Poojan-Application/frontend/` and `Poojan-Application/backend/`):
> ```bash
> mkdir -p Poojan-Application/frontend
> mv index.html package.json tsconfig.json vite.config.ts src public .env.example Poojan-Application/frontend/
> mv backend Poojan-Application/backend
> ```

### 1. Start the Backend (`/backend` — 100% JavaScript ESM)
```bash
cd backend
cp .env.example .env
# Edit .env with your MONGODB_URI, JWT_SECRET, SEED_ADMIN_PASSWORD, SMTP_* and CASHFREE_* keys
npm install
npm run seed      # Creates initial Admin account, platform settings & 7 core categories
npm run dev       # Starts API on http://localhost:5000
```

Health check: `GET http://localhost:5000/api/v1/health`

### 2. Start the Frontend
```bash
# In AI Studio root (or Poojan-Application/frontend locally)
cp .env.example .env
# Set VITE_API_BASE_URL=http://localhost:5000/api/v1 to connect to the live backend
npm install
npm run dev
```

*(When `VITE_API_BASE_URL` is left blank inside the frontend-only preview container, the existing `DataStoreContext` + `localStorage` demo mode keeps the UI interactive without failed network requests.)*

## Backend Architecture (`/backend`)
```text
backend/
├── server.js                  # Entry point, MongoDB connect & graceful shutdown
├── package.json               # Pure JS ESM dependencies (zero TypeScript)
├── .env.example
├── uploads/                   # Multer disk storage (users/, pandits/, pujas/, categories/)
└── src/
    ├── app.js                 # Helmet, CORS, rate limit, mongoSanitize, routes, error handler
    ├── config/                # env.js, db.js
    ├── models/                # User, Admin, Category, Puja, Pandit, Booking, Payment, Notification, ContactEnquiry, Setting
    ├── controllers/           # auth, user, pandit, category, puja, booking, payment, dashboard, notification, setting, contact
    ├── routes/                # /api/v1/* Express routers
    ├── middleware/            # auth (JWT + RBAC), upload (Multer), validate, errorHandler
    ├── services/              # tokenService, otpService, emailService (Nodemailer), paymentService (Cashfree PG v3), paymentRules
    ├── validators/            # express-validator rules
    └── utils/                 # ApiError, asyncHandler, slug helpers, seed.js
```

## REST API Overview (`/api/v1`)
| Module | Endpoints | Auth |
|---|---|---|
| Auth | `POST /auth/register` (`avatar` multipart), `POST /auth/verify-email`, `POST /auth/resend-otp`, `POST /auth/login`, `POST /auth/admin/login`, `POST /auth/logout`, `GET /auth/me`, `POST /auth/forgot-password`, `POST /auth/reset-password` | Public / JWT |
| Users | `GET/PUT /users/me`, `PATCH /users/me/password`, `GET /users`, `GET/PUT/DELETE /users/:id`, `PATCH /users/:id/status` | USER / ADMIN |
| Pandits | `GET/POST /pandits`, `GET/PUT/DELETE /pandits/:id` | ADMIN |
| Categories | `GET /categories`, `GET /categories/:slug`, `POST /categories`, `PUT/DELETE /categories/:id` | Public read / ADMIN write |
| Pujas | `GET /pujas`, `GET /pujas/slug/:slug`, `GET /pujas/:id`, `POST /pujas`, `PUT/DELETE /pujas/:id` | Public read / ADMIN write |
| Bookings | `POST /bookings`, `GET /bookings/my`, `PATCH /bookings/:id/cancel`, `GET /bookings/:id`, `GET /bookings/admin/all`, `PATCH /bookings/admin/:id` | USER / ADMIN |
| Payments (Cashfree) | `GET /payments/config`, `POST /payments/create-order`, `GET /payments/verify/:orderId`, `POST /payments/webhook`, `POST /payments/:paymentId/retry`, `GET /payments/booking/:bookingId`, `GET /payments/:paymentId`, `GET /admin/payments`, `POST /admin/payments/:paymentId/mark-cash-received` | Public / USER / Webhook / ADMIN |
| Dashboards | `GET /dashboard/admin`, `GET /dashboard/user` | ADMIN / USER |
| Notifications | `GET /notifications`, `PATCH /notifications/read-all`, `PATCH /notifications/:id/read` | USER / ADMIN |
| Settings & Contact | `GET /settings`, `PUT /settings`, `POST /contact`, `GET /contact` | Public / ADMIN |
| Chatbot (RAG) | `GET /chat/settings`, `POST /chat/sessions`, `GET /chat/sessions/:sessionId/messages`, `POST /chat/messages`, `POST /chat/stream` (SSE), `POST /chat/submit-query` | Public (isolated session token) / Optional JWT |
| Admin Chatbot & Sync | `POST /chat/knowledge/sync`, `GET /chat/knowledge/status`, `GET /admin/chat/queries`, `PATCH /admin/chat/queries/:id`, `DELETE /admin/chat/queries/:id`, `GET/PUT /admin/chat/settings` | ADMIN |

## AI-Powered RAG Chatbot & MongoDB Atlas Vector Search

The platform includes a real-time **Poojan Assistant** chatbot supporting **Hindi, English, and Hinglish** with:
- **System A (Real-Time Streaming):** SSE token streaming via `POST /api/v1/chat/stream` powered by `@google/genai` (`gemini-helium` Interactions API) or optional OpenAI (`gpt-4o-mini`).
- **System B (Live Knowledge-Base Sync):** Incremental SHA-256 content-hash diffing, `sourceId` + `sourceUpdatedAt` tracking, orphan deletion, and async retry queue triggered automatically on every Puja, Category, Pandit, and Settings mutation.
- **Automatic Fallback:** When vector confidence falls below `RAG_MIN_RELEVANCE_SCORE` (or a query is out of scope), the chatbot never hallucinates — it automatically shows configured phone/WhatsApp/email contact links plus an editable query form that saves to `CustomerQuery` in MongoDB with a unique `QRY-YYYYMMDD-XXXXXX` reference ID.

### 1. Configure AI Provider (`backend/.env`)
```env
AI_PROVIDER=gemini
GEMINI_API_KEY=your_gemini_api_key
GEMINI_CHAT_MODEL=gemini-helium
GEMINI_EMBEDDING_MODEL=gemini-embedding-2

# Optional OpenAI configuration (switch with AI_PROVIDER=openai)
OPENAI_API_KEY=
OPENAI_CHAT_MODEL=gpt-4o-mini
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
```

### 2. Create the MongoDB Atlas Vector Search Index
In **MongoDB Atlas → Database → Search → Create Search Index → Atlas Vector Search (JSON Editor)** on collection `chatknowledges`, paste `backend/docs/atlas-vector-search-index.json`:
```json
{
  "fields": [
    { "type": "vector", "path": "embedding", "numDimensions": 3072, "similarity": "cosine" },
    { "type": "filter", "path": "isActive" },
    { "type": "filter", "path": "sourceType" },
    { "type": "filter", "path": "embeddingModel" }
  ]
}
```
*(Set `numDimensions` to match your embedding model: `3072` for default `gemini-embedding-2`, or `1536` for OpenAI `text-embedding-3-small`. On non-Atlas local MongoDB, `RAG_ENABLE_COSINE_FALLBACK=true` uses an explicitly logged cosine similarity scan over active `ChatKnowledge` records.)*

### 3. Initial Knowledge Sync
After seeding or importing Pujas/Categories/Pandits, log in as Admin and either:
- Click **Sync Knowledge Now** in **Admin → Settings → Poojan Assistant & Knowledge Base**, or
- Call `POST /api/v1/chat/knowledge/sync` with your Admin Bearer token.

Check index health and active search engine anytime via `GET /api/v1/chat/knowledge/status`.

## Cashfree Payment Gateway Integration (Sandbox & Production)

### Payment Policy by Puja Mode
| Puja Mode | Payment Method | Initial Status | Confirmation Rule |
|---|---|---|---|
| **Offline Puja** | Cashfree Online (`CASHFREE`) | `PENDING_PAYMENT` / `PENDING` | Confirmed **only** after backend verifies exact amount & `PAID` status directly with Cashfree |
| **Offline Puja** | Cash (`CASH`) | `PENDING` / `PAYMENT_DUE` | Follows offline review policy; Admin can click **Mark Cash Received** after physical collection |
| **Online Puja** | Cashfree Online (`CASHFREE`) | `PENDING_PAYMENT` / `PENDING` | Confirmed **only** after verified successful Cashfree payment |
| **Online Puja** | Cash | **Not allowed** | Hidden in UI and rejected with HTTP `400` on backend |

### 1. Environment Variables (`backend/.env`)
```env
PAYMENT_PROVIDER=cashfree
CASHFREE_ENVIRONMENT=SANDBOX
CASHFREE_APP_ID=your_cashfree_sandbox_app_id
CASHFREE_SECRET_KEY=your_cashfree_sandbox_secret_key
CASHFREE_API_VERSION=2025-01-01
CASHFREE_WEBHOOK_SECRET=your_cashfree_webhook_secret
BACKEND_URL=http://localhost:5000
FRONTEND_URL=http://localhost:3000
```
- **Never** expose `CASHFREE_APP_ID`, `CASHFREE_SECRET_KEY`, or `CASHFREE_WEBHOOK_SECRET` in frontend `.env` or `VITE_*` variables.
- The frontend uses only the backend-generated `payment_session_id` with the official Cashfree JS v3 SDK (`https://sdk.cashfree.com/js/v3/cashfree.js`).

### 2. Configure Cashfree Webhook URL
In your **Cashfree Merchant Dashboard → Developers → Webhooks**:
1. Add webhook endpoint: `https://<YOUR_PUBLIC_BACKEND_URL>/api/v1/payments/webhook`
2. Use API version `2025-01-01` (matching `CASHFREE_API_VERSION`).
3. Subscribe to events:
   - `PAYMENT_SUCCESS_WEBHOOK`
   - `PAYMENT_FAILED_WEBHOOK`
   - `PAYMENT_USER_DROPPED_WEBHOOK`
4. Copy the webhook signing secret into `CASHFREE_WEBHOOK_SECRET` (if unset, the backend verifies using `CASHFREE_SECRET_KEY` per Cashfree's default behavior).
5. For local testing, expose port `5000` with ngrok or Cloudflare Tunnel and set `BACKEND_URL` accordingly.

### 3. Testing in Sandbox Mode
1. Start MongoDB, run `cd backend && npm run seed && npm run dev`, and start the frontend with `VITE_API_BASE_URL=http://localhost:5000/api/v1`.
2. Log in as a devotee and open `/book-puja`:
   - Select **Online Puja** → confirm only **Pay Online (Cashfree)** is shown.
   - Select **Offline Puja** → confirm both **Pay Online (Cashfree)** and **Pay by Cash (at Venue)** are shown.
3. Submit an Online Puja booking → Cashfree Sandbox modal opens using the backend-issued `payment_session_id`.
4. Complete or cancel payment using Cashfree's official Sandbox test UPI/card credentials from the Cashfree Dashboard docs.
5. Verify the booking moves to `CONFIRMED` + `PAID` **only** after backend verification (`GET /api/v1/payments/verify/:orderId`) or verified webhook. Failed/dropped attempts remain `PENDING_PAYMENT` with a **Retry Payment** option on the same booking.

### 4. Production Switch Checklist
- Complete Cashfree KYC and activate Production API keys.
- Set `CASHFREE_ENVIRONMENT=PRODUCTION` and replace `CASHFREE_APP_ID`, `CASHFREE_SECRET_KEY`, and `CASHFREE_WEBHOOK_SECRET` with Production credentials.
- Switch `FRONTEND_URL` and `BACKEND_URL` to your HTTPS production domains (return URLs are validated against `FRONTEND_URL`).
- Register your production HTTPS webhook URL in Cashfree Production Dashboard.
- Run a small live INR smoke test, verify webhook signature logs, and confirm admin ledger totals match Cashfree settlements.

## Security Highlights
- **Zero TypeScript in `/backend`** (all `.js` ES modules).
- **Passwords & OTPs:** Hashed via `bcryptjs`; `select: false` + `toJSON` transformation prevents leaking hashes, OTP fields, reset tokens, or internal admin notes.
- **RAG Privacy & Prompt-Injection Defense:** Private collections (`User`, `Admin`, `Booking`, `Payment`, `CustomerQuery`) and private pandit contact fields (`mobile`, `address`) are never indexed. Retrieved data is wrapped as untrusted data blocks, and every chat session requires a SHA-256 verified `x-chat-session-token` or matching `ownerUserId`.
- **No Public Admin Registration:** Only seeded via `SEED_ADMIN_PASSWORD` in `.env` (`npm run seed`).
- **Safe Category Deletion:** Deleting a category with associated Pujas requires passing `reassignToCategoryId` to prevent broken references.
- **Image Uploads:** Multer restricts uploads to JPG/JPEG/PNG/WEBP (max 2 MB) with random filenames and cleans up old images on update/delete.
- **Payment Integrity:** Server computes authoritative booking totals from MongoDB, verifies Cashfree webhook HMAC-SHA256 signatures with raw body + 5-minute replay protection + `crypto.timingSafeEqual`, re-queries Cashfree order & payment APIs before marking `PAID`, prevents manual Admin override on Cashfree/Online payments, and enforces idempotency with a unique partial index.
- **Hardening:** Helmet headers, CORS allowlist, `express-mongo-sanitize`, and rate limiting on `/api/`, `/auth/*`, `/payments/*`, `/chat/stream`, `/chat/messages`, and `/chat/submit-query`.

## Troubleshooting
- **CORS error:** Ensure `FRONTEND_URL` in `backend/.env` matches the frontend origin (e.g., `http://localhost:3000` or `http://localhost:5173`).
- **Cashfree webhook signature mismatch:** Confirm `CASHFREE_WEBHOOK_SECRET` (or `CASHFREE_SECRET_KEY`) matches the Cashfree Dashboard secret and that no reverse proxy mutates the raw request body before Express captures `req.rawBody`.
- **Webhook rejected for stale timestamp:** Ensure server clock is synced via NTP; signatures older than 5 minutes are rejected to prevent replay attacks.
- **Amount mismatch error:** Never modify order amount client-side; backend always compares Cashfree's `order_amount` and `payment_amount` against MongoDB's authoritative `Booking.amount`.
- **Return URL rejected:** Verify the frontend origin matches `FRONTEND_URL` in `backend/.env`.
- **Uploaded images not loading:** Verify `PUBLIC_BASE_URL` and check that `VITE_API_BASE_URL` uses the same backend host/port.
- **SMTP skipped logs:** Set `SMTP_HOST`, `SMTP_USER`, and `SMTP_PASS` in `backend/.env` to deliver real OTP and booking emails.
- **MongoDB connection failure:** Confirm MongoDB is running locally or update `MONGODB_URI` with your Atlas connection string.
- **AI provider error:** Confirm `GEMINI_API_KEY` (or `OPENAI_API_KEY`) is configured in `backend/.env` and restart the server.

See `docs/FRONTEND_AUDIT.md` and `docs/CHATBOT_RAG_ARCHITECTURE.md` for full technical analysis reports.
