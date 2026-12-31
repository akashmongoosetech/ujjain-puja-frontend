# Phase 1 — Deep Frontend Architecture & Backend Requirements Audit

**Project:** Ujjain Puja (Poojan) Booking Platform  
**Stack:** React 19 + TypeScript + Vite 8 + Tailwind CSS v4 + React Router v7 + React Hook Form + Zod + Recharts + Framer Motion + Lucide React

## 1. Existing Frontend Structure & Pages
- **Public Pages (15):** `HomePage`, `AboutPage`, `AllPujasPage`, `PujaDetailPage` (`/pujas/:slug` & `/puja/:slug`), `CategoriesPage`, `CategoryDetailPage`, `TestimonialsPage`, `GalleryPage`, `BlogListPage`, `BlogDetailPage`, `ContactPage`, `FaqsPage`, `LegalPage`, `BookingPage` (protected), `NotFoundPage`.
- **Auth Pages (6):** `UserLoginPage`, `UserSignupPage`, `VerifyEmailPage`, `ForgotPasswordPage`, `ResetPasswordPage`, `AdminLoginPage`, `ForbiddenPage`. (No `/admin/signup` exists.)
- **User Portal (8):** `UserDashboardPage` (Assigned Pandit removed; live Booking Status shown), `UserBookingsPage`, `UserBookingTrackingPage`, `UserAssignedPanditsPage` (route retained, sidebar link removed), `UserNotificationsPage`, `UserProfilePage`, `UserChangePasswordPage`, `UserSupportPage`.
- **Admin Portal (17):** `AdminDashboardPage`, `AdminBookingsPage` (All / Pending / Confirmed), `AdminBookingDetailPage`, `AdminUsersPage` (listing only Details + Activate/Deactivate), `AdminUserDetailPage` (Edit User, status toggle, Delete User modal), `AdminPanditsPage`, `AdminPanditFormPage` (Add & Edit), `AdminPanditDetailPage`, `AdminPujasPage`, `AdminPujaFormPage` (editable unique slug, feature image upload, dynamic category, Online/Offline mode config), `AdminCategoriesPage` (full CRUD + safe delete reassignment), `AdminCalendarPage`, `AdminPaymentsPage`, `AdminNotificationsPage`, `AdminReportsPage`, `AdminSettingsPage`.

## 2. Installed Frontend Dependencies
| Package | Purpose |
|---|---|
| `react` / `react-dom` 19 | UI rendering |
| `react-router-dom` 7 | Client-side routing & protected route guards |
| `react-hook-form` + `zod` + `@hookform/resolvers` | Form state & schema validation |
| `tailwindcss` 4 (`@tailwindcss/vite`) | Design tokens & responsive styling |
| `lucide-react` | Iconography |
| `recharts` | Admin analytics charts |
| `date-fns` | Booking calendar & date formatting |
| `framer-motion` | Smooth UI transitions |

## 3. Existing Static / localStorage Data Sources Replaced by Backend
All of the following currently persist in browser `localStorage` via `DataStoreContext` and are mapped directly to MongoDB collections in `/backend/src/models/`:
- `ujjain_puja_users_v1` → `users` (`User.js`)
- `ujjain_puja_admins_v1` → `admins` (`Admin.js`, seeded from env)
- `ujjain_puja_categories_v1` → `categories` (`Category.js`)
- `ujjain_puja_catalog_v1` → `pujas` (`Puja.js`, referencing `Category` ObjectId)
- `ujjain_puja_pandits_v1` → `pandits` (`Pandit.js`)
- `ujjain_puja_managed_bookings_v1` → `bookings` (`Booking.js`, referencing `User`, `Puja`, `Pandit`)
- `ujjain_puja_notifications_v1` → `notifications` (`Notification.js`)
- `ujjain_puja_settings_v1` → `settings` (`Setting.js`)
- Simulated payments → `payments` (`Payment.js`, Razorpay order + HMAC verification)
- Contact form (`ContactPage`) → `contactenquiries` (`ContactEnquiry.js`)

## 4. Required Backend API Endpoints (`/api/v1`)
- **Auth:** `POST /auth/register` (multipart), `POST /auth/verify-email`, `POST /auth/resend-otp`, `POST /auth/login`, `POST /auth/admin/login`, `POST /auth/logout`, `GET /auth/me`, `POST /auth/forgot-password`, `POST /auth/reset-password`
- **Users:** `GET/PUT /users/me`, `PATCH /users/me/password`, `GET /users`, `GET/PUT/DELETE /users/:id`, `PATCH /users/:id/status`
- **Pandits (Admin):** `GET/POST /pandits`, `GET/PUT/DELETE /pandits/:id`
- **Categories:** `GET /categories`, `GET /categories/:slug`, `POST /categories`, `PUT/DELETE /categories/:id` (requires `reassignToCategoryId` when associated Pujas exist)
- **Pujas:** `GET /pujas`, `GET /pujas/slug/:slug`, `GET /pujas/:id`, `POST /pujas`, `PUT/DELETE /pujas/:id`
- **Bookings:** `POST /bookings`, `GET /bookings/my`, `GET /bookings/:id`, `PATCH /bookings/:id/cancel`, `GET /bookings/admin/all`, `PATCH /bookings/admin/:id`
- **Payments:** `POST /payments/orders`, `POST /payments/verify`, `POST /payments/webhook`, `GET /payments/admin/all`
- **Dashboards:** `GET /dashboard/admin`, `GET /dashboard/user`
- **Notifications:** `GET /notifications`, `PATCH /notifications/read-all`, `PATCH /notifications/:id/read`
- **Settings & Contact:** `GET/PUT /settings`, `POST/GET /contact`

## 5. Key Security & Integration Notes
1. **No Secret Keys in Frontend:** Razorpay secrets, JWT secret, SMTP credentials, and MongoDB URI live exclusively in `/backend/.env`.
2. **Backend Authoritative Pricing & Capacity:** Booking totals, per-mode daily capacity limits, and pandit schedule conflicts are enforced inside `bookingController.js`.
3. **Field Redaction:** `passwordHash`, OTP hashes/attempts, reset tokens, and admin-only `internalNotes` are excluded from API responses (`select: false` + role sanitization).
4. **Workspace Layout Constraint:** In AI Studio, the root folder hosts the live Vite preview on port `3000`. The standalone pure-JavaScript backend lives at `/backend/`. When exporting locally, move the root frontend files into `Poojan-Application/frontend/` alongside `Poojan-Application/backend/`.
