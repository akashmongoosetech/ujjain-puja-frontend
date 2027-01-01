# Security Audit

## Scope
Authentication, authorization, CORS, rate limiting, input validation, injection protection, file upload, secrets, payment webhook, admin protection. No secrets printed.

## 1. Authentication

| Mechanism | Implementation | Assessment |
|-----------|---------------|------------|
| User login | `authController.loginUser` — identifier (email/username/mobile) + password bcrypt verify | ✓ |
| Admin login | `authController.loginAdmin` | ✓ |
| JWT | jsonwebtoken, `signJwt`/`verifyJwt` in `tokenService.js`, httpOnly cookie `poojan_token` | ✓ |
| Cookie | `setAuthCookie`/`clearAuthCookie`, `credentials: 'include'` from frontend | ✓ |
| Password hashing | bcryptjs `hashSecret`/`verifySecret` in `otpService.js` | ✓ |
| Email verification | OTP (6-digit) hashed, expiry, attempts, lockout; required before login | ✓ |
| Password reset | Opaque reset token, hash + expiry, single-use (null after use), neutral forgot-password response (anti-enumeration) | ✓ |
| Session restore | Frontend `authApi.me('USER')` on mount | ✓ |
| Logout | Clear httpOnly cookie | ✓ |

Security notes:
- JWT secret has insecure dev default (`dev_only_change_this_secret_before_deploy_32chars`) — must be changed in prod (env.js validates presence in prod).
- JWT in httpOnly cookie + frontend also stores in localStorage via `getStoredAuthToken` — dual storage; cookie is authoritative on backend.
- `authenticate` enforces `status === 'ACTIVE'` and `isEmailVerified` for users; `deletedAt` filter.

## 2. Authorization

| Control | Implementation | Assessment |
|---------|---------------|------------|
| Role middleware | `authorize('USER'|'ADMIN')` | ✓ |
| Admin routes | `authenticate, authorize('ADMIN')` on all admin mutations | ✓ |
| User data isolation | `getBookingDetails` checks `booking.userId === req.auth.id` for users | ✓ |
| Optional auth | `optionalAuthenticate` for public chat (no crash on invalid token) | ✓ |
| Admin-only fields | `select: false` on internalNotes, adminNotes, webhookEvents, embeddings, paymentSessionId | ✓ |

## 3. CORS

- `cors({ origin: allowlist check, credentials: true })` — rejects origins not in `env.allowedOrigins`.
- Default allowed origins: `http://localhost:3000,http://localhost:5173`.
- Production must set `FRONTEND_URL` to actual domain.
- Non-allowed origin returns error (not reflected) — secure.

## 4. Rate Limiting

| Limiter | Scope | Window | Max |
|---------|-------|--------|-----|
| General | `/api/` | 15 min | 300 |
| Auth | register/login/otp | 15 min | 30 |
| Payment mutation | create-order/orders/retry | 15 min | 40 |
| Webhook | payment/kundli webhook | 1 min | 120 |
| Kundli submit | `/kundli/requests` | 10 min | 20 |
| Kundli payment | create-payment/retry-payment | 5 min | 30 |
| Taxi submit | local taxi | 10 min | 15 |
| Cab submit | long-distance cab | 10 min | 15 |
| Comment | blog comments | 10 min | 15 |
| Newsletter subscribe | subscribe | 15 min | 10 |
| Newsletter unsubscribe | unsubscribe | 15 min | 20 |
| Chat message | `/messages`, `/stream` | 1 min | 25 |
| Query submit | `/submit-query` | 15 min | 10 |
| Testimonial submit | submit | 15 min | 5 |

✓ Comprehensive rate limiting.

## 5. Input Validation

- `express-validator` validators per route (`commonValidators.js`, `paymentValidators.js`, `kundliValidators.js`, `blogValidators.js`, `newsletterValidators.js`, `chatValidators.js`, `travelValidators.js`, `homepageValidators.js`).
- `validateRequest` middleware returns 400 on validation failure.
- Zod on frontend (`@hookform/resolvers`).
- Mongoose schema validation on models.
- `express-mongo-sanitize` — NoSQL injection protection ✓
- `htmlSanitizer.js` utility — HTML sanitization available.

