# API Documentation

## Conventions

- Base URL: `env.siteUrl` (default `http://localhost:3000` dev). API prefix `/api/v1`.
- Auth: JWT via httpOnly cookie `poojan_token` or `Authorization: Bearer <token>`.
- Response envelope: `{ success: boolean, data?, message?, code?, details? }`.
- Error envelope: `{ success: false, code, message, details? }`.
- Rate limits: general `/api/` 300 req/15min; auth/payment/chat/comment stricter sub-limiters.

## Public SEO & Discovery Endpoints (mounted at app root, no auth)

| Method | Endpoint | Controller | Description |
|--------|----------|------------|-------------|
| GET | `/sitemap.xml` | seoController.getSitemapXml | Dynamic sitemap from MongoDB |
| GET | `/robots.txt` | seoController.getRobotsTxt | Dynamic robots.txt |
| GET | `/llms.txt` | seoController.getLlmsTxt | AI discovery file |
| GET | `/llms-full.txt` | seoController.getLlmsFullTxt | Full AI discovery file |
| GET | `/rss.xml` | seoController.getBlogRssXml | Blog RSS |

## Health

| Method | Endpoint | Auth | Controller | Description |
|--------|----------|------|------------|-------------|
| GET | `/api/v1/health` | None | app.js inline | Health check, returns env + timestamp |

## Authentication (`/api/v1/auth`)

| Method | Endpoint | Auth | Body | Description |
|--------|----------|------|------|-------------|
| POST | `/register` | None (rate-limited) | firstName, lastName, username, email, address, password, avatar(file) | Register user; requires avatar; sends email OTP |
| POST | `/verify-email` | None (rate-limited) | email, otp | Verify email OTP |
| POST | `/resend-otp` | None (rate-limited) | email | Resend verification OTP (cooldown) |
| POST | `/login` | None (rate-limited) | identifier, password, rememberMe | Login user; sets httpOnly cookie |
| POST | `/admin/login` | None (rate-limited) | identifier, password, rememberMe | Login admin; sets httpOnly cookie |
| POST | `/logout` | None | — | Clear auth cookie |
| GET | `/me` | authenticate | — | Get current session |
| POST | `/forgot-password` | None (rate-limited) | email | Password reset link (neutral response) |
| POST | `/reset-password` | None (rate-limited) | token, password | Reset password |

## Users (`/api/v1/users`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| (routes defined in userRoutes.js) | | authenticate | User profile routes |

## Pandits (`/api/v1/pandits`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/` | authenticate, authorize(ADMIN) | List pandits |
| GET | `/:id` | authenticate, authorize(ADMIN) | Get pandit |
| POST | `/` | authenticate, authorize(ADMIN) + avatar upload | Create pandit |
| PUT | `/:id` | authenticate, authorize(ADMIN) + avatar upload | Update pandit |
| DELETE | `/:id` | authenticate, authorize(ADMIN) | Delete pandit |

## Categories (`/api/v1/categories`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/` | None | listCategories |
| GET | `/:slug` | None | getCategoryBySlug |
| POST | `/` | authenticate, authorize(ADMIN) + image upload | Create category |
| PUT | `/:id` | authenticate, authorize(ADMIN) + image upload | Update category |
| DELETE | `/:id` | authenticate, authorize(ADMIN) | Delete category |

## Pujas (`/api/v1/pujas`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/` | None | listPujas |
| GET | `/slug/:slug` | None | getPujaBySlug |
| GET | `/:id` | None | getPujaById |
| POST | `/` | authenticate, authorize(ADMIN) + image upload | Create puja |
| PUT | `/:id` | authenticate, authorize(ADMIN) + image upload | Update puja |
| DELETE | `/:id` | authenticate, authorize(ADMIN) | Delete puja |

## Bookings (`/api/v1/bookings`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/` | authenticate, authorize(USER) | createBooking — capacity check, payment policy |
| GET | `/my` | authenticate, authorize(USER) | getMyBookings |
| PATCH | `/:id/cancel` | authenticate, authorize(USER) | cancelMyBooking |
| GET | `/admin/all` | authenticate, authorize(ADMIN) | listAllBookingsAdmin |
| PATCH | `/admin/:id` | authenticate, authorize(ADMIN) | updateBookingAdmin |
| GET | `/:id` | authenticate, authorize(USER, ADMIN) | getBookingDetails |

## Payments (`/api/v1/payments`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/config` | None | getPaymentConfig — gateway env |
| POST | `/webhook` | None (webhook limiter, raw body) | handlePaymentWebhook — Cashfree HMAC verify |
| GET | `/admin/all` | authenticate, authorize(ADMIN) | listPaymentsAdmin |
| POST | `/admin/:paymentId/mark-cash-received` | authenticate, authorize(ADMIN) | markCashPaymentReceived |
| POST | `/create-order` | authenticate, authorize(USER) | createPaymentOrder |
| POST | `/orders` | authenticate, authorize(USER) | createPaymentOrder (duplicate) |
| GET | `/verify/:orderId` | authenticate, authorize(USER, ADMIN) | verifyPaymentByOrderId |
| POST | `/verify` | authenticate, authorize(USER, ADMIN) | verifyPaymentByOrderId |
| GET | `/booking/:bookingId` | authenticate, authorize(USER, ADMIN) | getPaymentsForBooking |
| POST | `/:paymentId/retry` | authenticate, authorize(USER) | retryPayment |
| GET | `/:paymentId` | authenticate, authorize(USER, ADMIN) | getPaymentById |

