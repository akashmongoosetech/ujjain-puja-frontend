export type SeoSchemaType =
  | 'WebPage'
  | 'Service'
  | 'Article'
  | 'BlogPosting'
  | 'FAQPage'
  | 'CollectionPage'
  | 'AboutPage'
  | 'ContactPage';

export interface PageSeoOverride {
  path: string;
  label: string;
  metaTitle: string;
  metaDescription: string;
  focusKeyword: string;
  secondaryKeywords: string[];
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImageUrl: string;
  twitterTitle: string;
  twitterDescription: string;
  twitterImageUrl: string;
  schemaType: SeoSchemaType;
  noIndex: boolean;
  noFollow: boolean;
}

export interface EntitySeoFields {
  metaTitle?: string;
  metaDescription?: string;
  focusKeyword?: string;
  secondaryKeywords?: string[];
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImageUrl?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImageUrl?: string;
  schemaType?: string;
  noIndex?: boolean;
  noFollow?: boolean;
}

export interface SeoSettings {
  id?: string;
  siteName: string;
  siteUrl: string;
  defaultTitleSuffix: string;
  defaultDescription: string;
  defaultOgImage: string;
  twitterHandle: string;
  locale: string;
  contactPhone: string;
  contactEmail: string;
  verifiedStreetAddress: string;
  verifiedPostalCode: string;
  serviceAreas: string[];
  robotsTxtExtra?: string;
  llmsTxtIntro?: string;
  logoUrl?: string;
  defaultTitleTemplate?: string;
  gscPropertyUrl?: string;
  bingSiteUrl?: string;
  automation?: SeoAutomationSettings;
  lastSitemapGeneratedAt?: string | null;
  lastImageSitemapGeneratedAt?: string | null;
  lastFullSyncAt?: string | null;
  lastFullAuditAt?: string | null;
  lastIndexingSubmittedAt?: string | null;
  lastBuildSyncAt?: string | null;
  lastLlmsSyncAt?: string | null;
  pageOverrides: PageSeoOverride[];
  updatedAt?: string;
}

export interface SeoAutomationSettings {
  autoSyncEnabled: boolean;
  autoSitemapEnabled: boolean;
  autoAeoGeoEnabled: boolean;
  autoSubmitOnPublish: boolean;
  autoAuditEnabled: boolean;
  jobBatchSize: number;
  maxJobRetries: number;
}

export interface SeoAuditIssue {
  severity: 'error' | 'warning' | 'info';
  code: string;
  entityType: 'PAGE' | 'PUJA' | 'BLOG' | 'GLOBAL';
  path: string;
  message: string;
}

export interface SeoAuditReport {
  checkedAt: string;
  summary: {
    staticRoutesCount: number;
    activePujasCount: number;
    publishedBlogsCount: number;
    draftOrUnpublishedBlogsCount: number;
    errorCount: number;
    warningCount: number;
    infoCount: number;
    externalMetricsNote: string;
  };
  discovery: {
    baseUrl: string;
    sitemapUrl: string;
    robotsUrl: string;
    llmsUrl: string;
    rssUrl: string;
    redirectsCount: number;
  };
  issues: SeoAuditIssue[];
}

export interface SlugRedirectRecord {
  id: string;
  entityType: 'PUJA' | 'BLOG' | 'PAGE';
  oldSlug: string;
  newSlug: string;
  targetPath: string;
  statusCode: 301 | 302;
  createdAt?: string;
  updatedAt?: string;
}

export type ExternalIndexingStatus =
  | 'NOT_VERIFIED'
  | 'SUBMITTED'
  | 'PENDING'
  | 'FAILED'
  | 'INDEXED_VERIFIED'
  | 'EXCLUDED';

export type WebsiteUrlFilter =
  | 'ALL'
  | 'INDEXED'
  | 'NOT_VERIFIED'
  | 'SUBMITTED'
  | 'PENDING'
  | 'FAILED'
  | 'NOINDEX'
  | 'MISSING_SEO'
  | 'SITEMAP_EXCLUDED'
  | 'RECENTLY_UPDATED'
  | 'DELETED';

