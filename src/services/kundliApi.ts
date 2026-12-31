import { apiRequest, isBackendApiEnabled } from './apiClient';
import type { ApiEnvelope } from './poojanApi';
import type {
  AdminKundliRequestRecord,
  CreateKundliRequestPayload,
  KundliPaymentOrderResponse,
  KundliPaymentStatus,
  KundliRequestRecord,
  KundliRequestStatus,
  KundliServiceSettings,
  KundliSummaryMetrics,
} from '../types/kundli';

export interface KundliPaymentStatusResponse {
  request: KundliRequestRecord;
  verified: boolean;
  paymentStatus: KundliPaymentStatus;
  requestStatus: KundliRequestStatus;
  amountMismatch: boolean;
  failureReason: string;
}

export interface AdminKundliListMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  summary: KundliSummaryMetrics;
}

export const kundliApi = {
  isEnabled(): boolean {
    return isBackendApiEnabled();
  },

  // Public Settings
  getPublicSettings() {
    return apiRequest<ApiEnvelope<KundliServiceSettings>>('/kundli/settings', {
      skipAuth: true,
    });
  },

  // Authenticated User APIs
  createRequest(payload: CreateKundliRequestPayload) {
    return apiRequest<ApiEnvelope<KundliRequestRecord> & { deduplicated?: boolean }>(
      '/kundli/requests',
      {
        method: 'POST',
        role: 'USER',
        body: JSON.stringify(payload),
      }
    );
  },

  listMyRequests() {
    return apiRequest<ApiEnvelope<KundliRequestRecord[]>>('/kundli/my-requests', {
      role: 'USER',
    });
  },

  getMyRequestById(id: string) {
    return apiRequest<ApiEnvelope<KundliRequestRecord>>(
      `/kundli/my-requests/${encodeURIComponent(id)}`,
      { role: 'USER' }
    );
  },

  // Cashfree Payment APIs
  createPaymentOrder(requestId: string, returnUrl?: string) {
    return apiRequest<ApiEnvelope<KundliPaymentOrderResponse>>(
      `/kundli/${encodeURIComponent(requestId)}/create-payment`,
      {
        method: 'POST',
        role: 'USER',
        body: JSON.stringify(returnUrl ? { returnUrl } : {}),
      }
    );
  },

  retryPayment(requestId: string, returnUrl?: string) {
    return apiRequest<ApiEnvelope<KundliPaymentOrderResponse>>(
      `/kundli/${encodeURIComponent(requestId)}/retry-payment`,
      {
        method: 'POST',
        role: 'USER',
        body: JSON.stringify(returnUrl ? { returnUrl } : {}),
      }
    );
  },

  getPaymentStatus(requestId: string, orderId?: string, role: 'USER' | 'ADMIN' = 'USER') {
    const qs = orderId ? `?orderId=${encodeURIComponent(orderId)}` : '';
    return apiRequest<ApiEnvelope<KundliPaymentStatusResponse>>(
      `/kundli/${encodeURIComponent(requestId)}/payment-status${qs}`,
      { role }
    );
  },

  // Admin Management APIs
  listAdminRequests(
    params: {
      search?: string;
      requestStatus?: string;
      paymentStatus?: string;
      dateFrom?: string;
      dateTo?: string;
      sort?: 'newest' | 'oldest' | 'amount_desc' | 'amount_asc';
      page?: number;
      limit?: number;
    } = {}
  ) {
    const qs = new URLSearchParams();
    if (params.search) qs.set('search', params.search);
    if (params.requestStatus && params.requestStatus !== 'ALL') {
      qs.set('requestStatus', params.requestStatus);
    }
    if (params.paymentStatus && params.paymentStatus !== 'ALL') {
      qs.set('paymentStatus', params.paymentStatus);
    }
    if (params.dateFrom) qs.set('dateFrom', params.dateFrom);
    if (params.dateTo) qs.set('dateTo', params.dateTo);
    if (params.sort) qs.set('sort', params.sort);
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiRequest<ApiEnvelope<AdminKundliRequestRecord[]> & { meta?: AdminKundliListMeta }>(
      `/admin/kundli/requests${suffix}`,
      { role: 'ADMIN' }
    );
  },

  getAdminRequestById(id: string) {
    return apiRequest<ApiEnvelope<AdminKundliRequestRecord>>(
      `/admin/kundli/requests/${encodeURIComponent(id)}`,
      { role: 'ADMIN' }
    );
  },

  updateStatus(id: string, status: KundliRequestStatus, note?: string) {
    return apiRequest<ApiEnvelope<AdminKundliRequestRecord>>(
      `/admin/kundli/requests/${encodeURIComponent(id)}/status`,
      {
        method: 'PATCH',
        role: 'ADMIN',
        body: JSON.stringify({ status, note: note || '' }),
      }
    );
  },

  updateNotes(id: string, adminNotes: string) {
    return apiRequest<ApiEnvelope<AdminKundliRequestRecord>>(
      `/admin/kundli/requests/${encodeURIComponent(id)}/notes`,
      {
        method: 'PATCH',
        role: 'ADMIN',
        body: JSON.stringify({ adminNotes }),
      }
    );
  },

  updateDelivery(
    id: string,
    payload: { deliveryMessage: string; deliveryUrl: string; markDelivered: boolean }
  ) {
    return apiRequest<ApiEnvelope<AdminKundliRequestRecord>>(
      `/admin/kundli/requests/${encodeURIComponent(id)}/delivery`,
      {
        method: 'PATCH',
        role: 'ADMIN',
        body: JSON.stringify(payload),
      }
    );
  },

  getAdminSettings() {
    return apiRequest<ApiEnvelope<KundliServiceSettings>>('/admin/kundli/settings', {
      role: 'ADMIN',
    });
  },

  updateAdminSettings(payload: Partial<KundliServiceSettings>) {
    return apiRequest<ApiEnvelope<KundliServiceSettings>>('/admin/kundli/settings', {
      method: 'PUT',
      role: 'ADMIN',
      body: JSON.stringify(payload),
    });
  },
};