## Admin Payments (`/api/v1/admin/payments`)
Mirrors admin payment routes.

## Dashboard (`/api/v1/dashboard`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/admin` | authenticate, authorize(ADMIN) | getAdminDashboardStats |
| GET | `/user` | authenticate, authorize(USER) | getUserDashboardStats |

## Notifications (`/api/v1/notifications`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/` | authenticate, authorize(USER, ADMIN) | listMyNotifications |
| PATCH | `/read-all` | authenticate, authorize(USER, ADMIN) | markAllNotificationsRead |
| PATCH | `/:id/read` | authenticate, authorize(USER, ADMIN) | markNotificationRead |

## Chat (`/api/v1/chat`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/settings` | None | getPublicChatbotSettings |
| POST | `/sessions` | optionalAuthenticate | createChatSession |
| GET | `/sessions/:sessionId/messages` | optionalAuthenticate | getChatSessionMessages |
| POST | `/messages` | optionalAuthenticate (rate-limited) | sendChatMessage |
| POST | `/stream` | optionalAuthenticate (rate-limited) | streamChatMessage (SSE) |
| POST | `/submit-query` | optionalAuthenticate (rate-limited) | submitCustomerQuery |
| POST | `/knowledge/sync` | authenticate, authorize(ADMIN) | triggerKnowledgeSync |
| GET | `/knowledge/status` | authenticate, authorize(ADMIN) | getKnowledgeSyncStatus |

## Admin Chat (`/api/v1/admin/chat`)
Admin chat routes.

## Blogs (`/api/v1/blogs`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/` | None | listPublishedBlogs |
| GET | `/featured` | None | listFeaturedBlogs |
| GET | `/:slug/comments` | None | listApprovedCommentsBySlug |
| GET | `/:slug` | None | getPublishedBlogBySlug |
| POST | `/:blogId/comments` | authenticate, authorize(USER) (rate-limited) | createBlogComment (PENDING) |

## Admin Blogs / Blog Comments / Gallery / Kundli / Taxi / Cab / Newsletter / Homepage / Testimonials / SEO

Admin routes follow `authenticate, authorize(ADMIN)` pattern for mutations; public GET routes return only published/active/approved records.

### Kundli (`/api/v1/kundli`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/settings` | None | getPublicKundliSettings |
| POST | `/payment/webhook` | None (raw body HMAC) | handleKundliPaymentWebhook |
| POST | `/requests` | authenticate, authorize(USER) | createKundliRequest |
| GET | `/my-requests` | authenticate, authorize(USER) | listMyKundliRequests |
| GET | `/my-requests/:id` | authenticate, authorize(USER) | getMyKundliRequestById |
| POST | `/:requestId/create-payment` | authenticate, authorize(USER) | createKundliPaymentOrder |
| POST | `/:requestId/retry-payment` | authenticate, authorize(USER) | retryKundliPayment |
| GET | `/:requestId/payment-status` | authenticate, authorize(USER, ADMIN) | getKundliPaymentStatus |

### Local Taxi (`/api/v1/taxi-bookings`)
POST `/` (create), GET `/my-bookings`, GET `/:id` — all `authenticate, authorize(USER)`.

### Long Distance Cab (`/api/v1/cab-bookings`)
Same pattern as local taxi.

### Newsletter (`/api/v1/newsletter`)
POST `/subscribe` (public, rate-limited), GET `/unsubscribe/:token` (public), POST `/unsubscribe` (public).

### Homepage (`/api/v1/homepage`)
GET `/` — public, returns homepage config + active/published/approved records.

### Testimonials (`/api/v1/testimonials`)
GET `/` (public, approved), POST `/` (public, rate-limited, submit).

### SEO (`/api/v1/seo`)
GET `/config` (public SEO config), GET `/redirect` (slug redirect lookup).

## Misc (`/api/v1` via miscRoutes)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/settings` | None | getPlatformSettings |
| PUT | `/settings` | authenticate, authorize(ADMIN) | updatePlatformSettings |
| POST | `/contact` | None | submitContactEnquiry |
| GET | `/contact` | authenticate, authorize(ADMIN) | listEnquiriesAdmin |

## Duplicate / Alias Endpoints

The following route groups are mounted twice (canonical `/api/v1/*` + alias `/api/*`):
- taxi-bookings, cab-bookings, newsletter, homepage, testimonials, seo (incl. admin variants)
- `/create-order` and `/orders` both map to `createPaymentOrder`

## Verified Observations

- All mutating routes require `authenticate` + appropriate `authorize` role.
- Public GET routes return only active/published/approved records.
- Webhooks capture raw body for HMAC verification before JSON parsing.
- Payment order creation and verification are gated behind auth.
- Duplicate route mounting is present (see above).
