# Backend Architecture

## Technology Stack

| Layer | Library | Version | Purpose |
|-------|---------|---------|---------|
| Runtime | Node.js | >=18.18.0 | ESM (`"type": "module"`) |
| Framework | Express | 4.21.2 | REST API |
| Database | MongoDB via Mongoose | 9.0.0 | ODM |
| Password hashing | bcryptjs | 2.4.3 | `hashSecret`/`verifySecret` |
| JWT | jsonwebtoken | 9.0.2 | `signJwt`/`verifyJwt`, httpOnly cookies |
| CORS | cors | 2.8.5 | Credentialed, origin allowlist |
| Security headers | helmet | 8.0.0 | `crossOriginResourcePolicy: cross-origin` |
| Rate limiting | express-rate-limit | 7.5.0 | Global + per-route limiters |
| NoSQL sanitization | express-mongo-sanitize | 2.2.0 | MongoDB injection protection |
| Validation | express-validator + zod | 7.2.1 / 4.6.7 | Request validation |
| File uploads | multer | 1.4.5-lts.2 | Image uploads |
| Email | Brevo Transactional Email API (HTTPS API) | — | OTP, reset, booking confirmation (REST via native fetch) |
| Logging | morgan | 1.10.0 | Dev request logging |
| AI | @google/genai | 2.4.0 | Gemini + OpenAI providers |
| Config | dotenv | 16.4.7 | Env loading |
| Entry | server.js | — | DB connect, app, SEO worker, graceful shutdown |

## App Factory (`src/app.js`)

Middleware order:
1. `trust proxy` = 1
2. `helmet` (crossOriginResourcePolicy: cross-origin)
3. `cors` — origin allowlist from `env.allowedOrigins`, `credentials: true`; rejects non-allowed origins with error
4. General API rate limit (`/api/`): 300 req / 15 min
5. Raw body capture for payment webhooks (`/payments/webhook`, `/kundli/payment/webhook`) -> `req.rawBody` (HMAC verification)
6. `express.json` (5mb), `express.urlencoded` (5mb), `cookie-parser`, `mongoSanitize`
7. `morgan('dev)` when not prod
8. Static uploads: `/${env.uploadDir}` -> `express.static(uploads dir)`
9. Dynamic SEO endpoints at root: `/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/llms-full.txt`, `/rss.xml`
10. Health: `/api/v1/health`
11. `/api/v1/*` routes + `/api/*` aliases + `/api/v1` -> `miscRoutes`
12. Frontend single-origin SPA serving (if `dist/` present) — API/upload/SEO paths take precedence
13. `notFoundHandler` + `errorHandler`

## Route Mounting Summary

Canonical `/api/v1/*`:
- `/api/v1/auth` -> authRoutes
- `/api/v1/users` -> userRoutes
- `/api/v1/pandits` -> panditRoutes
- `/api/v1/categories` -> categoryRoutes
- `/api/v1/pujas` -> pujaRoutes
- `/api/v1/bookings` -> bookingRoutes
- `/api/v1/payments` -> paymentRoutes
- `/api/v1/admin/payments` -> adminPaymentRoutes
- `/api/v1/dashboard` -> dashboardRoutes
- `/api/v1/notifications` -> notificationRoutes
- `/api/v1/chat` -> chatRoutes
- `/api/v1/admin/chat` -> adminChatRoutes
- `/api/v1/blogs` -> blogRoutes
- `/api/v1/admin/blogs` -> adminBlogRoutes
- `/api/v1/admin/blog-comments` -> adminBlogCommentRoutes
- `/api/v1/gallery` -> galleryRoutes
- `/api/v1/admin/gallery` -> adminGalleryRoutes
- `/api/v1/kundli` -> kundliRoutes
- `/api/v1/admin/kundli` -> adminKundliRoutes
- `/api/v1/taxi-bookings` -> localTaxiRoutes
- `/api/v1/admin/taxi-bookings` -> adminLocalTaxiRoutes
- `/api/v1/cab-bookings` -> longDistanceCabRoutes
- `/api/v1/admin/cab-bookings` -> adminLongDistanceCabRoutes
- `/api/v1/newsletter` -> newsletterRoutes
- `/api/v1/admin/newsletter` -> adminNewsletterRoutes
- `/api/v1/homepage` -> homepageRoutes
- `/api/v1/admin/homepage` -> adminHomepageRoutes
- `/api/v1/testimonials` -> testimonialRoutes
- `/api/v1/admin/testimonials` -> adminTestimonialRoutes
- `/api/v1/seo` -> seoRoutes
- `/api/v1/admin/seo` -> adminSeoRoutes
- `/api/v1/admin/website-seo` -> adminSeoRoutes (alias)
- `/api/v1` -> miscRoutes (settings, contact)

`/api/*` aliases (duplicate mounting): taxi-bookings, cab-bookings, newsletter, homepage, testimonials, seo (admin variants too).

## Middleware

### `src/middleware/auth.js`
- `extractToken` — Bearer header or httpOnly cookie (`env.jwtCookieName` = `poojan_token`).
- `authenticate` — verifies JWT, loads User or Admin by id, enforces ACTIVE status + email verification for users. Sets `req.auth = { id, role, account }`.
- `authorize(...roles)` — role-based access control.
- `optionalAuthenticate` — best-effort auth, ignores invalid tokens (public endpoints).