export interface WebsiteUrlRecord {
  id: string;
  path: string;
  url: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  pageType: 'STATIC' | 'PUJA' | 'CATEGORY' | 'BLOG' | 'SERVICE' | 'LEGAL';
  sourceType: 'FRONTEND_ROUTE' | 'MONGODB_PUJA' | 'MONGODB_CATEGORY' | 'MONGODB_BLOG' | 'SYSTEM';
  sourceId: string;
  slug: string;
  contentStatus: 'PUBLISHED' | 'DRAFT' | 'UNPUBLISHED' | 'DELETED';
  indexable: boolean;
  noIndex: boolean;
  noFollow: boolean;
  includeInSitemap: boolean;
  seoStatus: 'OPTIMAL' | 'NEEDS_ATTENTION' | 'MISSING_SEO' | 'EXCLUDED';
  seoIssues: string[];
  schemaTypes: string[];
  imageUrl: string;
  imageAlt: string;
  customSeoProtected: boolean;
  externalIndexingStatus: ExternalIndexingStatus;
  lastIndexingProvider: string;
  lastIndexingResponse: string;
  aeoScore: number;
  aeoRecommendations: string[];
  geoScore: number;
  geoServiceAreas: string[];
  geoRecommendations: string[];
  lastModifiedAt?: string | null;
  lastSyncedAt?: string | null;
  lastSubmittedAt?: string | null;
  lastAuditedAt?: string | null;
  updatedAt?: string;
}

export interface SearchEngineProviderStatus {
  provider: 'GOOGLE_SEARCH_CONSOLE' | 'BING_WEBMASTER' | 'GOOGLE_INDEXING_API' | 'INDEXNOW';
  name: string;
  status: 'CONNECTED' | 'NOT_CONNECTED' | 'PARTIALLY_CONFIGURED' | 'UNSUPPORTED';
  configuredProperty: string;
  credentialsConfigured: boolean;
  supportedOperations: string[];
  unsupportedOperations: string[];
  note: string;
}

export interface PersistentAuditIssue {
  url: string;
  path: string;
  code: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  message: string;
  suggestedFix: string;
  status: 'OPEN' | 'RESOLVED';
}

export interface SeoAuditRecord {
  id: string;
  scope: 'FULL' | 'SINGLE' | 'SELECTED';
  targetPaths: string[];
  summary: {
    urlsChecked: number;
    criticalCount: number;
    highCount: number;
    mediumCount: number;
    lowCount: number;
    duplicateTitlesCount: number;
    duplicateDescriptionsCount: number;
    missingCanonicalsCount: number;
    missingAltTextCount: number;
    missingSchemaCount: number;
  };
  issues: PersistentAuditIssue[];
  initiatedBy: 'ADMIN' | 'AUTOMATIC' | 'BUILD_SYNC';
  completedAt: string;
  createdAt?: string;
}

export interface IndexingJobRecord {
  id: string;
  jobType: string;
  dedupeKey: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  priority: number;
  attempts: number;
  maxAttempts: number;
  runAfter?: string;
  startedAt?: string | null;
  completedAt?: string | null;
  lastError: string;
  resultSummary: string;
  initiatedBy: 'ADMIN' | 'AUTOMATIC' | 'BUILD_SYNC';
  createdAt?: string;
}

export interface IndexingHistoryRecord {
  id: string;
  actionType: string;
  affectedUrl: string;
  path: string;
  provider: 'INTERNAL' | 'GOOGLE_SEARCH_CONSOLE' | 'BING_WEBMASTER';
  operation: string;
  internalStatus: 'SUCCESS' | 'FAILED' | 'PENDING' | 'SKIPPED' | 'UNSUPPORTED';
  externalStatus: string;
  httpStatus: number | null;
  providerResponse: string;
  errorMessage: string;
  retryCount: number;
  initiatedBy: 'ADMIN' | 'AUTOMATIC' | 'BUILD_SYNC';
  createdAt?: string;
}

