# Frontend Architecture

## Technology Stack

| Layer | Library | Version | Purpose |
|-------|---------|---------|---------|
| UI Framework | React | 19.0.1 | Component-based UI |
| Language | TypeScript | 7.0.2 | Static typing |
| Build Tool | Vite | 8.3.0 | Dev server + production build |
| Styling | Tailwind CSS v4 | `@tailwindcss/vite` | Utility-first CSS |
| Routing | React Router DOM | 7.18.8 | Client-side routing, lazy splitting |
| Forms | React Hook Form | 7.94.0 | Form state & validation |
| Validation | Zod | 4.6.7 | Schema validation (`@hookform/resolvers`) |
| Animations | Framer Motion | 15.0.3 | Motion animations |
| Icons | Lucide React | 0.546.0 | Icon set |
| Charts | Recharts | 3.11.3 | Data visualization |
| Date utils | date-fns | 4.4.0 | Date formatting |
| AI | @google/genai | 2.4.0 | Gemini client usage |
| HTTP | native fetch | — | API requests via `apiClient.ts` |
| State | React Context | — | `AppContext`, `SeoConfigContext`, `UserAuthContext`, `AdminAuthContext`, `DataStoreContext` |
| Testing | tsx + node --test | — | Co-located `*.test.ts` |
| Lint | tsc --noEmit | — | Typecheck only |

## Routing Structure (`src/App.tsx`)

Router: `BrowserRouter`. Route groups:

1. **Public Site Shell** (wrapped in `<Layout />`): `/`, `/about`, `/pujas`, `/pujas/:slug`, `/puja/:slug` (alias redirect), `/puja-categories`, `/puja-categories/:categorySlug`, `/testimonials`, `/gallery`, `/blog`, `/blog/:slug`, `/kundli-making`, `/taxi-booking`, `/taxi-booking/ujjain-darshan`, `/taxi-booking/nalkheda-darshan`, `/taxi-booking/omkareshwar-darshan`, `/taxi-booking/indore-visiting`, `/cab-booking`, `/contact`, `/faqs`, `/privacy-policy`, `/terms-and-conditions`, `/cancellation-refund-policy`, `/booking-policy`, `/newsletter/unsubscribe`, `/newsletter/unsubscribe/:token`, `/403`.

2. **Authenticated Booking Routes** (`UserProtectedRoute`): `/book-puja`, `/kundli-making/payment/:requestId`, `/kundli-making/success/:requestId`.

3. **User Auth Pages** (`PublicOnlyRole USER`): `/login`, `/signup`, `/verify-email`, `/forgot-password`, `/reset-password`.

4. **Admin Login** (`PublicOnlyRole ADMIN`): `/admin/login`.

5. **Protected User Dashboard** (`UserProtectedRoute`): `/user/*` — dashboard, bookings, booking-tracking, kundli-requests, taxi-bookings, pandits, notifications, profile, change-password, support.

6. **Protected Admin Panel** (`AdminProtectedRoute`): `/admin/*` — dashboard, bookings, users, pandits, pujas, categories, blogs, blog-comments, gallery, kundli, taxi-bookings, cab-bookings, newsletter, homepage, testimonials, website-seo, calendar, payments, notifications, chat-queries, reports, settings.

7. **Fallback 404**: `*` -> `NotFoundPage` wrapped in `<Layout />`.

All public pages except `HomePage` are lazy-loaded via `React.lazy` + `Suspense` (fallback: `RouteFallback` "Loading page…").

## Authentication & Authorization

### User Auth (`src/auth/UserAuthContext.tsx`)
- Backend-only: no local demo-account fallback; when `VITE_API_BASE_URL` unset all auth fails explicitly.
- `login` / `signup` / `verifyEmailOtpCode` / `resendEmailOtp` / `logout` / `updateProfile` / `changePassword`.
- On login: calls `authApi.me('USER')` on mount to restore session from httpOnly cookie.
- Session synthesized locally (`synthSession`) with `rememberMe` TTL (30d or 7d).
- `authApi` from `src/services/poojanApi.ts`.

### Route Guards (`src/auth/routeGuards/`)
- `UserProtectedRoute` — requires authenticated USER.
- `AdminProtectedRoute` — requires authenticated ADMIN.
- `PublicOnlyRoute` — redirects authenticated users away (auth pages).
- `RoleBasedRoute` — role-based rendering.

### Admin Auth (`src/auth/AdminAuthContext.tsx`)
- Separate admin auth context and `AdminProtectedRoute`.

