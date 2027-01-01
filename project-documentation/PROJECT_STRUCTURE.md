# Project Structure

## Root Monorepo

`F:\projects22\ujjain-pooja-main\`

```
ujjain-pooja-main/
├── ujjain-pooja-frontend/   # Frontend application
├── ujjain-pooja-backend/    # Backend API
└── project-documentation/   # This Phase 1 audit (created by analysis)
```

## Frontend Directory Tree

`ujjain-pooja-frontend/`

```
.env                          # Frontend env (local)
.env.example                  # Frontend env template
.env.production               # Frontend production env
.gitignore
.nvmrc
bun.lock
index.html                    # Vite entry, SEO meta, JSON-LD, Google Fonts
metadata.json
package.json                  # React 19, Vite 8, Tailwind v4, deps
package-lock.json
tsconfig.json                 # TS path alias "@/*" -> "./*"
vite.config.ts                # Tailwind plugin, react plugin, asset copy, HMR toggle
README.md
docs/
  FRONTEND_AUDIT.md
  CHATBOT_RAG_ARCHITECTURE.md
scripts/
  prerender.mjs               # Build-time prerender for static route shells
public/
  assets/
    kundli/*.jpg              # Kundli hero/chart/zodiac/pandit/books images
    taxi/*.jpg                # Taxi/hero/darshan images
src/
  main.tsx                    # React root entry
  index.css                   # Tailwind imports + design tokens
  App.tsx                     # Route definitions + lazy-loaded pages
  types/                      # TypeScript type definitions
    index.ts, blog.ts, chat.ts, gallery.ts, homepage.ts, kundli.ts,
    newsletter.ts, payment.ts, seo.ts, travel.ts
  auth/                       # Authentication layer
    AuthProvider.tsx
    AdminAuthContext.tsx
    UserAuthContext.tsx
    authTypes.ts
    authService.ts
    permissionService.ts
    passwordService.ts
    roleService.ts
    sessionService.ts         # localStorage demo session helper
    authLogic.test.ts
    routeGuards/
      UserProtectedRoute.tsx
      AdminProtectedRoute.tsx
      PublicOnlyRoute.tsx
      RoleBasedRoute.tsx
  context/                    # React context providers
    AppContext.tsx
    SeoConfigContext.tsx
    DataStoreContext.tsx
  services/                   # API service modules
    apiClient.ts              # Fetch wrapper, ApiClientError, token storage, resolveUploadUrl
    poojanApi.ts              # authApi + userApi
    homepageApi.ts
    seoApi.ts
    galleryApi.ts
    kundliApi.ts
    travelApi.ts
    blogApi.ts
    newsletterApi.ts
    chatApi.ts
    poojanApi.ts
    cashfreeCheckout.ts
  data/                       # Static content / fallback data
    blogs.ts, categories.ts, faqs.ts, gallery.ts, images.ts,
    kundliContent.ts, packages.ts, pujas.ts, pujasPart1.ts, pujasPart2.ts,
    sacredPlaces.ts, testimonials.ts, travelContent.ts, seedStore.ts
  components/                 # Reusable UI components
    common/
      Seo.tsx, SectionHeading.tsx, SafeImage.tsx, Breadcrumbs.tsx, ToastContainer.tsx
    home/
      HeroSection.tsx, FeaturedServicesSection.tsx, ServicesSection.tsx,
      LatestBlogsSection.tsx, TestimonialsSection.tsx, WhyChooseUsSection.tsx,
      HowItWorksSection.tsx, HomePageCTA.tsx
    booking/
      PujaModeSelector.tsx, BookingCalendar.tsx
    travel/
      LocalTaxiBookingForm.tsx, LongDistanceCabBookingForm.tsx
    footer/
      Footer.tsx, NewsletterForm.tsx
    layout/                   # Layout shell (referenced in App.tsx)
  pages/                      # Route pages (all lazy except HomePage)
    Home/HomePage.tsx
    About/AboutPage.tsx
    Pujas/AllPujasPage.tsx
    PujaDetails/PujaDetailPage.tsx
    Categories/CategoriesPage.tsx
    Categories/CategoryDetailPage.tsx
    Booking/BookingPage.tsx
    Testimonials/TestimonialsPage.tsx
    Gallery/GalleryPage.tsx
    Blog/BlogListPage.tsx, Blog/BlogDetailPage.tsx
    Kundli/KundliMakingPage.tsx, KundliMakingPage.tsx, KundliPaymentPage.tsx, KundliSuccessPage.tsx
    Taxi/TaxiBookingHubPage.tsx, LocalTaxiDetailPage.tsx, LongDistanceCabPage.tsx
    Contact/ContactPage.tsx
    FAQs/FaqsPage.tsx
    Legal/LegalPage.tsx
    Newsletter/NewsletterUnsubscribePage.tsx
    NotFound/NotFoundPage.tsx
    Auth/UserLoginPage.tsx, UserSignupPage.tsx, VerifyEmailPage.tsx,
      ForgotPasswordPage.tsx, ResetPasswordPage.tsx, AdminLoginPage.tsx, ForbiddenPage.tsx
    User/UserPortalLayout.tsx, UserDashboardPage.tsx, UserBookingsPage.tsx,
      UserBookingTrackingPage.tsx, UserKundliRequestsPage.tsx, UserTaxiCabBookingsPage.tsx,
      UserAssignedPanditsPage.tsx, UserNotificationsPage.tsx, UserProfilePage.tsx,
      UserChangePasswordPage.tsx, UserSupportPage.tsx
    Admin/AdminPortalLayout.tsx, AdminDashboardPage.tsx, AdminBookingsPage.tsx,
      AdminBookingDetailPage.tsx, AdminUsersPage.tsx, AdminUserDetailPage.tsx,
      AdminPanditsPage.tsx, AdminPanditFormPage.tsx, AdminPanditDetailPage.tsx,
      AdminPujasPage.tsx, AdminPujaFormPage.tsx, AdminCategoriesPage.tsx,
      AdminCalendarPage.tsx, AdminPaymentsPage.tsx, AdminNotificationsPage.tsx,
      AdminReportsPage.tsx, AdminSettingsPage.tsx, AdminChatQueriesPage.tsx,
      AdminBlogsPage.tsx, AdminBlogFormPage.tsx, AdminBlogDetailPage.tsx,
      AdminBlogCommentsPage.tsx, AdminGalleryPage.tsx, AdminGalleryFormPage.tsx,
      AdminGalleryDetailPage.tsx, AdminGalleryCategoriesPage.tsx,
      AdminKundliRequestsPage.tsx, AdminKundliDetailPage.tsx, AdminKundliSettingsPage.tsx,
      AdminLocalTaxiBookingsPage.tsx, AdminLongDistanceCabBookingsPage.tsx,
      AdminNewsletterSubscribersPage.tsx, AdminHomepageSettingsPage.tsx,
      AdminTestimonialsPage.tsx, AdminSeoPage.tsx
  utils/                      # Pure helper functions (+ co-located *.test.ts)
    validation.ts, format.ts, catalog.ts, booking.ts, blogHelpers.ts,
    galleryHelpers.ts, homepageRules.ts, kundliRules.ts, newsletterRules.ts,
    paymentRules.ts, pujaMode.ts, seoRules.ts, travelRules.ts, chatRag.ts
dist/                         # Build output (gitignored)
node_modules/
```

### Frontend Notes

- `package.json` name is `react-example` (placeholder, not `ujjain-pooja-frontend`).
- `lint` script is `tsc --noEmit` (typecheck only; no ESLint).
- `vite.config.ts` copies `src/assets` into `dist/src/assets` in production so root-relative URLs resolve.
- HMR/file watching is disabled when `DISABLE_HMR=true` (AI Studio hint).
- Static data files under `src/data/` act as fallback/mock content when backend is disabled.

## Backend Directory Tree

`ujjain-pooja-backend/`

```
.env                          # Backend env (local)
.env.example                  # Backend env template
.env.production               # Backend production env
.gitignore
.nvmrc
package.json                  # poojan-backend, Express + Mongoose
package-lock.json
server.js                     # Entry: connect DB, create app, start SEO worker, graceful shutdown
src/
  app.js                      # Express app factory: middleware, routes, SEO endpoints, SPA fallback
  config/
    env.js                    # Centralized env parsing + defaults + prod required checks
    db.js                     # Mongoose connection (autoIndex off in prod)
  controllers/                # Route handlers (one per domain)
    authController.js
    userController.js
    panditController.js
    categoryController.js
    pujaController.js
    bookingController.js
    paymentController.js
    dashboardController.js
    notificationController.js
    miscRoutes uses contactController.js + settingController.js
    chatController.js, adminChatController.js
    blogController.js, blogCommentController.js
    galleryController.js
    kundliController.js
    localTaxiController.js, longDistanceCabController.js
    testimonialController.js (logic in homepageController.js)
    seoController.js
    homepageController.js
    adminSeoRoutes -> seoController.js
  routes/                     # Express routers
    authRoutes.js, userRoutes.js, panditRoutes.js, categoryRoutes.js,
    pujaRoutes.js, bookingRoutes.js, paymentRoutes.js, dashboardRoutes.js,
    notificationRoutes.js, miscRoutes.js, chatRoutes.js,
    adminChatRoutes.js, adminPaymentRoutes.js, blogRoutes.js,
    adminBlogRoutes.js, adminBlogCommentRoutes.js, galleryRoutes.js,
    adminGalleryRoutes.js, kundliRoutes.js, adminKundliRoutes.js,
    localTaxiRoutes.js, adminLocalTaxiRoutes.js, longDistanceCabRoutes.js,
    adminLongDistanceCabRoutes.js, newsletterRoutes.js, adminNewsletterRoutes.js,
    homepageRoutes.js, adminHomepageRoutes.js, testimonialRoutes.js,
    adminTestimonialRoutes.js, seoRoutes.js, adminSeoRoutes.js
  services/                   # Business logic
    tokenService.js           # signJwt/verifyJwt + auth cookie set/clear
    otpService.js             # OTP generation/hashing/verification
    emailService.js           # Nodemailer verification + reset + booking confirmation
    paymentService.js         # Cashfree order creation + webhook verification
    paymentRules.js           # Payment policy evaluation
    newsletterService.js, newsletterRules.js
    kundliRules.js
    homepageService.js, homepageRules.js
    seoService.js, seoRules.js, seoAutomationService.js, seoJobQueueService.js
    aeoGeoRules.js
    chatbot/chatService.js    # RAG chat service
    ai/aiProvider.js, ai/geminiProvider.js, ai/openaiProvider.js
    embeddings/embeddingService.js
    indexingProvidersService.js
    travelBookingRules.js
  middleware/
    auth.js                   # authenticate, authorize, optionalAuthenticate
    validate.js               # express-validator result handler
    upload.js                 # multer image uploader
    errorHandler.js           # notFoundHandler + centralized errorHandler
  models/                     # Mongoose schemas (~30 models)
    User.js, Admin.js, Booking.js, Puja.js, Category.js, Pandit.js,
    GalleryItem.js, GalleryCategory.js, Blog.js, BlogComment.js,
    Testimonial.js, Notification.js, NewsletterSubscriber.js,
    LocalTaxiBooking.js, LongDistanceCabBooking.js, KundliRequest.js,
    KundliServiceSetting.js, HomepageSettings.js, Setting.js, SeoSetting.js,
    SeoAudit.js, Payment.js, ContactEnquiry.js, CustomerQuery.js,
    ChatSession.js, ChatMessage.js, ChatKnowledge.js, ChatbotSettings.js,
    WebsiteUrl.js, WebsiteChangeLog.js, SlugRedirect.js,
    IndexingJob.js, IndexingHistory.js
  utils/
    asyncHandler.js, ApiError.js, slug.js, mediaUrl.js, htmlSanitizer.js,
    seed.js, seedContent.js, seedContentData.json
uploads/                      # Local file upload storage (.gitkeep only)
docs/
  atlas-vector-search-index.json
```

### Backend Notes

- `server.js` starts the SEO job worker (`startSeoJobWorker`) on boot and stops it on shutdown.
- Route mounting: `/api/v1/*` canonical + `/api/*` aliases for taxi/cab/newsletter/homepage/testimonials/seo; `/api/v1` -> `miscRoutes`.
- SEO endpoints (`/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/llms-full.txt`, `/rss.xml`) mounted at app root before `/api/v1`.
- Frontend single-origin serving block serves `dist/` when present; API/upload/SEO paths take precedence.

## Environment Configuration Files (templates only — no secrets printed)

- `frontend/.env`, `.env.example`, `.env.production`
- `backend/.env`, `.env.example`, `.env.production`

See `ENVIRONMENT_VARIABLES.md` for the variable inventory.