export interface WebsiteChangeLogRecord {
  id: string;
  entityType: string;
  entityId: string;
  eventType: string;
  affectedPath: string;
  summary: string;
  autoSyncQueued: boolean;
  createdAt?: string;
}

export interface WebsiteSeoDashboard {
  counts: {
    totalUrls: number;
    publishedUrls: number;
    indexableUrls: number;
    inSitemapUrls: number;
    excludedUrls: number;
    noindexUrls: number;
    submittedUrls: number;
    verifiedIndexedUrls: number;
    pendingUrls: number;
    failedUrls: number;
    notVerifiedUrls: number;
    missingSeoUrls: number;
    needsAttentionUrls: number;
    optimalSeoUrls: number;
    missingAltTextUrls: number;
    missingSchemaUrls: number;
    missingCanonicalsUrls: number;
    duplicateTitlesCount: number;
    duplicateDescriptionsCount: number;
    deletedTrackedUrls: number;
  };
  scores: {
    averageAeoScore: number;
    averageGeoScore: number;
  };
  timestamps: {
    lastFullSyncAt: string | null;
    lastSitemapGeneratedAt: string | null;
    lastLlmsSyncAt: string | null;
    lastFullAuditAt: string | null;
    lastIndexingSubmittedAt: string | null;
    lastBuildSyncAt: string | null;
  };
  jobs: {
    pending: number;
    processing: number;
    completed: number;
    failed: number;
  };
  providers: SearchEngineProviderStatus[];
  automation: SeoAutomationSettings;
  recentChanges: WebsiteChangeLogRecord[];
  lastAuditSummary: SeoAuditRecord['summary'] | null;
  honestyNotice: string;
}

export interface AeoGeoOverview {
  totalEvaluated: number;
  averageAeoScore: number;
  averageGeoScore: number;
  pages: Array<{
    path: string;
    url: string;
    title: string;
    pageType: string;
    aeoScore: number;
    aeoRecommendations: string[];
    geoScore: number;
    geoServiceAreas: string[];
    geoRecommendations: string[];
    lastSyncedAt?: string | null;
  }>;
}

// Keyword Strategy Types (Phase 5)
export interface KeywordDensityAnalysis {
  totalWords: number;
  keywordDensity: Record<string, {
    count: number;
    density: number;
    optimal: boolean;
    status: 'underused' | 'optimal' | 'overused';
  }>;
  foundKeywords: string[];
  missingKeywords: string[];
  recommendations: string[];
}

export interface KeywordSuggestions {
  focusKeyword: string;
  secondaryKeywords: string[];
  allSuggestions: string[];
  extractedFromContent: string[];
  relevantClusters: string[];
}

export interface KeywordStrategyValidation {
  isValid: boolean;
  issues: string[];
  warnings: string[];
  densityAnalysis: KeywordDensityAnalysis | null;
  suggestions: KeywordSuggestions;
}

export interface SpiritualKeywordClusters {
  ujjain: string[];
  puja_rituals: string[];
  dosha_remedies: string[];
  pilgrimage_travel: string[];
  kundli_astrology: string[];
  temples_sites: string[];
}

export interface AnalyzeKeywordDensityRequest {
  entityType: string;
  entityId?: string;
  entityData: {
    description?: string;
    content?: string;
    shortDescription?: string;
    overview?: string;
    seo?: EntitySeoFields;
  };
}

export interface KeywordSuggestionsRequest {
  entityType: string;
  entityData: {
    description?: string;
    content?: string;
    shortDescription?: string;
    overview?: string;
    seo?: EntitySeoFields;
  };
  existingKeywords?: string[];
}

export interface ValidateKeywordStrategyRequest {
  entityType: string;
  entityData: {
    description?: string;
    content?: string;
    shortDescription?: string;
    overview?: string;
    seo?: EntitySeoFields;
  };
}

export interface RelevantKeywordsRequest {
  contentType: string;
  customKeywords?: string[];
}
