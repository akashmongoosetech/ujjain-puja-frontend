import { apiRequest, isBackendApiEnabled } from './apiClient';
import type { ApiEnvelope } from './poojanApi';
import type {
  GalleryCategoryPayload,
  GalleryCategoryRecord,
  GalleryItemPayload,
  GalleryItemRecord,
  GalleryMediaType,
  GalleryPaginationMeta,
} from '../types/gallery';

export const galleryApi = {
  isEnabled(): boolean {
    return isBackendApiEnabled();
  },

  // Public Gallery APIs
  listPublicCategories() {
    return apiRequest<ApiEnvelope<GalleryCategoryRecord[]>>('/gallery/categories', {
      skipAuth: true,
    });
  },

  listPublicItems(params: {
    category?: string;
    mediaType?: 'ALL' | GalleryMediaType;
    featured?: boolean;
    search?: string;
    page?: number;
    limit?: number;
  } = {}) {
    const qs = new URLSearchParams();
    if (params.category && params.category !== 'ALL') qs.set('category', params.category);
    if (params.mediaType && params.mediaType !== 'ALL') qs.set('mediaType', params.mediaType);
    if (params.featured) qs.set('featured', 'true');
    if (params.search) qs.set('search', params.search);
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiRequest<ApiEnvelope<GalleryItemRecord[]> & { meta?: GalleryPaginationMeta }>(
      `/gallery${suffix}`,
      { skipAuth: true }
    );
  },

  listPublicFeatured(limit = 6) {
    return apiRequest<ApiEnvelope<GalleryItemRecord[]>>(
      `/gallery/featured?limit=${encodeURIComponent(String(limit))}`,
      { skipAuth: true }
    );
  },

  // Admin Category APIs
  listAdminCategories() {
    return apiRequest<ApiEnvelope<GalleryCategoryRecord[]>>('/admin/gallery/categories', {
      role: 'ADMIN',
    });
  },

  createCategory(payload: GalleryCategoryPayload) {
    return apiRequest<ApiEnvelope<GalleryCategoryRecord>>('/admin/gallery/categories', {
      method: 'POST',
      role: 'ADMIN',
      body: JSON.stringify(payload),
    });
  },

  updateCategory(id: string, payload: GalleryCategoryPayload) {
    return apiRequest<ApiEnvelope<GalleryCategoryRecord>>(
      `/admin/gallery/categories/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        role: 'ADMIN',
        body: JSON.stringify(payload),
      }
    );
  },

  updateCategoryStatus(id: string, isActive: boolean) {
    return apiRequest<ApiEnvelope<GalleryCategoryRecord>>(
      `/admin/gallery/categories/${encodeURIComponent(id)}/status`,
      {
        method: 'PATCH',
        role: 'ADMIN',
        body: JSON.stringify({ isActive }),
      }
    );
  },

  deleteCategory(id: string, reassignTo?: string) {
    const suffix = reassignTo ? `?reassignTo=${encodeURIComponent(reassignTo)}` : '';
    return apiRequest<ApiEnvelope<{ deletedCategoryId: string; reassignedCount: number }>>(
      `/admin/gallery/categories/${encodeURIComponent(id)}${suffix}`,
      {
        method: 'DELETE',
        role: 'ADMIN',
      }
    );
  },

  // Admin Gallery Item APIs
  listAdminItems(params: {
    search?: string;
    mediaType?: 'ALL' | GalleryMediaType;
    isActive?: 'ALL' | 'true' | 'false';
    isFeatured?: 'ALL' | 'true' | 'false';
    category?: string;
    sort?: 'order' | 'newest' | 'oldest';
    page?: number;
    limit?: number;
  } = {}) {
    const qs = new URLSearchParams();
    if (params.search) qs.set('search', params.search);
    if (params.mediaType && params.mediaType !== 'ALL') qs.set('mediaType', params.mediaType);
    if (params.isActive && params.isActive !== 'ALL') qs.set('isActive', params.isActive);
    if (params.isFeatured && params.isFeatured !== 'ALL') qs.set('isFeatured', params.isFeatured);
    if (params.category && params.category !== 'ALL') qs.set('category', params.category);
    if (params.sort) qs.set('sort', params.sort);
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiRequest<ApiEnvelope<GalleryItemRecord[]> & { meta?: GalleryPaginationMeta }>(
      `/admin/gallery${suffix}`,
      { role: 'ADMIN' }
    );
  },

  getAdminItemById(id: string) {
    return apiRequest<ApiEnvelope<GalleryItemRecord>>(
      `/admin/gallery/${encodeURIComponent(id)}`,
      { role: 'ADMIN' }
    );
  },

  createItem(payload: GalleryItemPayload) {
    return apiRequest<ApiEnvelope<GalleryItemRecord>>('/admin/gallery', {
      method: 'POST',
      role: 'ADMIN',
      body: JSON.stringify(payload),
    });
  },

  updateItem(id: string, payload: GalleryItemPayload) {
    return apiRequest<ApiEnvelope<GalleryItemRecord>>(
      `/admin/gallery/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        role: 'ADMIN',
        body: JSON.stringify(payload),
      }
    );
  },

  updateItemStatus(id: string, isActive: boolean) {
    return apiRequest<ApiEnvelope<GalleryItemRecord>>(
      `/admin/gallery/${encodeURIComponent(id)}/status`,
      {
        method: 'PATCH',
        role: 'ADMIN',
        body: JSON.stringify({ isActive }),
      }
    );
  },

  updateItemFeatured(id: string, isFeatured: boolean) {
    return apiRequest<ApiEnvelope<GalleryItemRecord>>(
      `/admin/gallery/${encodeURIComponent(id)}/featured`,
      {
        method: 'PATCH',
        role: 'ADMIN',
        body: JSON.stringify({ isFeatured }),
      }
    );
  },

  updateItemOrder(id: string, displayOrder: number) {
    return apiRequest<ApiEnvelope<GalleryItemRecord>>(
      `/admin/gallery/${encodeURIComponent(id)}/order`,
      {
        method: 'PATCH',
        role: 'ADMIN',
        body: JSON.stringify({ displayOrder }),
      }
    );
  },

  deleteItem(id: string) {
    return apiRequest<ApiEnvelope<{ deletedItemId: string }>>(
      `/admin/gallery/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
        role: 'ADMIN',
      }
    );
  },
};
