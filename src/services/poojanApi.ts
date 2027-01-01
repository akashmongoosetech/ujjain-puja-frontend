import { apiRequest } from './apiClient';
import type { AppNotification, ManagedBooking, PanditRecord, PlatformSettings, SafeAdmin, SafeUser } from '../auth/authTypes';
import type { Puja, PujaCategory } from '../types';

export interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// ── Authentication ────────────────────────────────────────────────────────────
export const authApi = {
  register(formData: FormData) {
    return apiRequest<ApiEnvelope<{ email: string; emailSent: boolean }>>('/auth/register', {
      method: 'POST',
      body: formData,
      skipAuth: true,
    });
  },
  verifyEmail(email: string, otp: string) {
    return apiRequest<ApiEnvelope<null>>('/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ email, otp }),
      skipAuth: true,
    });
  },
  resendOtp(email: string) {
    return apiRequest<ApiEnvelope<{ retryAfterSec: number; emailSent: boolean }>>('/auth/resend-otp', {
      method: 'POST',
      body: JSON.stringify({ email }),
      skipAuth: true,
    });
  },
  loginUser(identifier: string, password: string, rememberMe = false) {
    return apiRequest<ApiEnvelope<{ token: string; user: SafeUser }>>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password, rememberMe }),
      skipAuth: true,
    });
  },
  loginAdmin(identifier: string, password: string, rememberMe = false) {
    return apiRequest<ApiEnvelope<{ token: string; admin: SafeAdmin }>>('/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password, rememberMe }),
      skipAuth: true,
    });
  },
  logout() {
    return apiRequest<ApiEnvelope<null>>('/auth/logout', { method: 'POST' });
  },
  me(role: 'USER' | 'ADMIN') {
    return apiRequest<ApiEnvelope<{ role: 'USER' | 'ADMIN'; account: SafeUser | SafeAdmin }>>('/auth/me', { role });
  },
  forgotPassword(email: string) {
    return apiRequest<ApiEnvelope<null>>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
      skipAuth: true,
    });
  },
  resetPassword(token: string, password: string) {
    return apiRequest<ApiEnvelope<null>>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, password }),
      skipAuth: true,
    });
  },
};

// ── Users ─────────────────────────────────────────────────────────────────────
export const userApi = {
  getProfile() {
    return apiRequest<ApiEnvelope<SafeUser>>('/users/me', { role: 'USER' });
  },
  updateProfile(body: FormData) {
    return apiRequest<ApiEnvelope<SafeUser>>('/users/me', {
      method: 'PUT',
      body,
      role: 'USER',
    });
  },
  changePassword(currentPassword: string, newPassword: string) {
    return apiRequest<ApiEnvelope<null>>('/users/me/password', {
      method: 'PATCH',
      body: JSON.stringify({ currentPassword, newPassword }),
      role: 'USER',
    });
  },
  listAdmin(params: { search?: string; status?: string; page?: number; limit?: number } = {}) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v === undefined) return;
      qs.set(k, String(v));
    });
    return apiRequest<ApiEnvelope<(SafeUser & { bookingCount: number })[]>>(`/users?${qs}`, { role: 'ADMIN' });
  },
  getAdmin(userId: string) {
    return apiRequest<ApiEnvelope<{ user: SafeUser; bookings: ManagedBooking[] }>>(`/users/${encodeURIComponent(userId)}`, {
      role: 'ADMIN',
    });
  },
  updateAdmin(userId: string, body: FormData | Record<string, unknown>) {
    return apiRequest<ApiEnvelope<SafeUser>>(`/users/${encodeURIComponent(userId)}`, {
      method: 'PUT',
      body: body instanceof FormData ? body : JSON.stringify(body),
      role: 'ADMIN',
    });
  },
  toggleStatus(userId: string, status: 'ACTIVE' | 'INACTIVE') {
    return apiRequest<ApiEnvelope<SafeUser>>(`/users/${encodeURIComponent(userId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
      role: 'ADMIN',
    });
  },
  deleteAdmin(userId: string) {
    return apiRequest<ApiEnvelope<null>>(`/users/${encodeURIComponent(userId)}`, {
      method: 'DELETE',
      role: 'ADMIN',
    });
  },
};

// ── Pandits ───────────────────────────────────────────────────────────────────
export const panditApi = {
  list() {
    return apiRequest<ApiEnvelope<PanditRecord[]>>('/pandits', { role: 'ADMIN' });
  },
  get(id: string) {
    return apiRequest<ApiEnvelope<{ pandit: PanditRecord; assignedBookings: ManagedBooking[] }>>(
      `/pandits/${encodeURIComponent(id)}`,
      { role: 'ADMIN' }
    );
  },
  create(formData: FormData) {
    return apiRequest<ApiEnvelope<PanditRecord>>('/pandits', { method: 'POST', body: formData, role: 'ADMIN' });
  },
  update(id: string, body: FormData | Partial<PanditRecord>) {
    return apiRequest<ApiEnvelope<PanditRecord>>(`/pandits/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: body instanceof FormData ? body : JSON.stringify(body),
      role: 'ADMIN',
    });
  },
  remove(id: string) {
    return apiRequest<ApiEnvelope<null>>(`/pandits/${encodeURIComponent(id)}`, { method: 'DELETE', role: 'ADMIN' });
  },
};

