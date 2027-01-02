import { apiRequest, isBackendApiEnabled } from './apiClient';
import type {
  AeoGeoOverview,
  IndexingHistoryRecord,
  IndexingJobRecord,
  KeywordDensityAnalysis,
  KeywordSuggestions,
  KeywordStrategyValidation,
  RelevantKeywordsRequest,
  SearchEngineProviderStatus,
  SeoAuditRecord,
  SeoAuditReport,
  SeoSettings,
  SlugRedirectRecord,
  SpiritualKeywordClusters,
  WebsiteChangeLogRecord,
  WebsiteSeoDashboard,
  WebsiteUrlFilter,
  WebsiteUrlRecord,
} from '../types/seo';

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export const seoApi = {
  isEnabled(): boolean {
    return isBackendApiEnabled();
  },

  async getPublicConfig() {
    return apiRequest<ApiResponse<SeoSettings>>('/seo/config', {
      skipAuth: true,
    });
  },

  async lookupRedirect(entityType: 'PUJA' | 'BLOG' | 'PAGE', slug: string) {
    const qs = new URLSearchParams({ entityType, slug }).toString();
    return apiRequest<ApiResponse<SlugRedirectRecord | null>>(`/seo/redirect?${qs}`, {
      skipAuth: true,
    });
  },

  async getAdminSettings() {
    return apiRequest<ApiResponse<SeoSettings>>('/admin/website-seo/settings', {
      role: 'ADMIN',
    });
  },

  async updateAdminSettings(payload: Partial<SeoSettings>) {
    return apiRequest<ApiResponse<SeoSettings>>('/admin/website-seo/settings', {
      method: 'PUT',
      role: 'ADMIN',
      body: JSON.stringify(payload),
    });
  },

  async getAdminAudit() {
    return apiRequest<ApiResponse<SeoAuditReport>>('/admin/website-seo/audit', {
      role: 'ADMIN',
    });
  },

  async listAdminRedirects() {
    return apiRequest<ApiResponse<SlugRedirectRecord[]>>('/admin/website-seo/redirects', {
      role: 'ADMIN',
    });
  },

  async createAdminRedirect(payload: {
    entityType: 'PUJA' | 'BLOG' | 'PAGE';
    oldSlug: string;
    newSlug: string;
    targetPath: string;
    statusCode?: 301 | 302;
  }) {
    return apiRequest<ApiResponse<SlugRedirectRecord>>('/admin/website-seo/redirects', {
      method: 'POST',
      role: 'ADMIN',
      body: JSON.stringify(payload),
    });
  },

  async deleteAdminRedirect(id: string) {
    return apiRequest<ApiResponse<unknown>>(`/admin/website-seo/redirects/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      role: 'ADMIN',
    });
  },

  // Dynamic Website SEO, Indexing, AEO/GEO & Automation APIs
  async getDashboard() {
    return apiRequest<ApiResponse<WebsiteSeoDashboard>>('/admin/website-seo/dashboard', {
      role: 'ADMIN',
    });
  },

  async listUrls(params: {
    page?: number;
    limit?: number;
    search?: string;
    filter?: WebsiteUrlFilter;
    pageType?: string;
    sort?: string;
  }) {
    const qs = new URLSearchParams();
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    if (params.search) qs.set('search', params.search);
    if (params.filter) qs.set('filter', params.filter);
    if (params.pageType) qs.set('pageType', params.pageType);
    if (params.sort) qs.set('sort', params.sort);
    return apiRequest<
      ApiResponse<{
        items: WebsiteUrlRecord[];
        pagination: { page: number; limit: number; total: number; totalPages: number };
      }>
    >(`/admin/website-seo/urls?${qs.toString()}`, { role: 'ADMIN' });
  },

  async getUrlDetails(id: string) {
    return apiRequest<ApiResponse<{ url: WebsiteUrlRecord; history: IndexingHistoryRecord[] }>>(
      `/admin/website-seo/urls/${encodeURIComponent(id)}`,
      { role: 'ADMIN' }
    );
  },

  async updateUrlRecord(
    id: string,
    payload: Partial<
      Pick<
        WebsiteUrlRecord,
        | 'metaTitle'
        | 'metaDescription'
        | 'canonicalUrl'
        | 'includeInSitemap'
        | 'noIndex'
        | 'noFollow'
        | 'imageAlt'
        | 'customSeoProtected'
      >
    >
  ) {
    return apiRequest<ApiResponse<WebsiteUrlRecord>>(`/admin/website-seo/urls/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      role: 'ADMIN',
      body: JSON.stringify(payload),
    });
  },

  async syncAllUrls() {
    return apiRequest<ApiResponse<{ syncedCount: number; deletedMarkedCount: number; syncedAt: string }>>(
      '/admin/website-seo/urls/sync',
      { method: 'POST', role: 'ADMIN' }
    );
  },

  async syncSingleUrl(id: string) {
    return apiRequest<ApiResponse<WebsiteUrlRecord>>(`/admin/website-seo/urls/${encodeURIComponent(id)}/sync`, {
      method: 'POST',
      role: 'ADMIN',
    });
  },

  async submitUrlForIndexing(payload: {
    urlId?: string;
    path?: string;
    provider: 'BING_WEBMASTER' | 'GOOGLE_SEARCH_CONSOLE';
    action: 'SUBMIT' | 'REINDEX' | 'INSPECT';
  }) {
    const endpoint = payload.action === 'REINDEX' ? '/admin/website-seo/reindex' : '/admin/website-seo/index';
    return apiRequest<ApiResponse<{ url: WebsiteUrlRecord; result: Record<string, unknown> }>>(endpoint, {
      method: 'POST',
      role: 'ADMIN',
      body: JSON.stringify(payload),
    });
  },

  async bulkIndexUrls(payload: {
    urlIds: string[];
    provider: 'BING_WEBMASTER' | 'GOOGLE_SEARCH_CONSOLE';
    action: 'SUBMIT' | 'REINDEX' | 'INSPECT';
  }) {
    return apiRequest<ApiResponse<{ requestedCount: number; queuedCount: number; deduplicatedCount: number }>>(
      '/admin/website-seo/bulk-index',
      { method: 'POST', role: 'ADMIN', body: JSON.stringify(payload) }
    );
  },

  async regenerateSitemap() {
    return apiRequest<ApiResponse<{ bytes: number; urlCount: number; generatedAt: string }>>(
      '/admin/website-seo/sitemap/regenerate',
      { method: 'POST', role: 'ADMIN' }
    );
  },

  async regenerateImageSitemap() {
    return apiRequest<ApiResponse<{ bytes: number; urlCount: number; imageCount: number; generatedAt: string }>>(
      '/admin/website-seo/sitemap/regenerate-image',
      { method: 'POST', role: 'ADMIN' }
    );
  },

  async submitSitemap(provider: 'ALL' | 'GOOGLE_SEARCH_CONSOLE' | 'BING_WEBMASTER' = 'ALL') {
    return apiRequest<ApiResponse<{ sitemapUrl: string; results: Array<Record<string, unknown>> }>>(
      '/admin/website-seo/sitemap/submit',
      { method: 'POST', role: 'ADMIN', body: JSON.stringify({ provider }) }
    );
  },

  async syncLlmsTxt() {
    return apiRequest<ApiResponse<{ bytes: number; syncedAt: string }>>('/admin/website-seo/llms/sync', {
      method: 'POST',
      role: 'ADMIN',
    });
  },

  async getAeoGeo() {
    return apiRequest<ApiResponse<AeoGeoOverview>>('/admin/website-seo/aeo-geo', { role: 'ADMIN' });
  },

  async refreshAeoGeo() {
    return apiRequest<ApiResponse<AeoGeoOverview>>('/admin/website-seo/aeo-geo/refresh', {
      method: 'POST',
      role: 'ADMIN',
    });
  },

  async runPersistentAudit(payload: { scope: 'FULL' | 'SINGLE' | 'SELECTED'; targetPaths?: string[] }) {
    return apiRequest<ApiResponse<SeoAuditRecord>>('/admin/website-seo/audit', {
      method: 'POST',
      role: 'ADMIN',
      body: JSON.stringify(payload),
    });
  },

  async listAudits() {
    return apiRequest<ApiResponse<SeoAuditRecord[]>>('/admin/website-seo/audits', { role: 'ADMIN' });
  },

  async listJobs(status?: string) {
    const qs = status ? `?status=${encodeURIComponent(status)}` : '';
    return apiRequest<ApiResponse<IndexingJobRecord[]>>(`/admin/website-seo/jobs${qs}`, { role: 'ADMIN' });
  },

  async processJobsNow() {
    return apiRequest<ApiResponse<{ processed: number; completed: number; failed: number }>>(
      '/admin/website-seo/jobs/process',
      { method: 'POST', role: 'ADMIN' }
    );
  },

  async retryJob(id: string) {
    return apiRequest<ApiResponse<IndexingJobRecord>>(
      `/admin/website-seo/jobs/${encodeURIComponent(id)}/retry`,
      { method: 'POST', role: 'ADMIN' }
    );
  },

  async retryFailedJobs() {
    return apiRequest<ApiResponse<{ retriedCount: number }>>('/admin/website-seo/jobs/retry-failed', {
      method: 'POST',
      role: 'ADMIN',
    });
  },

  async listHistory(provider?: string) {
    const qs = provider ? `?provider=${encodeURIComponent(provider)}` : '';
    return apiRequest<ApiResponse<IndexingHistoryRecord[]>>(`/admin/website-seo/history${qs}`, {
      role: 'ADMIN',
    });
  },

  async listChanges() {
    return apiRequest<ApiResponse<WebsiteChangeLogRecord[]>>('/admin/website-seo/changes', {
      role: 'ADMIN',
    });
  },

  async getProviders() {
    return apiRequest<ApiResponse<SearchEngineProviderStatus[]>>('/admin/website-seo/providers', {
      role: 'ADMIN',
    });
  },

  async triggerBuildSync(buildVersion?: string) {
    return apiRequest<ApiResponse<{ syncedCount: number; deletedMarkedCount: number; syncedAt: string }>>(
      '/admin/website-seo/build-sync',
      {
        method: 'POST',
        role: 'ADMIN',
        body: JSON.stringify({ buildVersion: buildVersion || '' }),
      }
    );
  },

  // IndexNow Protocol (Phase 4)
  async getIndexNowStatus() {
    return apiRequest<ApiResponse<any>>('/admin/website-seo/indexnow/status', {
      role: 'ADMIN',
    });
  },

  async submitIndexNowUrls(payload: { urls?: string[]; path?: string }) {
    return apiRequest<ApiResponse<any>>('/admin/website-seo/indexnow/submit', {
      method: 'POST',
      role: 'ADMIN',
      body: JSON.stringify(payload),
    });
  },

  // AI-Powered SEO Generation (Phase 3)
  async generatePujaSeo(payload: {
    name: string;
    slug: string;
    category?: string;
    shortDescription?: string;
    significance?: string;
    location?: string;
    packages?: Array<{ name: string; price: number }>;
    faqs?: Array<{ question: string; answer: string }>;
  }) {
    return apiRequest<ApiResponse<any>>('/admin/website-seo/generate/puja', {
      method: 'POST',
      role: 'ADMIN',
      body: JSON.stringify(payload),
    });
  },

  async generateBlogSeo(payload: {
    title: string;
    slug: string;
    excerpt?: string;
    content?: string;
    category?: string;
    tags?: string[];
    author?: string;
  }) {
    return apiRequest<ApiResponse<any>>('/admin/website-seo/generate/blog', {
      method: 'POST',
      role: 'ADMIN',
      body: JSON.stringify(payload),
    });
  },

  async generateCategorySeo(payload: {
    name: string;
    slug: string;
    description?: string;
    pujas?: Array<{ name: string }>;
  }) {
    return apiRequest<ApiResponse<any>>('/admin/website-seo/generate/category', {
      method: 'POST',
      role: 'ADMIN',
      body: JSON.stringify(payload),
    });
  },

  async generateStaticPageSeo(payload: {
    path: string;
    label: string;
    existingContent?: string;
  }) {
    return apiRequest<ApiResponse<any>>('/admin/website-seo/generate/static-page', {
      method: 'POST',
      role: 'ADMIN',
      body: JSON.stringify(payload),
    });
  },

  async generateHomepageSeo(payload: {
    featuredPujas?: Array<{ name: string }>;
    categories?: Array<{ name: string }>;
    testimonials?: Array<any>;
    services?: string[];
  }) {
    return apiRequest<ApiResponse<any>>('/admin/website-seo/generate/homepage', {
      method: 'POST',
      role: 'ADMIN',
      body: JSON.stringify(payload),
    });
  },

  // Keyword Strategy (Phase 5)
  async analyzeKeywordDensity(payload: {
    entityType: string;
    entityId?: string;
    entityData: {
      description?: string;
      content?: string;
      shortDescription?: string;
      overview?: string;
      seo?: {
        focusKeyword?: string;
        secondaryKeywords?: string[];
      };
    };
  }) {
    return apiRequest<ApiResponse<KeywordDensityAnalysis>>('/admin/website-seo/keywords/analyze-density', {
      method: 'POST',
      role: 'ADMIN',
      body: JSON.stringify(payload),
    });
  },

  async getKeywordSuggestions(payload: {
    entityType: string;
    entityData: {
      description?: string;
      content?: string;
      shortDescription?: string;
      overview?: string;
      seo?: {
        focusKeyword?: string;
        secondaryKeywords?: string[];
      };
    };
    existingKeywords?: string[];
  }) {
    return apiRequest<ApiResponse<KeywordSuggestions>>('/admin/website-seo/keywords/suggestions', {
      method: 'POST',
      role: 'ADMIN',
      body: JSON.stringify(payload),
    });
  },

  async validateKeywordStrategy(payload: {
    entityType: string;
    entityData: {
      description?: string;
      content?: string;
      shortDescription?: string;
      overview?: string;
      seo?: {
        focusKeyword?: string;
        secondaryKeywords?: string[];
      };
    };
  }) {
    return apiRequest<ApiResponse<KeywordStrategyValidation>>('/admin/website-seo/keywords/validate', {
      method: 'POST',
      role: 'ADMIN',
      body: JSON.stringify(payload),
    });
  },

  async getKeywordClusters() {
    return apiRequest<ApiResponse<SpiritualKeywordClusters>>('/admin/website-seo/keywords/clusters', {
      role: 'ADMIN',
    });
  },

  async getRelevantKeywords(payload: RelevantKeywordsRequest) {
    return apiRequest<ApiResponse<{ contentType: string; keywords: string[] }>>('/admin/website-seo/keywords/relevant', {
      method: 'POST',
      role: 'ADMIN',
      body: JSON.stringify(payload),
    });
  },
};
