# Component & Page Inventory

## Public Pages (lazy-loaded except HomePage)

| Page | Path | Route Guard | Lazy |
|------|------|-------------|------|
| HomePage | `/` | — | No (eager) |
| AboutPage | `/about` | — | Yes |
| AllPujasPage | `/pujas` | — | Yes |
| PujaDetailPage | `/pujas/:slug` | — | Yes |
| PujaAliasRedirect | `/puja/:slug` | — | Yes (redirects to /pujas/:slug) |
| CategoriesPage | `/puja-categories` | — | Yes |
| CategoryDetailPage | `/puja-categories/:categorySlug` | — | Yes |
| TestimonialsPage | `/testimonials` | — | Yes |
| GalleryPage | `/gallery` | — | Yes |
| BlogListPage | `/blog` | — | Yes |
| BlogDetailPage | `/blog/:slug` | — | Yes |
| KundliMakingPage | `/kundli-making` | — | Yes |
| TaxiBookingHubPage | `/taxi-booking` | — | Yes |
| LocalTaxiDetailPage | `/taxi-booking/ujjain-darshan`, `/nalckheda-darshan`, `/omkareshwar-darshan`, `/indore-visiting` | — | Yes |
| LongDistanceCabPage | `/cab-booking` | — | Yes |
| ContactPage | `/contact` | — | Yes |
| FaqsPage | `/faqs` | — | Yes |
| LegalPage | `/privacy-policy`, `/terms-and-conditions`, `/cancellation-refund-policy`, `/booking-policy` | — | Yes |
| NewsletterUnsubscribePage | `/newsletter/unsubscribe`, `/newsletter/unsubscribe/:token` | — | Yes |
| NotFoundPage | `*` | — | Yes |

## Auth Pages (`PublicOnlyRoute`)

| Page | Path | Role |
|------|------|------|
| UserLoginPage | `/login` | USER |
| UserSignupPage | `/signup` | USER |
| VerifyEmailPage | `/verify-email` | USER |
| ForgotPasswordPage | `/forgot-password` | USER |
| ResetPasswordPage | `/reset-password` | USER |
| AdminLoginPage | `/admin/login` | ADMIN |
| ForbiddenPage | `/403` | — |

## Authenticated Booking Routes (`UserProtectedRoute`)

| Page | Path |
|------|------|
| BookingPage | `/book-puja` |
| KundliPaymentPage | `/kundli-making/payment/:requestId` |
| KundliSuccessPage | `/kundli-making/success/:requestId` |

## User Portal (`UserProtectedRoute` -> `/user`)

| Page | Path |
|------|------|
| UserPortalLayout | `/user` (layout) |
| UserDashboardPage | `/user/dashboard`, index |
| UserBookingsPage | `/user/bookings` |
| UserBookingTrackingPage | `/user/booking-tracking` |
| UserKundliRequestsPage | `/user/kundli-requests` |
| UserTaxiCabBookingsPage | `/user/taxi-bookings` |
| UserAssignedPanditsPage | `/user/pandits` |
| UserNotificationsPage | `/user/notifications` |
| UserProfilePage | `/user/profile` |
| UserChangePasswordPage | `/user/change-password` |
| UserSupportPage | `/user/support` |

## Admin Portal (`AdminProtectedRoute` -> `/admin`)

| Page | Path |
|------|------|
| AdminPortalLayout | `/admin` (layout) |
| AdminDashboardPage | `/admin/dashboard`, index |
| AdminBookingsPage | `/admin/bookings` (presetMode ALL/PENDING/CONFIRMED) |
| AdminBookingDetailPage | `/admin/bookings/:bookingId` |
| AdminUsersPage | `/admin/users` |
| AdminUserDetailPage | `/admin/users/:userId` |
| AdminPanditsPage | `/admin/pandits` |
| AdminPanditFormPage | `/admin/pandits/add`, `/admin/pandits/:panditId/edit` |
| AdminPanditDetailPage | `/admin/pandits/:panditId` |
| AdminPujasPage | `/admin/pujas` |
| AdminPujaFormPage | `/admin/pujas/add`, `/admin/pujas/:pujaId/edit` |
| AdminCategoriesPage | `/admin/categories` |
| AdminCalendarPage | `/admin/calendar` |
| AdminPaymentsPage | `/admin/payments` |
| AdminNotificationsPage | `/admin/notifications` |
| AdminReportsPage | `/admin/reports` |
| AdminSettingsPage | `/admin/settings` |
| AdminChatQueriesPage | `/admin/chat-queries` |
| AdminBlogsPage | `/admin/blogs` |
| AdminBlogFormPage | `/admin/blogs/add`, `/admin/blogs/:id/edit` |
| AdminBlogDetailPage | `/admin/blogs/:id` |
| AdminBlogCommentsPage | `/admin/blog-comments` |
| AdminGalleryPage | `/admin/gallery` |
| AdminGalleryFormPage | `/admin/gallery/add`, `/admin/gallery/:id/edit` |
| AdminGalleryDetailPage | `/admin/gallery/:id` |
| AdminGalleryCategoriesPage | `/admin/gallery/categories` |
| AdminKundliRequestsPage | `/admin/kundli` |
| AdminKundliDetailPage | `/admin/kundli/:id` |
| AdminKundliSettingsPage | `/admin/kundli/settings` |
| AdminLocalTaxiBookingsPage | `/admin/taxi-bookings` |
| AdminLongDistanceCabBookingsPage | `/admin/cab-bookings` |
| AdminNewsletterSubscribersPage | `/admin/newsletter` |
| AdminHomepageSettingsPage | `/admin/homepage` |
| AdminTestimonialsPage | `/admin/testimonials` |
| AdminSeoPage | `/admin/website-seo` (`/admin/seo` redirects here) |

## Reusable Components

### Common
- `Seo.tsx` — SEO meta + JSON-LD schema component
- `SectionHeading.tsx` — section heading
- `SafeImage.tsx` — safe image rendering
- `Breadcrumbs.tsx` — breadcrumb navigation
- `ToastContainer.tsx` — toast notifications

### Home Sections
- `HeroSection.tsx` — hero banner
- `FeaturedServicesSection.tsx` — featured services
- `ServicesSection.tsx` — services (puja/kundli/taxi/cab)
- `LatestBlogsSection.tsx` — latest blogs
- `TestimonialsSection.tsx` — testimonials carousel
- `WhyChooseUsSection.tsx` — why choose us
- `HowItWorksSection.tsx` — how it works steps
- `HomePageCTA.tsx` — final CTA

### Booking
- `PujaModeSelector.tsx` — online/offline mode selector
- `BookingCalendar.tsx` — booking calendar

### Travel
- `LocalTaxiBookingForm.tsx` — local taxi booking form
- `LongDistanceCabBookingForm.tsx` — long-distance cab booking form

### Footer
- `Footer.tsx` — site footer
- `NewsletterForm.tsx` — newsletter signup

## Layouts
- `Layout` (`src/components/layout/Layout`) — public site shell (header + footer) wrapping public routes.
- `UserPortalLayout` — user dashboard layout.
- `AdminPortalLayout` — admin panel layout.

## Route Guards
- `UserProtectedRoute.tsx`
- `AdminProtectedRoute.tsx`
- `PublicOnlyRoute.tsx`
- `RoleBasedRoute.tsx`

## Context Providers
- `AppContext.tsx`
- `SeoConfigContext.tsx`
- `DataStoreContext.tsx`

## Auth Contexts
- `AuthProvider.tsx`
- `UserAuthContext.tsx`
- `AdminAuthContext.tsx`