// ── Categories ────────────────────────────────────────────────────────────────
export const categoryApi = {
  list(params: { includeInactive?: boolean } = {}) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v === undefined) return;
      qs.set(k, String(v));
    });
    return apiRequest<ApiEnvelope<(PujaCategory & { pujaCount?: number })[]>>(`/categories?${qs}`, { skipAuth: true });
  },
  getBySlug(slug: string) {
    return apiRequest<ApiEnvelope<{ category: PujaCategory; pujas: Puja[] }>>(
      `/categories/${encodeURIComponent(slug)}`,
      { skipAuth: true }
    );
  },
  create(formData: FormData) {
    return apiRequest<ApiEnvelope<PujaCategory>>('/categories', { method: 'POST', body: formData, role: 'ADMIN' });
  },
  update(id: string, body: FormData | Partial<PujaCategory>) {
    return apiRequest<ApiEnvelope<PujaCategory>>(`/categories/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: body instanceof FormData ? body : JSON.stringify(body),
      role: 'ADMIN',
    });
  },
  remove(id: string, reassignToCategoryId?: string) {
    return apiRequest<ApiEnvelope<null>>(`/categories/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      body: JSON.stringify({ reassignToCategoryId }),
      role: 'ADMIN',
    });
  },
};

// ── Pujas ─────────────────────────────────────────────────────────────────────
export const pujaApi = {
  list(params: { query?: string; category?: string; sort?: string; featuredOnly?: boolean; includeInactive?: boolean } = {}) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v === undefined) return;
      qs.set(k, String(v));
    });
    return apiRequest<ApiEnvelope<Puja[]>>(`/pujas?${qs}`, { skipAuth: true });
  },
  getBySlug(slug: string) {
    return apiRequest<ApiEnvelope<Puja>>(`/pujas/slug/${encodeURIComponent(slug)}`, { skipAuth: true });
  },
  create(formData: FormData) {
    return apiRequest<ApiEnvelope<Puja>>('/pujas', { method: 'POST', body: formData, role: 'ADMIN' });
  },
  update(id: string, body: FormData | Partial<Puja>) {
    return apiRequest<ApiEnvelope<Puja>>(`/pujas/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: body instanceof FormData ? body : JSON.stringify(body),
      role: 'ADMIN',
    });
  },
  remove(id: string) {
    return apiRequest<ApiEnvelope<null>>(`/pujas/${encodeURIComponent(id)}`, { method: 'DELETE', role: 'ADMIN' });
  },
};

// ── Bookings ──────────────────────────────────────────────────────────────────
export const bookingApi = {
  create(payload: Record<string, unknown>) {
    return apiRequest<ApiEnvelope<ManagedBooking>>('/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
      role: 'USER',
    });
  },
  myBookings() {
    return apiRequest<ApiEnvelope<ManagedBooking[]>>('/bookings/my', { role: 'USER' });
  },
  get(id: string, role: 'USER' | 'ADMIN') {
    return apiRequest<ApiEnvelope<ManagedBooking>>(`/bookings/${encodeURIComponent(id)}`, { role });
  },
  cancel(id: string, reason: string) {
    return apiRequest<ApiEnvelope<ManagedBooking>>(`/bookings/${encodeURIComponent(id)}/cancel`, {
      method: 'PATCH',
      body: JSON.stringify({ reason }),
      role: 'USER',
    });
  },
  listAllAdmin(params: { status?: string; mode?: string; search?: string } = {}) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) qs.set(k, v);
    });
    return apiRequest<ApiEnvelope<ManagedBooking[]>>(`/bookings/admin/all?${qs}`, { role: 'ADMIN' });
  },
  updateAdmin(id: string, payload: Record<string, unknown>) {
    return apiRequest<ApiEnvelope<ManagedBooking>>(`/bookings/admin/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
      role: 'ADMIN',
    });
  },
};

