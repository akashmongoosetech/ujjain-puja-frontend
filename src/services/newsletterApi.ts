import {
  API_BASE_URL,
  ApiClientError,
  apiRequest,
  getStoredAuthToken,
  isBackendApiEnabled,
} from './apiClient';
import type {
  NewsletterApiResponse,
  NewsletterStatus,
  NewsletterSubscriberRecord,
} from '../types/newsletter';

export const newsletterApi = {
  async subscribe(email: string): Promise<NewsletterApiResponse> {
    return apiRequest<NewsletterApiResponse>('/newsletter/subscribe', {
      method: 'POST',
      skipAuth: true,
      body: JSON.stringify({ email }),
    });
  },

  async unsubscribe(token: string): Promise<NewsletterApiResponse<{ status: NewsletterStatus }>> {
    return apiRequest<NewsletterApiResponse<{ status: NewsletterStatus }>>(
      '/newsletter/unsubscribe',
      {
        method: 'POST',
        skipAuth: true,
        body: JSON.stringify({ token }),
      }
    );
  },

  async listAdminSubscribers(params: {
    search?: string;
    status?: string;
    page?: number;
    limit?: number;
  }): Promise<NewsletterApiResponse<NewsletterSubscriberRecord[]>> {
    const qs = new URLSearchParams();
    if (params.search?.trim()) qs.set('search', params.search.trim());
    if (params.status && params.status !== 'ALL') qs.set('status', params.status);
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    const query = qs.toString();
    return apiRequest<NewsletterApiResponse<NewsletterSubscriberRecord[]>>(
      `/admin/newsletter/subscribers${query ? `?${query}` : ''}`,
      { role: 'ADMIN' }
    );
  },

  async updateStatus(
    id: string,
    status: NewsletterStatus
  ): Promise<NewsletterApiResponse<NewsletterSubscriberRecord>> {
    return apiRequest<NewsletterApiResponse<NewsletterSubscriberRecord>>(
      `/admin/newsletter/subscribers/${encodeURIComponent(id)}/status`,
      {
        method: 'PATCH',
        role: 'ADMIN',
        body: JSON.stringify({ status }),
      }
    );
  },

  async deleteSubscriber(id: string): Promise<NewsletterApiResponse<{ deletedId: string }>> {
    return apiRequest<NewsletterApiResponse<{ deletedId: string }>>(
      `/admin/newsletter/subscribers/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
        role: 'ADMIN',
      }
    );
  },

  async downloadCsv(params: { search?: string; status?: string }): Promise<void> {
    if (!isBackendApiEnabled()) {
      throw new ApiClientError(0, 'VITE_API_BASE_URL is not configured.', 'API_DISABLED');
    }
    const qs = new URLSearchParams();
    if (params.search?.trim()) qs.set('search', params.search.trim());
    if (params.status && params.status !== 'ALL') qs.set('status', params.status);
    const token = getStoredAuthToken('ADMIN');
    const url = `${API_BASE_URL}/admin/newsletter/subscribers/export${qs.toString() ? `?${qs.toString()}` : ''}`;

    const res = await fetch(url, {
      method: 'GET',
      credentials: 'include',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });

    if (!res.ok) {
      const payload = await res.json().catch(() => ({}));
      throw new ApiClientError(
        res.status,
        payload?.message || 'Unable to export subscriber CSV.',
        payload?.code || 'EXPORT_FAILED'
      );
    }

    const blob = await res.blob();
    const objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = objectUrl;
    anchor.download = `newsletter-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(objectUrl);
  },
};
