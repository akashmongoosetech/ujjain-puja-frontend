import { apiRequest, API_BASE_URL, getStoredAuthToken } from './apiClient';
import type { ApiEnvelope } from './poojanApi';
import type {
  DonationCategory,
  DonationConfig,
  DonationCreateInput,
  DonationRecord,
  DonationPublicStatus,
  DonationPaymentResult,
  DonationStats,
  AdminDonationListItem,
} from '../types/donation';

interface DonationListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  category?: string;
  dateFrom?: string;
  dateTo?: string;
  sort?: string;
}

interface DonationCategoryParams {
  includeInactive?: boolean;
}

async function downloadBlob(url: string, token: string | null): Promise<Blob> {
  const response = await fetch(url, {
    method: 'GET',
    credentials: 'include',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload?.message || `Download failed with status ${response.status}`);
  }
  return response.blob();
}

export const donationApi = {
  getConfig() {
    return apiRequest<ApiEnvelope<DonationConfig>>('/donation/config', { skipAuth: true });
  },

  // ── Public Category APIs ────────────────────────────────────────────
  listCategories(params: DonationCategoryParams = {}) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v === undefined) return;
      qs.set(k, String(v));
    });
    return apiRequest<ApiEnvelope<DonationCategory[]>>(`/donation/categories?${qs}`, { skipAuth: true });
  },

  getCategoryBySlug(slug: string) {
    return apiRequest<ApiEnvelope<DonationCategory>>(
      `/donation/categories/${encodeURIComponent(slug)}`,
      { skipAuth: true }
    );
  },

  // ── Public Donation APIs ────────────────────────────────────────────
  createDonation(payload: DonationCreateInput) {
    return apiRequest<ApiEnvelope<DonationPaymentResult>>('/donation/create', {
      method: 'POST',
      body: JSON.stringify(payload),
      skipAuth: true,
    });
  },

  retryDonation(reference: string) {
    return apiRequest<ApiEnvelope<DonationPaymentResult>>(
      `/donation/${encodeURIComponent(reference)}/retry`,
      { method: 'POST', body: JSON.stringify({}), skipAuth: true }
    );
  },

  getDonationStatus(reference: string) {
    return apiRequest<ApiEnvelope<DonationPublicStatus>>(
      `/donation/${encodeURIComponent(reference)}/status`,
      { skipAuth: true }
    );
  },

  verifyDonationPayment(reference: string) {
    return apiRequest<ApiEnvelope<DonationPublicStatus & { verified: boolean; receiptToken?: string }>>(
      `/donation/${encodeURIComponent(reference)}/verify-payment`,
      { skipAuth: true, method: 'POST' }
    );
  },

  downloadReceipt(token: string) {
    return downloadBlob(`${API_BASE_URL}/donation/receipt/${encodeURIComponent(token)}`, null);
  },

  revokeReceiptToken(reference: string) {
    return apiRequest<ApiEnvelope<{ message: string }>>(
      `/donation/receipt/${encodeURIComponent(reference)}/revoke`,
      { method: 'POST', role: 'ADMIN' }
    );
  },

  // ── Admin Donation APIs ─────────────────────────────────────────────
  listDonationsAdmin(params: DonationListParams = {}) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v === undefined || v === '') return;
      qs.set(k, String(v));
    });
    return apiRequest<ApiEnvelope<AdminDonationListItem[]> & { meta?: DonationListMeta }>(
      `/admin/donations?${qs}`,
      { role: 'ADMIN' }
    );
  },

  getDonationAdmin(id: string) {
    return apiRequest<ApiEnvelope<DonationRecord>>(
      `/admin/donations/${encodeURIComponent(id)}`,
      { role: 'ADMIN' }
    );
  },

  exportDonationsAdmin(params: Record<string, string> = {}) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v === undefined || v === '') return;
      qs.set(k, v);
    });
    return downloadBlob(
      `${API_BASE_URL}/admin/donations/export?${qs}`,
      getStoredAuthToken('ADMIN')
    );
  },

  downloadAdminReceipt(donationId: string) {
    return downloadBlob(
      `${API_BASE_URL}/admin/donations/${encodeURIComponent(donationId)}/receipt`,
      getStoredAuthToken('ADMIN')
    );
  },

  getDonationStatsAdmin() {
    return apiRequest<ApiEnvelope<DonationStats>>('/admin/donations/stats', { role: 'ADMIN' });
  },

  // ── Admin Donation Category APIs ────────────────────────────────────
  listCategoriesAdmin(params: DonationCategoryParams = {}) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v === undefined) return;
      qs.set(k, String(v));
    });
    const suffix = qs.toString() ? `?${qs}` : '';
    return apiRequest<ApiEnvelope<DonationCategory[]>>(`/admin/donation-categories${suffix}`, { role: 'ADMIN' });
  },

  createCategoryAdmin(payload: Partial<DonationCategory>) {
    return apiRequest<ApiEnvelope<DonationCategory>>('/admin/donation-categories', {
      method: 'POST',
      body: JSON.stringify(payload),
      role: 'ADMIN',
    });
  },

  updateCategoryAdmin(id: string, body: FormData | Partial<DonationCategory>) {
    return apiRequest<ApiEnvelope<DonationCategory>>(`/admin/donation-categories/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: body instanceof FormData ? body : JSON.stringify(body),
      role: 'ADMIN',
    });
  },

  patchCategoryStatusAdmin(id: string, isActive: boolean) {
    return apiRequest<ApiEnvelope<DonationCategory>>(
      `/admin/donation-categories/${encodeURIComponent(id)}/status`,
      { method: 'PATCH', body: JSON.stringify({ isActive }), role: 'ADMIN' }
    );
  },

  deleteCategoryAdmin(id: string) {
    return apiRequest<ApiEnvelope<null>>(`/admin/donation-categories/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      role: 'ADMIN',
    });
  },
};

interface DonationListMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