// ── Payments (Cashfree PG) ────────────────────────────────────────────────────
let paymentAvailabilityPromise: Promise<{ online: boolean; configured: boolean; environment: 'SANDBOX' | 'PRODUCTION' }> | null = null;

export const paymentApi = {
  probeAvailability(): Promise<{ online: boolean; configured: boolean; environment: 'SANDBOX' | 'PRODUCTION' }> {
    if (!paymentAvailabilityPromise) {
      const controller = new AbortController();
      const timer = typeof window !== 'undefined'
        ? window.setTimeout(() => controller.abort(), 1800)
        : null;
      paymentAvailabilityPromise = apiRequest<ApiEnvelope<{
        provider: string;
        configured: boolean;
        environment: 'SANDBOX' | 'PRODUCTION';
        checkoutMode: 'sandbox' | 'production';
      }>>('/payments/config', { skipAuth: true, signal: controller.signal })
        .then((res) => ({
          online: true,
          configured: Boolean(res.data?.configured),
          environment: res.data?.environment || 'SANDBOX',
        }))
        .catch(() => ({ online: false, configured: false, environment: 'SANDBOX' as const }))
        .finally(() => {
          if (timer !== null) window.clearTimeout(timer);
        });
    }
    return paymentAvailabilityPromise;
  },
  getConfig() {
    return apiRequest<ApiEnvelope<{
      provider: 'cashfree';
      configured: boolean;
      environment: 'SANDBOX' | 'PRODUCTION';
      checkoutMode: 'sandbox' | 'production';
    }>>('/payments/config', { skipAuth: true });
  },
  createOrder(bookingId: string, returnUrl?: string) {
    return apiRequest<ApiEnvelope<{
      paymentRecordId: string;
      orderId: string;
      cfOrderId?: string;
      paymentSessionId: string;
      checkoutMode: 'sandbox' | 'production';
      environment: 'SANDBOX' | 'PRODUCTION';
      amount: number;
      currency: string;
      bookingId: string;
      pujaMode: 'ONLINE' | 'OFFLINE';
      reused?: boolean;
    }>>('/payments/create-order', {
      method: 'POST',
      body: JSON.stringify({ bookingId, returnUrl }),
      role: 'USER',
    });
  },
  verifyOrder(orderId: string, role: 'USER' | 'ADMIN' = 'USER') {
    return apiRequest<ApiEnvelope<{
      payment: import('../types/payment').PaymentRecord;
      booking: ManagedBooking;
      verified: boolean;
      outcomeStatus: import('../types/payment').PaymentStatus;
      amountMismatch?: boolean;
      failureReason?: string;
    }>>(`/payments/verify/${encodeURIComponent(orderId)}`, { role });
  },
  retryPayment(paymentId: string, returnUrl?: string) {
    return apiRequest<ApiEnvelope<{
      paymentRecordId: string;
      orderId: string;
      cfOrderId?: string;
      paymentSessionId: string;
      checkoutMode: 'sandbox' | 'production';
      environment: 'SANDBOX' | 'PRODUCTION';
      amount: number;
      currency: string;
      bookingId: string;
      pujaMode: 'ONLINE' | 'OFFLINE';
      reused?: boolean;
    }>>(`/payments/${encodeURIComponent(paymentId)}/retry`, {
      method: 'POST',
      body: JSON.stringify({ returnUrl }),
      role: 'USER',
    });
  },
  getPayment(paymentId: string, role: 'USER' | 'ADMIN' = 'USER') {
    return apiRequest<ApiEnvelope<import('../types/payment').PaymentRecord>>(
      `/payments/${encodeURIComponent(paymentId)}`,
      { role }
    );
  },
  getBookingPayments(bookingId: string, role: 'USER' | 'ADMIN' = 'USER') {
    return apiRequest<ApiEnvelope<import('../types/payment').PaymentRecord[]>>(
      `/payments/booking/${encodeURIComponent(bookingId)}`,
      { role }
    );
  },
  listAllAdmin(params: { status?: string; method?: string; gateway?: string; pujaMode?: string; search?: string } = {}) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v && v !== 'ALL') qs.set(k, v);
    });
    return apiRequest<
      ApiEnvelope<import('../types/payment').PaymentRecord[]> & {
        summary?: import('../types/payment').AdminPaymentsSummary;
      }
    >(`/admin/payments?${qs}`, { role: 'ADMIN' });
  },
  markCashReceivedAdmin(paymentId: string, note = '') {
    return apiRequest<ApiEnvelope<import('../types/payment').PaymentRecord>>(
      `/admin/payments/${encodeURIComponent(paymentId)}/mark-cash-received`,
      {
        method: 'POST',
        body: JSON.stringify({ note }),
        role: 'ADMIN',
      }
    );
  },
};