## 6. Injection Protection

- NoSQL injection: `express-mongo-sanitize` + Mongoose casting ✓
- SQL injection: N/A (MongoDB, no SQL)
- XSS: helmet (some headers), htmlSanitizer available; frontend renders user content (testimonials, reviews, blog comments) — need output encoding confirmation. Blog comments PENDING by default (moderation) ✓
- Command injection: no shell command execution from user input found.

## 7. CSRF

- Same-site httpOnly cookie not explicitly confirmed (setAuthCookie implementation in tokenService.js not read). Cookie-based auth with `credentials: 'include'` is CSRF-vulnerable unless SameSite=Strict/Lax + CSRF token. **Verification needed** — `setAuthCookie`/`clearAuthCookie` in `tokenService.js` not fully audited for SameSite.

## 8. File Upload Security

- `multer` disk storage via `createImageUploader(dir)`.
- `maxUploadSizeBytes` default 2 MB (`MAX_UPLOAD_SIZE_MB`).
- errorHandler handles `multer.MulterError` (LIMIT_FILE_SIZE) -> 400.
- File type validation not confirmed (image-only restriction not verified in upload.js — partially read).
- Uploads served statically at `/${env.uploadDir}`.

## 9. API Security

- `app.set('trust proxy', 1)` — correct for behind-proxy deployments.
- Helmet security headers (crossOriginResourcePolicy: cross-origin for images).
- General JSON body limit 5mb.
- Raw-body capture for webhook endpoints before JSON parse (HMAC verification).
- `notFoundHandler` + `errorHandler` (500 masked in prod, details stripped).

## 10. Sensitive Information Exposure

- 500 errors masked in production (`env.isProd`).
- `toJSON` transforms strip: `__v`, `passwordHash`, `emailOtp*`, `resetPassword*`, `internalNotes`, `adminNotes`, `webhookEvents`, `paymentSessionId`, `embedding`, `ownerTokenHash`, `lastInteractionId`.
- Error handler strips details in prod for 500+.

## 11. Environment Secrets

- `.env` files not committed (templates only).
- `env.js` validates `MONGODB_URI` + `JWT_SECRET` in production.
- AI keys, SMTP, Cashfree keys server-side only.
- Default dev JWT secret flagged as insecure.

## 12. Payment Verification

- Cashfree webhook: raw body captured, HMAC-SHA256 verified in controller (`handlePaymentWebhook`).
- `paymentRoutes/webhook` rate-limited (120/min).
- Online Cashfree payments cannot be manually marked PAID (bookingController guard).
- Payment webhook verified before marking PAID.

## 13. Webhook Verification

- Cashfree webhook HMAC verified.
- Kundli payment webhook HMAC verified (`handleKundliPaymentWebhook`, no JWT middleware — public but signature-verified).

## 14. Admin Route Protection

- All admin routes: `authenticate, authorize('ADMIN')`.
- Admin login separate from user login.
- Admin status ACTIVE check in `authenticate`.

## 15. Session Management

- JWT httpOnly cookie with expiry (7d / 30d rememberMe).
- No explicit refresh token rotation.
- No session revocation list (JWT stateless until expiry).
- Cookie SameSite not confirmed.

## Vulnerability Classification

| Severity | Issue | Location |
|----------|-------|----------|
| High | JWT secret dev default if not overridden in prod | env.js |
| Medium | CSRF: SameSite on auth cookie not confirmed | tokenService.js (not audited) |
| Medium | File type validation on uploads not confirmed | middleware/upload.js |
| Low | Dual token storage (cookie + localStorage) inconsistency | apiClient.ts / UserAuthContext |
| Informational | No session revocation / refresh rotation | authController |
| Informational | Output encoding for user-generated content not confirmed | blog comments, testimonials |

## Recommendations

- Confirm/set `SameSite=Strict` (or Lax) + `Secure` on auth cookie in production.
- Confirm image MIME-type restriction in `createImageUploader`.
- Add output encoding / CSP for user-generated content (testimonials, blog comments).
- Rotate JWT secret in production; remove dev default reliance.