### Token Handling (`src/services/apiClient.ts`)
- `getStoredAuthToken` / `setStoredAuthToken` / `clearStoredAuthToken` read/write `localStorage`/`sessionStorage` under keys `poojan_user_jwt` / `poojan_admin_jwt`.
- `apiRequest` sends `Authorization: Bearer <token>` and `credentials: 'include'`.
- `isBackendApiEnabled()` returns false if `VITE_API_BASE_URL` missing OR points at localhost on a hosted origin — meaning on `localhost` the backend is DISABLED and static mock data is used.

### Legacy Session Helper (`src/auth/sessionService.ts`)
- `createDemoSession` / `loadSession` / `saveSession` / `clearSession` using `localStorage` keys `ujjain_puja_user_session_v1` / `ujjain_puja_admin_session_v1`.
- Appears to be a legacy/demonstration helper; not wired into `UserAuthContext` (which uses backend cookies).

## API Services (`src/services/`)

| Service | Responsibility |
|---------|----------------|
| `apiClient.ts` | Fetch wrapper, `ApiClientError`, token storage, `resolveUploadUrl`, `isBackendApiEnabled` |
| `poojanApi.ts` | `authApi` (login, register, me, logout, verify-email, resend-otp, forgot-password, reset-password) + `userApi` (update-profile, change-password) |
| `homepageApi.ts` | Public homepage config |
| `seoApi.ts` | SEO config |
| `galleryApi.ts` | Gallery items/categories |
| `kundliApi.ts` | Kundli requests, settings, payment |
| `travelApi.ts` | Taxi/cab bookings |
| `blogApi.ts` | Blogs |
| `newsletterApi.ts` | Newsletter subscribe/unsubscribe |
| `chatApi.ts` | AI chatbot |
| `cashfreeCheckout.ts` | Cashfree checkout |

## Context Providers (`src/context/`)
- `AppContext` — global app state.
- `SeoConfigContext` — SEO configuration (title, meta, schema).
- `DataStoreContext` — data store.

## Data / Fallback Content (`src/data/`)
Static TypeScript modules providing mock/fallback data when backend disabled:
`blogs.ts`, `categories.ts`, `faqs.ts`, `gallery.ts`, `images.ts`, `kundliContent.ts`, `packages.ts`, `pujas.ts`, `pujasPart1.ts`, `pujasPart2.ts`, `sacredPlaces.ts`, `testimonials.ts`, `travelContent.ts`, `seedStore.ts`.

## Utilities (`src/utils/`)
Pure helper functions, each with co-located `*.test.ts`:
`validation.ts`, `format.ts`, `catalog.ts`, `booking.ts`, `blogHelpers.ts`, `galleryHelpers.ts`, `homepageRules.ts`, `kundliRules.ts`, `newsletterRules.ts`, `paymentRules.ts`, `pujaMode.ts`, `seoRules.ts`, `travelRules.ts`, `chatRag.ts`.

## Components

**Common:** `Seo.tsx`, `SectionHeading.tsx`, `SafeImage.tsx`, `Breadcrumbs.tsx`, `ToastContainer.tsx`.
**Home sections:** `HeroSection.tsx`, `FeaturedServicesSection.tsx`, `ServicesSection.tsx`, `LatestBlogsSection.tsx`, `TestimonialsSection.tsx`, `WhyChooseUsSection.tsx`, `HowItWorksSection.tsx`, `HomePageCTA.tsx`.
**Booking:** `PujaModeSelector.tsx`, `BookingCalendar.tsx`.
**Travel:** `LocalTaxiBookingForm.tsx`, `LongDistanceCabBookingForm.tsx`.
**Footer:** `Footer.tsx`, `NewsletterForm.tsx`.

## Styles (`src/index.css`)
Tailwind v4 import + `@theme` design tokens:
- Colors: saffron (#E87516), maroon (#701F27), gold (#D4A64A), cream (#FFF9F0), earth (#35251D).
- Fonts: Playfair Display (display), Poppins (body), Noto Sans Devanagari.
- `prefers-reduced-motion` support, print styles, focus-visible ring.

## Entry (`index.html`)
SEO meta tags (title, description, og:*, twitter:*), canonical URL, JSON-LD (Organization + WebSite), Google Fonts preconnect, theme color `#701F27`, robots `index, follow`, RSS alternate.

## Key Observations / Issues

- Frontend backend is DISABLED on `localhost` unless `VITE_API_BASE_URL` set to non-localhost origin. Static `src/data/` masks missing DB — UI can appear populated with empty database.
- Dual auth mechanism: httpOnly cookie (backend) + localStorage token storage (frontend). Potential inconsistency.
- `package.json` name is placeholder `react-example`.
- Lint is typecheck only (`tsc --noEmit`); no ESLint.