// ── Dashboards, Settings & Contact ────────────────────────────────────────────
export const dashboardApi = {
  adminStats() {
    return apiRequest<ApiEnvelope<Record<string, unknown>>>('/dashboard/admin', { role: 'ADMIN' });
  },
  userStats() {
    return apiRequest<ApiEnvelope<Record<string, unknown>>>('/dashboard/user', { role: 'USER' });
  },
  monthly() {
    return apiRequest<ApiEnvelope<Array<{ month: string; bookings: number; revenue: number }>>>('/dashboard/admin/monthly', { role: 'ADMIN' });
  },
};

export const settingsApi = {
  get() {
    return apiRequest<ApiEnvelope<PlatformSettings>>('/settings', { skipAuth: true });
  },
  update(patch: Partial<PlatformSettings>) {
    return apiRequest<ApiEnvelope<PlatformSettings>>('/settings', {
      method: 'PUT',
      body: JSON.stringify(patch),
      role: 'ADMIN',
    });
  },
};

export const notificationApi = {
  list(role: 'USER' | 'ADMIN') {
    return apiRequest<ApiEnvelope<AppNotification[]>>('/notifications', { role });
  },
  getUnreadCount(role: 'USER' | 'ADMIN') {
    return apiRequest<ApiEnvelope<{ count: number }>>('/notifications/unread-count', { role });
  },
  markRead(id: string, role: 'USER' | 'ADMIN') {
    return apiRequest<ApiEnvelope<null>>(`/notifications/${encodeURIComponent(id)}/read`, {
      method: 'PATCH',
      role,
    });
  },
  markAllRead(role: 'USER' | 'ADMIN') {
    return apiRequest<ApiEnvelope<null>>('/notifications/read-all', { method: 'PATCH', role });
  },
};

export const contactApi = {
  submit(payload: { name: string; email: string; phone: string; subject: string; message: string }) {
    return apiRequest<ApiEnvelope<unknown>>('/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
      skipAuth: true,
    });
  },
};

// ── Donation Module APIs ───────────────────────────────────────────────
export { donationApi } from './donationApi';