### `src/middleware/validate.js`
- `validateRequest` — express-validator result handler (400 on validation errors).

### `src/middleware/upload.js`
- `createImageUploader(dir)` — multer disk storage for image uploads.
- `buildPublicUploadPath` — builds public URL path.

### `src/middleware/errorHandler.js`
- `notFoundHandler` — 404 JSON.
- `errorHandler` — centralized: multer errors, Mongoose ValidationError/CastError, duplicate key (11000), JWT errors, 500 masking in prod, console error in dev.

## Controllers (summary)

- `authController.js` — register, verify-email, resend-otp, login-user, login-admin, logout, me, forgot-password, reset-password.
- `userController.js` — user profile management.
- `panditController.js` — CRUD pandits (admin only).
- `categoryController.js` — CRUD categories.
- `pujaController.js` — CRUD pujas.
- `bookingController.js` — create, list-my, details, cancel (user); list-all, update (admin).
- `paymentController.js` — config, webhook, create-order, verify, retry, get-by-id, payments-for-booking, admin list, mark-cash-received.
- `dashboardController.js` — admin + user dashboard stats.
- `notificationController.js` — list, mark-read.
- `contactController.js` / `settingController.js` — contact enquiry, platform settings (via miscRoutes).
- `chatController.js` — sessions, messages, stream, settings, sync, submit-query.
- `adminChatController.js` — admin chat.
- `blogController.js` / `blogCommentController.js` — published blogs + comments.
- `galleryController.js` — public gallery.
- `kundliController.js` — kundli requests, settings, payment, webhook.
- `localTaxiController.js` / `longDistanceCabController.js` — travel bookings.
- `seoController.js` — public SEO config, slug redirect.
- `homepageController.js` — public homepage, testimonials.

## Services (summary)

- `tokenService.js` — `signJwt`/`verifyJwt`, `setAuthCookie`/`clearAuthCookie`.
- `otpService.js` — OTP generation/hashing/verification, expiry.
- `emailService.js` — Nodemailer: verification OTP, password reset, booking confirmation.
- `paymentService.js` — Cashfree order creation + webhook HMAC verification.
- `paymentRules.js` — `evaluateBookingPaymentPolicy`, `BOOKING_CONFIRMED_OR_LATER`, `isCashPaymentMethod`.
- `newsletterService.js` / `newsletterRules.js` — subscribe/unsubscribe.
- `kundliRules.js` — kundli business rules.
- `homepageService.js` / `homepageRules.js` — homepage data assembly.
- `seoService.js` / `seoRules.js` — SEO rules/automation.
- `seoAutomationService.js`, `seoJobQueueService.js` — SEO job worker.
- `aeoGeoRules.js` — AEO/GEO rules.
- `chatbot/chatService.js` — RAG chat service.
- `ai/aiProvider.js`, `ai/geminiProvider.js`, `ai/openaiProvider.js` — AI providers.
- `embeddings/embeddingService.js` — embeddings.
- `indexingProvidersService.js` — search indexing.
- `travelBookingRules.js` — travel booking constants.

## Models (~30)

Core domain: `User`, `Admin`, `Booking`, `Puja`, `Category`, `Pandit`, `GalleryItem`, `GalleryCategory`, `Blog`, `BlogComment`, `Testimonial`, `Notification`, `NewsletterSubscriber`, `LocalTaxiBooking`, `LongDistanceCabBooking`, `KundliRequest`, `KundliServiceSetting`, `Payment`.
Platform: `HomepageSettings`, `Setting`, `SeoSetting`, `SeoAudit`, `ContactEnquiry`, `CustomerQuery`.
Chat/AI: `ChatSession`, `ChatMessage`, `ChatKnowledge`, `ChatbotSettings`.
SEO/ops: `WebsiteUrl`, `WebsiteChangeLog`, `SlugRedirect`, `IndexingJob`, `IndexingHistory`.

## Entry (`server.js`)
Connects DB, creates app, starts SEO job worker, listens on `env.port`, graceful shutdown on SIGINT/SIGTERM (stops worker, disconnects DB).

## Env Config (`src/config/env.js`)
Loads `.env.${NODE_ENV}` then `.env`. Validates `MONGODB_URI` + `JWT_SECRET` in production. Exposes `env` object: port, nodeEnv, mongoUri, jwtSecret/expires/cookie, Brevo API key/from/reply-to, OTP, payment (Cashfree), uploadDir, frontendDistDir, AI (gemini/openai), vector search, RAG, chatbot contacts, GSC/Bing, SEO job worker.

## DB Config (`src/config/db.js`)
`connectDatabase` — Mongoose connect with `strictQuery: true`, `autoIndex: !isProd`, 10s server selection timeout. `disconnectDatabase`.

## Key Observations / Issues

- Duplicate `/api/*` aliases for several route groups (taxi, cab, newsletter, homepage, testimonials, seo) — candidate for dedup.
- `/create-order` and `/orders` both map to `createPaymentOrder` (duplicate).
- `paymentRoutes` webhook captures raw body before JSON parse for HMAC.
- `express.json` limit 5mb.
- General rate limit 300/15min on `/api/`; auth/payment/chat/comment have stricter sub-limiters.
