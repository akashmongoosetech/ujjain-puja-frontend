import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { SeoConfigProvider } from './context/SeoConfigContext';
import { AuthProvider } from './auth/AuthProvider';
import { UserProtectedRoute } from './auth/routeGuards/UserProtectedRoute';
import { AdminProtectedRoute } from './auth/routeGuards/AdminProtectedRoute';
import { PublicOnlyRoute } from './auth/routeGuards/PublicOnlyRoute';
import { Layout } from './components/layout/Layout';

// Eagerly loaded primary landing page for optimal LCP/FCP
import { HomePage } from './pages/Home/HomePage';

// Lazy-loaded Public Pages (route-level code splitting for faster initial load)
const AboutPage = lazy(() => import('./pages/About/AboutPage').then((m) => ({ default: m.AboutPage })));
const AllPujasPage = lazy(() => import('./pages/Pujas/AllPujasPage').then((m) => ({ default: m.AllPujasPage })));
const PujaDetailPage = lazy(() => import('./pages/PujaDetails/PujaDetailPage').then((m) => ({ default: m.PujaDetailPage })));
const CategoriesPage = lazy(() => import('./pages/Categories/CategoriesPage').then((m) => ({ default: m.CategoriesPage })));
const CategoryDetailPage = lazy(() => import('./pages/Categories/CategoryDetailPage').then((m) => ({ default: m.CategoryDetailPage })));
const BookingPage = lazy(() => import('./pages/Booking/BookingPage').then((m) => ({ default: m.BookingPage })));
const TestimonialsPage = lazy(() => import('./pages/Testimonials/TestimonialsPage').then((m) => ({ default: m.TestimonialsPage })));
const GalleryPage = lazy(() => import('./pages/Gallery/GalleryPage').then((m) => ({ default: m.GalleryPage })));
const BlogListPage = lazy(() => import('./pages/Blog/BlogListPage').then((m) => ({ default: m.BlogListPage })));
const BlogDetailPage = lazy(() => import('./pages/Blog/BlogDetailPage').then((m) => ({ default: m.BlogDetailPage })));
const KundliMakingPage = lazy(() => import('./pages/Kundli/KundliMakingPage').then((m) => ({ default: m.KundliMakingPage })));
const KundliPaymentPage = lazy(() => import('./pages/Kundli/KundliPaymentPage').then((m) => ({ default: m.KundliPaymentPage })));
const KundliSuccessPage = lazy(() => import('./pages/Kundli/KundliSuccessPage').then((m) => ({ default: m.KundliSuccessPage })));
const TaxiBookingHubPage = lazy(() => import('./pages/Taxi/TaxiBookingHubPage').then((m) => ({ default: m.TaxiBookingHubPage })));
const LocalTaxiDetailPage = lazy(() => import('./pages/Taxi/LocalTaxiDetailPage').then((m) => ({ default: m.LocalTaxiDetailPage })));
const LongDistanceCabPage = lazy(() => import('./pages/Taxi/LongDistanceCabPage').then((m) => ({ default: m.LongDistanceCabPage })));
const ContactPage = lazy(() => import('./pages/Contact/ContactPage').then((m) => ({ default: m.ContactPage })));
const FaqsPage = lazy(() => import('./pages/FAQs/FaqsPage').then((m) => ({ default: m.FaqsPage })));
const LegalPage = lazy(() => import('./pages/Legal/LegalPage').then((m) => ({ default: m.LegalPage })));
const NewsletterUnsubscribePage = lazy(() => import('./pages/Newsletter/NewsletterUnsubscribePage').then((m) => ({ default: m.NewsletterUnsubscribePage })));
const NotFoundPage = lazy(() => import('./pages/NotFound/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));

// Lazy-loaded Donation Pages (public)
const DonationPage = lazy(() => import('./pages/Donation/DonationPage').then((m) => ({ default: m.DonationPage })));
const DonationFormPage = lazy(() => import('./pages/Donation/DonationFormPage').then((m) => ({ default: m.DonationFormPage })));
const DonationSuccessPage = lazy(() => import('./pages/Donation/DonationSuccessPage').then((m) => ({ default: m.DonationSuccessPage })));
const DonationFailedPage = lazy(() => import('./pages/Donation/DonationFailedPage').then((m) => ({ default: m.DonationFailedPage })));
const DonationPendingPage = lazy(() => import('./pages/Donation/DonationPendingPage').then((m) => ({ default: m.DonationPendingPage })));

// Lazy-loaded Admin Donation Pages
const AdminDonationsPage = lazy(() => import('./pages/Admin/AdminDonationsPage').then((m) => ({ default: m.AdminDonationsPage })));
const AdminDonationCategoriesPage = lazy(() => import('./pages/Admin/AdminDonationCategoriesPage').then((m) => ({ default: m.AdminDonationCategoriesPage })));

// Lazy-loaded Auth Pages
const UserLoginPage = lazy(() => import('./pages/Auth/UserLoginPage').then((m) => ({ default: m.UserLoginPage })));
const UserSignupPage = lazy(() => import('./pages/Auth/UserSignupPage').then((m) => ({ default: m.UserSignupPage })));
const VerifyEmailPage = lazy(() => import('./pages/Auth/VerifyEmailPage').then((m) => ({ default: m.VerifyEmailPage })));
const ForgotPasswordPage = lazy(() => import('./pages/Auth/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })));
const ResetPasswordPage = lazy(() => import('./pages/Auth/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage })));
const AdminLoginPage = lazy(() => import('./pages/Auth/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })));
const ForbiddenPage = lazy(() => import('./pages/Auth/ForbiddenPage').then((m) => ({ default: m.ForbiddenPage })));

// Lazy-loaded User Portal
const UserPortalLayout = lazy(() => import('./pages/User/UserPortalLayout').then((m) => ({ default: m.UserPortalLayout })));
const UserDashboardPage = lazy(() => import('./pages/User/UserDashboardPage').then((m) => ({ default: m.UserDashboardPage })));
const UserBookingsPage = lazy(() => import('./pages/User/UserBookingsPage').then((m) => ({ default: m.UserBookingsPage })));
const UserBookingTrackingPage = lazy(() => import('./pages/User/UserBookingTrackingPage').then((m) => ({ default: m.UserBookingTrackingPage })));
const UserKundliRequestsPage = lazy(() => import('./pages/User/UserKundliRequestsPage').then((m) => ({ default: m.UserKundliRequestsPage })));
const UserTaxiCabBookingsPage = lazy(() => import('./pages/User/UserTaxiCabBookingsPage').then((m) => ({ default: m.UserTaxiCabBookingsPage })));
const UserAssignedPanditsPage = lazy(() => import('./pages/User/UserAssignedPanditsPage').then((m) => ({ default: m.UserAssignedPanditsPage })));
const UserNotificationsPage = lazy(() => import('./pages/User/UserNotificationsPage').then((m) => ({ default: m.UserNotificationsPage })));
const UserProfilePage = lazy(() => import('./pages/User/UserProfilePage').then((m) => ({ default: m.UserProfilePage })));
const UserChangePasswordPage = lazy(() => import('./pages/User/UserChangePasswordPage').then((m) => ({ default: m.UserChangePasswordPage })));
const UserSupportPage = lazy(() => import('./pages/User/UserSupportPage').then((m) => ({ default: m.UserSupportPage })));

// Lazy-loaded Admin Portal
const AdminPortalLayout = lazy(() => import('./pages/Admin/AdminPortalLayout').then((m) => ({ default: m.AdminPortalLayout })));
const AdminDashboardPage = lazy(() => import('./pages/Admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })));
const AdminBookingsPage = lazy(() => import('./pages/Admin/AdminBookingsPage').then((m) => ({ default: m.AdminBookingsPage })));
const AdminBookingDetailPage = lazy(() => import('./pages/Admin/AdminBookingDetailPage').then((m) => ({ default: m.AdminBookingDetailPage })));
const AdminUsersPage = lazy(() => import('./pages/Admin/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage })));
const AdminUserDetailPage = lazy(() => import('./pages/Admin/AdminUserDetailPage').then((m) => ({ default: m.AdminUserDetailPage })));
const AdminPanditsPage = lazy(() => import('./pages/Admin/AdminPanditsPage').then((m) => ({ default: m.AdminPanditsPage })));
const AdminPanditFormPage = lazy(() => import('./pages/Admin/AdminPanditFormPage').then((m) => ({ default: m.AdminPanditFormPage })));
const AdminPanditDetailPage = lazy(() => import('./pages/Admin/AdminPanditDetailPage').then((m) => ({ default: m.AdminPanditDetailPage })));
const AdminPujasPage = lazy(() => import('./pages/Admin/AdminPujasPage').then((m) => ({ default: m.AdminPujasPage })));
const AdminPujaFormPage = lazy(() => import('./pages/Admin/AdminPujaFormPage').then((m) => ({ default: m.AdminPujaFormPage })));
const AdminCategoriesPage = lazy(() => import('./pages/Admin/AdminCategoriesPage').then((m) => ({ default: m.AdminCategoriesPage })));
const AdminCalendarPage = lazy(() => import('./pages/Admin/AdminCalendarPage').then((m) => ({ default: m.AdminCalendarPage })));
const AdminPaymentsPage = lazy(() => import('./pages/Admin/AdminPaymentsPage').then((m) => ({ default: m.AdminPaymentsPage })));
const AdminNotificationsPage = lazy(() => import('./pages/Admin/AdminNotificationsPage').then((m) => ({ default: m.AdminNotificationsPage })));
const AdminReportsPage = lazy(() => import('./pages/Admin/AdminReportsPage').then((m) => ({ default: m.AdminReportsPage })));
const AdminSettingsPage = lazy(() => import('./pages/Admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage })));
const AdminChatQueriesPage = lazy(() => import('./pages/Admin/AdminChatQueriesPage').then((m) => ({ default: m.AdminChatQueriesPage })));
const AdminBlogsPage = lazy(() => import('./pages/Admin/AdminBlogsPage').then((m) => ({ default: m.AdminBlogsPage })));
const AdminBlogFormPage = lazy(() => import('./pages/Admin/AdminBlogFormPage').then((m) => ({ default: m.AdminBlogFormPage })));
const AdminBlogDetailPage = lazy(() => import('./pages/Admin/AdminBlogDetailPage').then((m) => ({ default: m.AdminBlogDetailPage })));
const AdminBlogCommentsPage = lazy(() => import('./pages/Admin/AdminBlogCommentsPage').then((m) => ({ default: m.AdminBlogCommentsPage })));
const AdminGalleryPage = lazy(() => import('./pages/Admin/AdminGalleryPage').then((m) => ({ default: m.AdminGalleryPage })));
const AdminGalleryFormPage = lazy(() => import('./pages/Admin/AdminGalleryFormPage').then((m) => ({ default: m.AdminGalleryFormPage })));
const AdminGalleryDetailPage = lazy(() => import('./pages/Admin/AdminGalleryDetailPage').then((m) => ({ default: m.AdminGalleryDetailPage })));
const AdminGalleryCategoriesPage = lazy(() => import('./pages/Admin/AdminGalleryCategoriesPage').then((m) => ({ default: m.AdminGalleryCategoriesPage })));
const AdminKundliRequestsPage = lazy(() => import('./pages/Admin/AdminKundliRequestsPage').then((m) => ({ default: m.AdminKundliRequestsPage })));
const AdminKundliDetailPage = lazy(() => import('./pages/Admin/AdminKundliDetailPage').then((m) => ({ default: m.AdminKundliDetailPage })));
const AdminKundliSettingsPage = lazy(() => import('./pages/Admin/AdminKundliSettingsPage').then((m) => ({ default: m.AdminKundliSettingsPage })));
const AdminLocalTaxiBookingsPage = lazy(() => import('./pages/Admin/AdminLocalTaxiBookingsPage').then((m) => ({ default: m.AdminLocalTaxiBookingsPage })));
const AdminLongDistanceCabBookingsPage = lazy(() => import('./pages/Admin/AdminLongDistanceCabBookingsPage').then((m) => ({ default: m.AdminLongDistanceCabBookingsPage })));
const AdminNewsletterSubscribersPage = lazy(() => import('./pages/Admin/AdminNewsletterSubscribersPage').then((m) => ({ default: m.AdminNewsletterSubscribersPage })));
const AdminHomepageSettingsPage = lazy(() => import('./pages/Admin/AdminHomepageSettingsPage').then((m) => ({ default: m.AdminHomepageSettingsPage })));
const AdminTestimonialsPage = lazy(() => import('./pages/Admin/AdminTestimonialsPage').then((m) => ({ default: m.AdminTestimonialsPage })));
const AdminSeoPage = lazy(() => import('./pages/Admin/AdminSeoPage').then((m) => ({ default: m.AdminSeoPage })));

/** Legacy singular alias: /puja/:slug permanently redirects to the canonical /pujas/:slug. */
function PujaAliasRedirect() {
  const { slug } = useParams();
  return <Navigate to={`/pujas/${encodeURIComponent(slug || '')}`} replace />;
}

function RouteFallback() {
  return (
    <div className="min-h-[40vh] flex items-center justify-center text-sm text-[#665045]" role="status">
      Loading page…
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <SeoConfigProvider>
        <AuthProvider>
          <BrowserRouter>
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                {/* Public Site Shell */}
                <Route element={<Layout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/pujas" element={<AllPujasPage />} />
                  <Route path="/pujas/:slug" element={<PujaDetailPage />} />
                  <Route path="/puja/:slug" element={<PujaAliasRedirect />} />
                  <Route path="/puja-categories" element={<CategoriesPage />} />
                  <Route path="/puja-categories/:categorySlug" element={<CategoryDetailPage />} />
                  <Route path="/testimonials" element={<TestimonialsPage />} />
                  <Route path="/gallery" element={<GalleryPage />} />
                  <Route path="/blog" element={<BlogListPage />} />
                  <Route path="/blog/:slug" element={<BlogDetailPage />} />
                  <Route path="/kundli-making" element={<KundliMakingPage />} />
                  <Route path="/taxi-booking" element={<TaxiBookingHubPage />} />
                  <Route
                    path="/taxi-booking/ujjain-darshan"
                    element={<LocalTaxiDetailPage serviceType="UJJAIN_DARSHAN" />}
                  />
                  <Route
                    path="/taxi-booking/nalkheda-darshan"
                    element={<LocalTaxiDetailPage serviceType="NALKHEDA_DARSHAN" />}
                  />
                  <Route
                    path="/taxi-booking/omkareshwar-darshan"
                    element={<LocalTaxiDetailPage serviceType="OMKARESHWAR_DARSHAN" />}
                  />
                  <Route
                    path="/taxi-booking/indore-visiting"
                    element={<LocalTaxiDetailPage serviceType="INDORE_VISITING" />}
                  />
                  <Route path="/cab-booking" element={<LongDistanceCabPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/faqs" element={<FaqsPage />} />
                  <Route path="/privacy-policy" element={<LegalPage type="privacy" />} />
                  <Route path="/terms-and-conditions" element={<LegalPage type="terms" />} />
                  <Route path="/cancellation-refund-policy" element={<LegalPage type="cancellation" />} />
                  <Route path="/booking-policy" element={<LegalPage type="booking" />} />
                  <Route path="/newsletter/unsubscribe" element={<NewsletterUnsubscribePage />} />
                  <Route path="/newsletter/unsubscribe/:token" element={<NewsletterUnsubscribePage />} />

                  {/* Public Donation Routes */}
                  <Route path="/donation" element={<DonationPage />} />
                  <Route path="/donation/form" element={<DonationFormPage />} />
                  <Route path="/donation/success" element={<DonationSuccessPage />} />
                  <Route path="/donation/failed" element={<DonationFailedPage />} />
                  <Route path="/donation/pending" element={<DonationPendingPage />} />

                  {/* Authenticated Booking Route */}
                  <Route element={<UserProtectedRoute />}>
                    <Route path="/book-puja" element={<BookingPage />} />
                    <Route path="/kundli-making/payment/:requestId" element={<KundliPaymentPage />} />
                    <Route path="/kundli-making/success/:requestId" element={<KundliSuccessPage />} />
                  </Route>

                  {/* Access Denied */}
                  <Route path="/403" element={<ForbiddenPage />} />
                </Route>

                {/* User Auth Pages */}
                <Route element={<PublicOnlyRoute role="USER" />}>
                  <Route path="/login" element={<UserLoginPage />} />
                  <Route path="/signup" element={<UserSignupPage />} />
                  <Route path="/verify-email" element={<VerifyEmailPage />} />
                  <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                  <Route path="/reset-password" element={<ResetPasswordPage />} />
                </Route>

                {/* Separate Admin Login Page */}
                <Route element={<PublicOnlyRoute role="ADMIN" />}>
                  <Route path="/admin/login" element={<AdminLoginPage />} />
                </Route>

                {/* Protected User Dashboard Routes */}
                <Route element={<UserProtectedRoute />}>
                  <Route path="/user" element={<UserPortalLayout />}>
                    <Route index element={<UserDashboardPage />} />
                    <Route path="dashboard" element={<UserDashboardPage />} />
                    <Route path="bookings" element={<UserBookingsPage />} />
                    <Route path="booking-tracking" element={<UserBookingTrackingPage />} />
                    <Route path="kundli-requests" element={<UserKundliRequestsPage />} />
                    <Route path="taxi-bookings" element={<UserTaxiCabBookingsPage />} />
                    <Route path="pandits" element={<UserAssignedPanditsPage />} />
                    <Route path="notifications" element={<UserNotificationsPage />} />
                    <Route path="profile" element={<UserProfilePage />} />
                    <Route path="change-password" element={<UserChangePasswordPage />} />
                    <Route path="support" element={<UserSupportPage />} />
                  </Route>
                </Route>

                {/* Protected Admin Panel Routes */}
                <Route element={<AdminProtectedRoute />}>
                  <Route path="/admin" element={<AdminPortalLayout />}>
                    <Route index element={<AdminDashboardPage />} />
                    <Route path="dashboard" element={<AdminDashboardPage />} />
                    <Route path="bookings" element={<AdminBookingsPage presetMode="ALL" />} />
                    <Route path="bookings/pending" element={<AdminBookingsPage presetMode="PENDING" />} />
                    <Route path="bookings/confirmed" element={<AdminBookingsPage presetMode="CONFIRMED" />} />
                    <Route path="bookings/:bookingId" element={<AdminBookingDetailPage />} />
                    <Route path="users" element={<AdminUsersPage />} />
                    <Route path="users/:userId" element={<AdminUserDetailPage />} />
                    <Route path="pandits" element={<AdminPanditsPage />} />
                    <Route path="pandits/add" element={<AdminPanditFormPage />} />
                    <Route path="pandits/:panditId/edit" element={<AdminPanditFormPage />} />
                    <Route path="pandits/:panditId" element={<AdminPanditDetailPage />} />
                    <Route path="pujas" element={<AdminPujasPage />} />
                    <Route path="pujas/add" element={<AdminPujaFormPage />} />
                    <Route path="pujas/:pujaId/edit" element={<AdminPujaFormPage />} />
                    <Route path="categories" element={<AdminCategoriesPage />} />
                    <Route path="blogs" element={<AdminBlogsPage />} />
                    <Route path="blogs/add" element={<AdminBlogFormPage />} />
                    <Route path="blogs/:id/edit" element={<AdminBlogFormPage />} />
                    <Route path="blogs/:id" element={<AdminBlogDetailPage />} />
                    <Route path="blog-comments" element={<AdminBlogCommentsPage />} />
                    <Route path="gallery" element={<AdminGalleryPage />} />
                    <Route path="gallery/add" element={<AdminGalleryFormPage />} />
                    <Route path="gallery/categories" element={<AdminGalleryCategoriesPage />} />
                    <Route path="gallery/:id/edit" element={<AdminGalleryFormPage />} />
                    <Route path="gallery/:id" element={<AdminGalleryDetailPage />} />
                    <Route path="kundli" element={<AdminKundliRequestsPage />} />
                    <Route path="kundli/settings" element={<AdminKundliSettingsPage />} />
                    <Route path="kundli/:id" element={<AdminKundliDetailPage />} />
                    <Route path="taxi-bookings" element={<AdminLocalTaxiBookingsPage />} />
                    <Route path="cab-bookings" element={<AdminLongDistanceCabBookingsPage />} />
                    <Route path="newsletter" element={<AdminNewsletterSubscribersPage />} />
                    <Route path="homepage" element={<AdminHomepageSettingsPage />} />
                    <Route path="testimonials" element={<AdminTestimonialsPage />} />
                    <Route path="website-seo" element={<AdminSeoPage />} />
                    <Route path="seo" element={<Navigate to="/admin/website-seo" replace />} />
                    <Route path="calendar" element={<AdminCalendarPage />} />
                    <Route path="payments" element={<AdminPaymentsPage />} />
                    <Route path="donations" element={<AdminDonationsPage />} />
                    <Route path="donation-categories" element={<AdminDonationCategoriesPage />} />
                    <Route path="notifications" element={<AdminNotificationsPage />} />
                    <Route path="chat-queries" element={<AdminChatQueriesPage />} />
                    <Route path="reports" element={<AdminReportsPage />} />
                    <Route path="settings" element={<AdminSettingsPage />} />
                  </Route>
                </Route>

                {/* Fallback 404 */}
                <Route element={<Layout />}>
                  <Route path="*" element={<NotFoundPage />} />
                </Route>
              </Routes>
            </Suspense>
          </BrowserRouter>
        </AuthProvider>
      </SeoConfigProvider>
    </AppProvider>
  );
}
