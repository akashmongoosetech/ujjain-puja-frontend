import { apiRequest, isBackendApiEnabled } from './apiClient';
import type {
  AdminTestimonialRecord,
  FeaturedOptionItem,
  HomepageConfig,
  HomepagePayload,
  PublicTestimonialRecord,
  SubmitTestimonialInput,
  TestimonialSeo,
  TestimonialStatus,
  TestimonialSummaryCounts,
} from '../types/homepage';

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export const homepageApi = {
  isEnabled: (): boolean => isBackendApiEnabled(),

  async getPublicHomepage(): Promise<{ success: boolean; data: HomepagePayload }> {
    return apiRequest<{ success: boolean; data: HomepagePayload }>('/homepage', {
      skipAuth: true,
    });
  },

  async getAdminHomepage(): Promise<{
    success: boolean;
    data: HomepageConfig;
    availableFeaturedOptions: FeaturedOptionItem[];
  }> {
    return apiRequest<{
      success: boolean;
      data: HomepageConfig;
      availableFeaturedOptions: FeaturedOptionItem[];
    }>('/admin/homepage', { role: 'ADMIN' });
  },

  async updateAdminHomepage(
    config: HomepageConfig
  ): Promise<{ success: boolean; message: string; data: HomepageConfig }> {
    return apiRequest<{ success: boolean; message: string; data: HomepageConfig }>(
      '/admin/homepage',
      {
        method: 'PUT',
        role: 'ADMIN',
        body: JSON.stringify(config),
      }
    );
  },

  async resetAdminHomepage(): Promise<{
    success: boolean;
    message: string;
    data: HomepageConfig;
  }> {
    return apiRequest<{ success: boolean; message: string; data: HomepageConfig }>(
      '/admin/homepage/reset',
      {
        method: 'POST',
        role: 'ADMIN',
      }
    );
  },

  async listApprovedTestimonials(params: {
    page?: number;
    limit?: number;
  } = {}): Promise<{
    success: boolean;
    data: PublicTestimonialRecord[];
    pagination: PaginationMeta;
  }> {
    const qs = new URLSearchParams();
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    const q = qs.toString();
    return apiRequest(`/testimonials${q ? `?${q}` : ''}`, { skipAuth: true });
  },

  async submitTestimonial(
    input: SubmitTestimonialInput
  ): Promise<{ success: boolean; message: string; data: { id: string; status: TestimonialStatus } }> {
    return apiRequest('/testimonials', {
      method: 'POST',
      skipAuth: true,
      body: JSON.stringify(input),
    });
  },

  async listAdminTestimonials(params: {
    status?: string;
    search?: string;
    page?: number;
    limit?: number;
  } = {}): Promise<{
    success: boolean;
    data: AdminTestimonialRecord[];
    summary: TestimonialSummaryCounts;
    pagination: PaginationMeta;
  }> {
    const qs = new URLSearchParams();
    if (params.status && params.status !== 'ALL') qs.set('status', params.status);
    if (params.search?.trim()) qs.set('search', params.search.trim());
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    const q = qs.toString();
    return apiRequest(`/admin/testimonials${q ? `?${q}` : ''}`, { role: 'ADMIN' });
  },

  async createAdminTestimonial(
    payload: SubmitTestimonialInput & {
      status?: TestimonialStatus;
      isFeatured?: boolean;
      displayOrder?: number;
      adminNote?: string;
      seo?: TestimonialSeo;
    }
  ): Promise<{ success: boolean; message: string; data: AdminTestimonialRecord }> {
    return apiRequest('/admin/testimonials', {
      method: 'POST',
      role: 'ADMIN',
      body: JSON.stringify(payload),
    });
  },

  async updateAdminTestimonial(
    id: string,
    payload: Partial<
      SubmitTestimonialInput & {
        status: TestimonialStatus;
        isFeatured: boolean;
        displayOrder: number;
        adminNote: string;
        seo?: TestimonialSeo;
      }
    >
  ): Promise<{ success: boolean; message: string; data: AdminTestimonialRecord }> {
    return apiRequest(`/admin/testimonials/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      role: 'ADMIN',
      body: JSON.stringify(payload),
    });
  },

  async deleteAdminTestimonial(
    id: string
  ): Promise<{ success: boolean; message: string; data: { deletedId: string } }> {
    return apiRequest(`/admin/testimonials/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      role: 'ADMIN',
    });
  },
};
