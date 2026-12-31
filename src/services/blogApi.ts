import { apiRequest, isBackendApiEnabled } from './apiClient';
import type { ApiEnvelope } from './poojanApi';
import type {
  AdminBlogComment,
  BlogCommentStatus,
  BlogCommentStatusCounts,
  BlogDashboardStats,
  BlogPaginationMeta,
  BlogPayload,
  BlogStatus,
  ManagedBlog,
  PublicBlogComment,
} from '../types/blog';

export const blogApi = {
  isEnabled(): boolean {
    return isBackendApiEnabled();
  },

  // Public Blog APIs
  listPublished(params: { search?: string; tag?: string; category?: string; featured?: boolean; page?: number; limit?: number } = {}) {
    const qs = new URLSearchParams();
    if (params.search) qs.set('search', params.search);
    if (params.tag && params.tag !== 'ALL') qs.set('tag', params.tag);
    if (params.category && params.category !== 'ALL') qs.set('category', params.category);
    if (params.featured) qs.set('featured', 'true');
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiRequest<ApiEnvelope<ManagedBlog[]> & { meta?: BlogPaginationMeta }>(
      `/blogs${suffix}`,
      { skipAuth: true }
    );
  },

  listFeatured(limit = 3) {
    return apiRequest<ApiEnvelope<ManagedBlog[]>>(
      `/blogs/featured?limit=${encodeURIComponent(String(limit))}`,
      { skipAuth: true }
    );
  },

  getBySlug(slug: string) {
    return apiRequest<ApiEnvelope<ManagedBlog>>(
      `/blogs/${encodeURIComponent(slug)}`,
      { skipAuth: true }
    );
  },

  getApprovedComments(slug: string, page = 1, limit = 20) {
    return apiRequest<ApiEnvelope<PublicBlogComment[]> & { meta?: BlogPaginationMeta }>(
      `/blogs/${encodeURIComponent(slug)}/comments?page=${page}&limit=${limit}`,
      { skipAuth: true }
    );
  },

  // Authenticated User Comment APIs
  submitComment(blogId: string, comment: string) {
    return apiRequest<ApiEnvelope<{ id: string; blogId: string; comment: string; status: BlogCommentStatus; createdAt: string }>>(
      `/blogs/${encodeURIComponent(blogId)}/comments`,
      {
        method: 'POST',
        role: 'USER',
        body: JSON.stringify({ comment }),
      }
    );
  },

  listMyComments(page = 1, limit = 20) {
    return apiRequest<
      ApiEnvelope<
        Array<{
          id: string;
          blogId: string | null;
          blogTitle: string;
          blogSlug: string | null;
          comment: string;
          status: BlogCommentStatus;
          createdAt: string;
          approvedAt: string | null;
        }>
      > & { meta?: BlogPaginationMeta }
    >(`/users/my-blog-comments?page=${page}&limit=${limit}`, { role: 'USER' });
  },

  // Admin Blog APIs
  listAdminBlogs(params: { search?: string; status?: string; featured?: string; page?: number; limit?: number } = {}) {
    const qs = new URLSearchParams();
    if (params.search) qs.set('search', params.search);
    if (params.status && params.status !== 'ALL') qs.set('status', params.status);
    if (params.featured && params.featured !== 'ALL') qs.set('featured', params.featured);
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiRequest<ApiEnvelope<ManagedBlog[]> & { meta?: BlogPaginationMeta }>(
      `/admin/blogs${suffix}`,
      { role: 'ADMIN' }
    );
  },

  getAdminBlogById(id: string) {
    return apiRequest<ApiEnvelope<ManagedBlog>>(
      `/admin/blogs/${encodeURIComponent(id)}`,
      { role: 'ADMIN' }
    );
  },

  createBlog(payload: BlogPayload) {
    return apiRequest<ApiEnvelope<ManagedBlog>>('/admin/blogs', {
      method: 'POST',
      role: 'ADMIN',
      body: JSON.stringify(payload),
    });
  },

  updateBlog(id: string, payload: BlogPayload) {
    return apiRequest<ApiEnvelope<ManagedBlog>>(
      `/admin/blogs/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        role: 'ADMIN',
        body: JSON.stringify(payload),
      }
    );
  },

  deleteBlog(id: string) {
    return apiRequest<ApiEnvelope<{ deletedBlogId: string; deletedCommentsCount: number }>>(
      `/admin/blogs/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
        role: 'ADMIN',
      }
    );
  },

  updateBlogStatus(id: string, status: BlogStatus) {
    return apiRequest<ApiEnvelope<ManagedBlog>>(
      `/admin/blogs/${encodeURIComponent(id)}/status`,
      {
        method: 'PATCH',
        role: 'ADMIN',
        body: JSON.stringify({ status }),
      }
    );
  },

  updateBlogFeatured(id: string, isFeatured: boolean) {
    return apiRequest<ApiEnvelope<ManagedBlog>>(
      `/admin/blogs/${encodeURIComponent(id)}/featured`,
      {
        method: 'PATCH',
        role: 'ADMIN',
        body: JSON.stringify({ isFeatured }),
      }
    );
  },

  // Admin Comment Moderation APIs
  listAdminComments(params: { status?: string; blogId?: string; search?: string; page?: number; limit?: number } = {}) {
    const qs = new URLSearchParams();
    if (params.status && params.status !== 'ALL') qs.set('status', params.status);
    if (params.blogId && params.blogId !== 'ALL') qs.set('blogId', params.blogId);
    if (params.search) qs.set('search', params.search);
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiRequest<
      ApiEnvelope<AdminBlogComment[]> & {
        meta?: BlogPaginationMeta & { statusCounts?: BlogCommentStatusCounts };
      }
    >(`/admin/blog-comments${suffix}`, { role: 'ADMIN' });
  },

  approveComment(id: string) {
    return apiRequest<ApiEnvelope<AdminBlogComment>>(
      `/admin/blog-comments/${encodeURIComponent(id)}/approve`,
      { method: 'PATCH', role: 'ADMIN' }
    );
  },

  rejectComment(id: string) {
    return apiRequest<ApiEnvelope<AdminBlogComment>>(
      `/admin/blog-comments/${encodeURIComponent(id)}/reject`,
      { method: 'PATCH', role: 'ADMIN' }
    );
  },

  deleteComment(id: string) {
    return apiRequest<ApiEnvelope<{ deletedCommentId: string }>>(
      `/admin/blog-comments/${encodeURIComponent(id)}`,
      { method: 'DELETE', role: 'ADMIN' }
    );
  },

  // Live Admin Dashboard Blog Stats
  fetchDashboardBlogStats() {
    return apiRequest<ApiEnvelope<{ blogStats?: BlogDashboardStats }>>('/dashboard/admin', {
      role: 'ADMIN',
    });
  },
};
