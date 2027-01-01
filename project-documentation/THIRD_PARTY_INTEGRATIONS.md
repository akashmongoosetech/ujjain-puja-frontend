# Third-Party Integrations

## 1. Cashfree (Payment Gateway)

| Attribute | Detail |
|-----------|--------|
| Provider | Cashfree |
| Configured in | `backend/src/config/env.js` (paymentProvider, cashfreeEnvironment, cashfreeAppId, cashfreeSecretKey, cashfreeApiVersion, cashfreeWebhookSecret, backendUrl) |
| Frontend files | `frontend/src/services/cashfreeCheckout.ts` |
| Backend files | `backend/src/services/paymentService.js`, `backend/src/controllers/paymentController.js`, `backend/src/routes/paymentRoutes.js`, `backend/src/services/paymentRules.js` |
| Endpoints | Order creation (`/api/v1/payments/create-order`), verification (`/verify/:orderId`, `/verify`), webhook (`/payments/webhook` raw-body HMAC), retry (`/:paymentId/retry`) |
| Auth | App ID + Secret Key (server-side only); webhook HMAC-SHA256 signature verification |
| Environment | `cashfreeEnvironment` = SANDBOX (default) or PRODUCTION; `gatewayEnvironment` stored on Payment/KundliRequest |
| Sandbox vs Prod | Controlled by `CASHFREE_ENVIRONMENT` env var; defaults SANDBOX |
| Error handling | Webhook HMAC failure -> rejected; manual PAID override blocked for online Cashfree; payment policy evaluation |
| Security risk | Webhook secret and keys must never reach frontend; webhook HMAC verification critical |
| Status | Functionally implemented (server-side); frontend `cashfreeCheckout.ts` present |

## 2. Google Gemini (AI / Chatbot RAG)

| Attribute | Detail |
|-----------|--------|
| Provider | Google (@google/genai) |
| Configured in | `backend/src/config/env.js` (aiProvider, geminiApiKey, geminiChatModel, geminiEmbeddingModel, vector search + RAG params) |
| Backend files | `backend/src/services/ai/geminiProvider.js`, `backend/src/services/ai/aiProvider.js`, `backend/src/services/embeddings/embeddingService.js`, `backend/src/services/chatbot/chatService.js`, `backend/src/models/ChatKnowledge.js`, `backend/src/models/ChatSession.js`, `backend/src/models/ChatMessage.js` |
| Frontend files | `frontend/src/services/chatApi.ts`, `frontend/src/utils/chatRag.ts` (+ @google/genai in frontend deps) |
| Endpoints | `/api/v1/chat/messages`, `/api/v1/chat/stream` (RAG chat), `/api/v1/chat/knowledge/sync` (admin) |
| Auth | GEMINI_API_KEY server-side only |
| Models | gemini-helium (chat), gemini-embedding-2 (embedding) |
| Vector search | Atlas vector search index `chat_knowledge_vector_index` with cosine fallback |
| Status | Implemented (RAG over ChatKnowledge); requires GEMINI_API_KEY + MongoDB Atlas vector search |

## 3. OpenAI (AI fallback provider)

| Attribute | Detail |
|-----------|--------|
| Provider | OpenAI |
| Configured in | `backend/src/config/env.js` (openaiApiKey, openaiChatModel, openaiEmbeddingModel) |
| Backend files | `backend/src/services/ai/openaiProvider.js`, `backend/src/services/ai/aiProvider.js` |
| Models | gpt-4o-mini (chat), text-embedding-3-small (embedding) |
| Auth | OPENAI_API_KEY server-side only |
| Status | Provider implemented as fallback option (aiProvider selects gemini or openai) |

## 4. Nodemailer (Email / SMTP)

| Attribute | Detail |
|-----------|--------|
| Provider | SMTP (configurable host) |
| Configured in | `backend/src/config/env.js` (smtpHost, smtpPort, smtpSecure, smtpUser, smtpPass, smtpFrom) |
| Backend files | `backend/src/services/emailService.js`, `backend/src/controllers/authController.js`, `backend/src/controllers/bookingController.js` |
| Operations | Verification OTP email, password reset email, booking confirmation email |
| Auth | SMTP credentials |
| Status | Implemented; requires SMTP_HOST/USER/PASS to deliver (defaults empty) |

## 5. MongoDB Atlas (Database + Vector Search)

| Attribute | Detail |
|-----------|--------|
| Provider | MongoDB (Mongoose ODM) |
| Configured in | `backend/src/config/env.js` (mongoUri = MONGODB_URI) |
| Backend files | `backend/src/config/db.js`, all `src/models/*.js` |
| Vector search | Atlas vector search index `chat_knowledge_vector_index` |
| Status | Connected; requires MONGODB_URI |

## 6. Google Search Console / Bing Webmaster (SEO indexing)

| Attribute | Detail |
|-----------|--------|
| Provider | Google (GSC), Microsoft (Bing) |
| Configured in | `backend/src/config/env.js` (gscPropertyUrl, gscAccessToken, gscServiceAccountJson, gscClientEmail, gscPrivateKey, bingWebmasterApiKey, bingSiteUrl) |
| Backend files | `backend/src/services/indexingProvidersService.js`, `backend/src/services/seoJobQueueService.js`, `backend/src/services/seoAutomationService.js` |
| Operations | Submit URLs for indexing, indexing jobs/history |
| Auth | Service account / API keys |
| Status | Configured via env; keys optional (empty defaults) |

## 7. Google Fonts (Frontend typography)

| Attribute | Detail |
|-----------|--------|
| Provider | Google Fonts |
| Configured in | `frontend/index.html` (preconnect + Noto Sans Devanagari, Playfair Display, Poppins) |
| Status | Linked in index.html; no API key |

## Integrations Summary Table

| Integration | Frontend | Backend | Env Required | Functional? |
|-------------|----------|---------|--------------|-------------|
| Cashfree | cashfreeCheckout.ts | paymentService, paymentController, webhook | CASHFREE_APP_ID/SECRET/WEBHOOK_SECRET | Yes (sandbox default) |
| Gemini | chatApi, chatRag (@google/genai) | geminiProvider, chatService, embeddingService | GEMINI_API_KEY | Yes (if key set) |
| OpenAI | — | openaiProvider, aiProvider | OPENAI_API_KEY | Fallback option |
| Nodemailer/SMTP | — | emailService | SMTP_HOST/USER/PASS | Only if creds set |
| MongoDB Atlas | — | db.js + all models | MONGODB_URI | Yes (dev default localhost) |
| GSC / Bing | — | indexingProvidersService | GSC/Bing keys | Optional |
| Google Fonts | index.html | — | None | Yes |

## Security Notes

- All API keys/secrets are backend-only (env.js). Frontend has no secret keys.
- Cashfree webhook uses raw-body HMAC verification.
- JWT secret backend-only; frontend never sees it.
- `paymentSessionId`, `webhookEvents`, `embeddings`, `internalNotes`, `adminNotes` are `select: false` in models.
