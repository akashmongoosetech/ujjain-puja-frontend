import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  Activity,
  AlertCircle,
  ArrowRightLeft,
  Bot,
  CheckCircle2,
  ExternalLink,
  FileSearch,
  Globe,
  Hash,
  ListChecks,
  Loader2,
  RefreshCw,
  Save,
  SearchCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { useAppContext } from '../../context/AppContext';
import { useSeoConfig } from '../../context/SeoConfigContext';
import { seoApi } from '../../services/seoApi';
import { WebsiteUrlsTab } from '../../components/admin/seo/WebsiteUrlsTab';
import { AutomationQueueTab } from '../../components/admin/seo/AutomationQueueTab';
import { ProvidersSettingsTab } from '../../components/admin/seo/ProvidersSettingsTab';
import {
  DEFAULT_STATIC_PAGE_OVERRIDES,
  SEO_KEYWORD_MAP,
  evaluateMetaLength,
} from '../../utils/seoRules';
import type {
  AeoGeoOverview,
  PageSeoOverride,
  SeoAuditRecord,
  SeoSchemaType,
  SeoSettings,
  SlugRedirectRecord,
  WebsiteSeoDashboard,
} from '../../types/seo';

type SeoTab =
  | 'overview'
  | 'urls'
  | 'audits'
  | 'aeo-geo'
  | 'queue'
  | 'providers'
  | 'pages'
  | 'redirects'
  | 'keywords'
  | 'keyword-strategy'
  | 'ai-generate';

const SCHEMA_TYPE_OPTIONS: SeoSchemaType[] = [
  'WebPage',
  'Service',
  'CollectionPage',
  'FAQPage',
  'AboutPage',
  'ContactPage',
  'Article',
  'BlogPosting',
];

function createEmptyOverride(path: string, label: string, schemaType: SeoSchemaType): PageSeoOverride {
  return {
    path,
    label,
    metaTitle: '',
    metaDescription: '',
    focusKeyword: '',
    secondaryKeywords: [],
    canonicalUrl: '',
    ogTitle: '',
    ogDescription: '',
    ogImageUrl: '',
    twitterTitle: '',
    twitterDescription: '',
    twitterImageUrl: '',
    schemaType,
    noIndex: false,
    noFollow: false,
  };
}

function formatTimestamp(ts?: string | null): string {
  if (!ts) return 'Never';
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return 'Never';
  return d.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
}

export function AdminSeoPage() {
  const { showToast } = useAppContext();
  const { refreshSettings } = useSeoConfig();
  const backendEnabled = seoApi.isEnabled();

  const [tab, setTab] = useState<SeoTab>('overview');
  const [loading, setLoading] = useState<boolean>(backendEnabled);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [dashboard, setDashboard] = useState<WebsiteSeoDashboard | null>(null);
  const [audits, setAudits] = useState<SeoAuditRecord[]>([]);
  const [aeoGeo, setAeoGeo] = useState<AeoGeoOverview | null>(null);
  const [auditSeverityFilter, setAuditSeverityFilter] = useState<string>('ALL');

  const [settings, setSettings] = useState<SeoSettings>({
    siteName: 'Ujjain Puja',
    siteUrl: 'https://ujjayini-pooja.sosapient.in',
    defaultTitleSuffix: 'Ujjain Puja',
    defaultDescription:
      'Explore traditional Vedic pujas, Janam Kundli making, local sightseeing taxi requests, and long-distance cab booking in Ujjain, Madhya Pradesh.',
    defaultOgImage: '',
    twitterHandle: '',
    locale: 'en_IN',
    contactPhone: '',
    contactEmail: '',
    verifiedStreetAddress: '',
    verifiedPostalCode: '',
    serviceAreas: ['Ujjain', 'Indore', 'Nalkheda', 'Omkareshwar'],
    robotsTxtExtra: '',
    llmsTxtIntro: '',
    gscPropertyUrl: '',
    bingSiteUrl: '',
    automation: {
      autoSyncEnabled: true,
      autoSitemapEnabled: true,
      autoAeoGeoEnabled: true,
      autoSubmitOnPublish: false,
      autoAuditEnabled: false,
      jobBatchSize: 10,
      maxJobRetries: 3,
    },
    pageOverrides: DEFAULT_STATIC_PAGE_OVERRIDES.map((p) =>
      createEmptyOverride(p.path, p.label, p.schemaType)
    ),
  });
  const [serviceAreasText, setServiceAreasText] = useState('Ujjain, Indore, Nalkheda, Omkareshwar');
  const [selectedOverridePath, setSelectedOverridePath] = useState<string>('/');

  const [redirects, setRedirects] = useState<SlugRedirectRecord[]>([]);
  const [newRedirect, setNewRedirect] = useState<{
    entityType: 'PUJA' | 'BLOG' | 'PAGE';
    oldSlug: string;
    newSlug: string;
    targetPath: string;
  }>({
    entityType: 'PUJA',
    oldSlug: '',
    newSlug: '',
    targetPath: '/pujas/',
  });

  // AI SEO Generation State
  const [aiTab, setAiTab] = useState<'puja' | 'blog' | 'category' | 'static' | 'homepage'>('puja');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<any>(null);
  const [aiError, setAiError] = useState('');

  // Puja AI Form State
  const [aiPujaForm, setAiPujaForm] = useState({
    name: '',
    slug: '',
    category: '',
    shortDescription: '',
    significance: '',
    location: 'Ujjain Temple Pavilion',
  });

  // Blog AI Form State
  const [aiBlogForm, setAiBlogForm] = useState({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    category: 'Vedic Knowledge',
    tags: '',
    author: 'Ujjain Puja Editorial',
  });

  // Category AI Form State
  const [aiCategoryForm, setAiCategoryForm] = useState({
    name: '',
    slug: '',
    description: '',
  });

  // Static Page AI Form State
  const [aiStaticForm, setAiStaticForm] = useState({
    path: '/',
    label: 'Home',
    existingContent: '',
  });

  // Homepage AI Form State
  const [aiHomepageForm, setAiHomepageForm] = useState({
    featuredPujas: '',
    categories: '',
    services: '',
  });

  // Keyword Strategy State
  const [keywordClusters, setKeywordClusters] = useState<any>(null);
  const [relevantKeywordsResult, setRelevantKeywordsResult] = useState<string>('');

  const mergePageOverrides = (incoming: PageSeoOverride[] = []): PageSeoOverride[] => {
    const map = new Map(incoming.map((item) => [item.path, item]));
    const base = DEFAULT_STATIC_PAGE_OVERRIDES.map((def) => {
      const existing = map.get(def.path);
      return existing
        ? { ...createEmptyOverride(def.path, def.label, def.schemaType), ...existing }
        : createEmptyOverride(def.path, def.label, def.schemaType);
    });
    const extras = incoming.filter(
      (item) => !DEFAULT_STATIC_PAGE_OVERRIDES.some((def) => def.path === item.path)
    );
    return [...base, ...extras];
  };

  const loadAll = useCallback(async () => {
    if (!backendEnabled) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [settingsRes, dashRes, auditsRes, aeoRes, redirectsRes] = await Promise.all([
        seoApi.getAdminSettings(),
        seoApi.getDashboard(),
        seoApi.listAudits(),
        seoApi.getAeoGeo(),
        seoApi.listAdminRedirects(),
      ]);
      if (settingsRes.data) {
        setSettings({
          ...settingsRes.data,
          pageOverrides: mergePageOverrides(settingsRes.data.pageOverrides),
        });
        setServiceAreasText((settingsRes.data.serviceAreas ?? []).join(', '));
      }
      setDashboard(dashRes.data ?? null);
      setAudits(auditsRes.data ?? []);
      setAeoGeo(aeoRes.data ?? null);
      setRedirects(redirectsRes.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load Website SEO & Indexing dashboard.');
    } finally {
      setLoading(false);
    }
  }, [backendEnabled]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  // Load keyword clusters on mount
  useEffect(() => {
    if (!backendEnabled) return;
    seoApi.getKeywordClusters()
      .then(res => {
        if (res.data) setKeywordClusters(res.data);
      })
      .catch(err => console.warn('Failed to load keyword clusters:', err));
  }, [backendEnabled]);

  const handleGenerateAiSeo = async () => {
    setAiLoading(true);
    setAiError('');
    setAiResult(null);
    try {
      let res: any;
      if (aiTab === 'puja') {
        res = await seoApi.generatePujaSeo(aiPujaForm);
      } else if (aiTab === 'blog') {
        res = await seoApi.generateBlogSeo({
          ...aiBlogForm,
          tags: aiBlogForm.tags.split(',').map((t) => t.trim()).filter(Boolean),
        });
      } else if (aiTab === 'category') {
        res = await seoApi.generateCategorySeo(aiCategoryForm);
      } else if (aiTab === 'static') {
        res = await seoApi.generateStaticPageSeo(aiStaticForm);
      } else if (aiTab === 'homepage') {
        res = await seoApi.generateHomepageSeo({
          featuredPujas: aiHomepageForm.featuredPujas.split(',').map((p) => ({ name: p.trim() })).filter((p) => p.name),
          categories: aiHomepageForm.categories.split(',').map((c) => ({ name: c.trim() })).filter((c) => c.name),
          services: aiHomepageForm.services.split(',').map((s) => s.trim()).filter(Boolean),
        });
      }
      if (res.data) {
        setAiResult(res.data);
        showToast({ type: 'success', title: 'AI SEO Generated', description: 'Review the generated metadata below.' });
      }
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Failed to generate SEO. Please try again.');
    } finally {
      setAiLoading(false);
    }
  };

  const copyToClipboard = (data: any) => {
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    showToast({ type: 'success', title: 'Copied', description: 'SEO JSON copied to clipboard.' });
  };

  const handleSyncAllUrls = async () => {
    if (!backendEnabled) return;
    setSyncing(true);
    try {
      const res = await seoApi.syncAllUrls();
      showToast({
        type: 'success',
        title: 'All URLs Synchronized',
        description: res.message || `Synced ${res.data.syncedCount} URLs.`,
      });
      await loadAll();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Sync Failed',
        description: err instanceof Error ? err.message : 'Unable to synchronize URLs.',
      });
    } finally {
      setSyncing(false);
    }
  };

  const handleRunFullAudit = async () => {
    if (!backendEnabled) return;
    setSyncing(true);
    try {
      const res = await seoApi.runPersistentAudit({ scope: 'FULL' });
      showToast({ type: 'success', title: 'Audit Completed', description: res.message });
      await loadAll();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Audit Failed',
        description: err instanceof Error ? err.message : 'Unable to run audit.',
      });
    } finally {
      setSyncing(false);
    }
  };

  // Keyword Strategy Handlers
  const handleAnalyzeKeywordDensity = async () => {
    const content = document.getElementById('kw-content') as HTMLTextAreaElement;
    const keywords = (document.getElementById('kw-keywords') as HTMLInputElement)?.value || '';
    if (!content?.value.trim()) {
      showToast({ type: 'error', title: 'Missing Content', description: 'Please enter content to analyze.' });
      return;
    }
    setSyncing(true);
    try {
      const res = await seoApi.analyzeKeywordDensity({
        entityType: 'page',
        entityData: {
          content: content.value,
          seo: {
            focusKeyword: '',
            secondaryKeywords: keywords.split(',').map(k => k.trim()).filter(Boolean),
          },
        },
      });
      if (res.data) {
        showToast({ type: 'success', title: 'Analysis Complete', description: 'Keyword density analysis completed.' });
        console.log('Density Analysis:', res.data);
      }
    } catch (err) {
      showToast({ type: 'error', title: 'Analysis Failed', description: err instanceof Error ? err.message : 'Unable to analyze keyword density.' });
    } finally {
      setSyncing(false);
    }
  };

  const handleGetKeywordSuggestions = async () => {
    const content = (document.getElementById('kw-suggestions-content') as HTMLTextAreaElement)?.value || '';
    const contentType = (document.getElementById('kw-suggestions-type') as HTMLSelectElement)?.value || 'page';
    const existingKeywords = (document.getElementById('kw-existing-keywords') as HTMLInputElement)?.value || '';
    if (!content.trim()) {
      showToast({ type: 'error', title: 'Missing Content', description: 'Please enter content context.' });
      return;
    }
    setSyncing(true);
    try {
      const res = await seoApi.getKeywordSuggestions({
        entityType: contentType,
        entityData: { content },
        existingKeywords: existingKeywords.split(',').map(k => k.trim()).filter(Boolean),
      });
      if (res.data) {
        showToast({ type: 'success', title: 'Suggestions Ready', description: 'AI keyword suggestions generated.' });
        console.log('Keyword Suggestions:', res.data);
      }
    } catch (err) {
      showToast({ type: 'error', title: 'Failed', description: err instanceof Error ? err.message : 'Unable to get keyword suggestions.' });
    } finally {
      setSyncing(false);
    }
  };

  const handleValidateKeywordStrategy = async () => {
    const focusKeyword = (document.getElementById('kw-focus') as HTMLInputElement)?.value || '';
    const secondaryKeywords = (document.getElementById('kw-secondary') as HTMLInputElement)?.value || '';
    const contentType = (document.getElementById('kw-validation-type') as HTMLSelectElement)?.value || 'page';
    const content = (document.getElementById('kw-validation-content') as HTMLTextAreaElement)?.value || '';
    setSyncing(true);
    try {
      const res = await seoApi.validateKeywordStrategy({
        entityType: contentType,
        entityData: {
          content,
          seo: {
            focusKeyword,
            secondaryKeywords: secondaryKeywords.split(',').map(k => k.trim()).filter(Boolean),
          },
        },
      });
      if (res.data) {
        showToast({ type: 'success', title: 'Validation Complete', description: 'Keyword strategy validation completed.' });
        console.log('Validation Result:', res.data);
      }
    } catch (err) {
      showToast({ type: 'error', title: 'Validation Failed', description: err instanceof Error ? err.message : 'Unable to validate keyword strategy.' });
    } finally {
      setSyncing(false);
    }
  };

  const handleGetRelevantKeywords = async () => {
    const contentType = (document.getElementById('relevant-content-type') as HTMLSelectElement)?.value || 'puja';
    const customKeywords = (document.getElementById('relevant-custom-keywords') as HTMLInputElement)?.value || '';
    setSyncing(true);
    try {
      const res = await seoApi.getRelevantKeywords({
        contentType,
        customKeywords: customKeywords.split(',').map(k => k.trim()).filter(Boolean),
      });
      if (res.data) {
        setRelevantKeywordsResult(res.data.keywords.join(', '));
        showToast({ type: 'success', title: 'Keywords Retrieved', description: `Found ${res.data.keywords.length} relevant keywords.` });
      }
    } catch (err) {
      showToast({ type: 'error', title: 'Failed', description: err instanceof Error ? err.message : 'Unable to get relevant keywords.' });
    } finally {
      setSyncing(false);
    }
  };

  // Render keyword clusters dynamically
  useEffect(() => {
    const container = document.getElementById('keyword-clusters-container');
    if (!container || !keywordClusters) return;

    const clustersHtml = Object.entries(keywordClusters as Record<string, string[]>).map(([name, keywords]) => `
      <div className="p-3 rounded-lg bg-[#FAF7F2] border border-[#E5DDD0]">
        <h4 className="font-semibold text-[#35251D] mb-2 capitalize">${name.replace('_', ' ')}</h4>
        <div className="flex flex-wrap gap-1.5">
          ${(keywords as string[]).slice(0, 12).map(kw => `<span className="px-2 py-1 text-[10px] rounded bg-white border border-[#E5DDD0] text-[#665045]">${kw}</span>`).join('')}
        </div>
        ${keywords.length > 12 ? `<p className="text-[10px] text-[#8B7567] mt-1">+${keywords.length - 12} more</p>` : ''}
      </div>
    `).join('');

    container.innerHTML = clustersHtml;
  }, [keywordClusters]);

  // Update relevant keywords result display
  useEffect(() => {
    const resultEl = document.getElementById('relevant-keywords-result');
    if (!resultEl) return;
    if (relevantKeywordsResult) {
      resultEl.innerHTML = `<strong className="text-[#35251D]">Keywords:</strong> ${relevantKeywordsResult}`;
    }
  }, [relevantKeywordsResult]);

  const handleRefreshAeoGeo = async () => {
    if (!backendEnabled) return;
    setSyncing(true);
    try {
      const res = await seoApi.refreshAeoGeo();
      setAeoGeo(res.data ?? null);
      showToast({ type: 'success', title: 'AEO / GEO Refreshed', description: res.message });
      await loadAll();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Refresh Failed',
        description: err instanceof Error ? err.message : 'Unable to refresh AEO/GEO analysis.',
      });
    } finally {
      setSyncing(false);
    }
  };

  const handleSaveSettings = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!backendEnabled) return;
    setSaving(true);
    setError(null);
    try {
      const payload: Partial<SeoSettings> = {
        ...settings,
        serviceAreas: serviceAreasText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      const res = await seoApi.updateAdminSettings(payload);
      if (res.data) {
        setSettings({
          ...res.data,
          pageOverrides: mergePageOverrides(res.data.pageOverrides),
        });
      }
      await refreshSettings();
      await loadAll();
      showToast({
        type: 'success',
        title: 'Settings Saved',
        description: 'Global defaults, provider properties, automation rules, and page overrides updated.',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save SEO settings.');
    } finally {
      setSaving(false);
    }
  };

  const activeOverride =
    settings.pageOverrides.find((o) => o.path === selectedOverridePath) ??
    settings.pageOverrides[0];

  const updateActiveOverride = (patch: Partial<PageSeoOverride>) => {
    if (!activeOverride) return;
    setSettings((prev) => ({
      ...prev,
      pageOverrides: prev.pageOverrides.map((ov) =>
        ov.path === activeOverride.path ? { ...ov, ...patch } : ov
      ),
    }));
  };

  const handleCreateRedirect = async (e: FormEvent) => {
    e.preventDefault();
    if (!backendEnabled) return;
    try {
      await seoApi.createAdminRedirect({
        entityType: newRedirect.entityType,
        oldSlug: newRedirect.oldSlug.trim().toLowerCase(),
        newSlug: newRedirect.newSlug.trim().toLowerCase(),
        targetPath: newRedirect.targetPath.trim(),
        statusCode: 301,
      });
      setNewRedirect({ entityType: 'PUJA', oldSlug: '', newSlug: '', targetPath: '/pujas/' });
      const res = await seoApi.listAdminRedirects();
      setRedirects(res.data ?? []);
      showToast({ type: 'success', title: 'Redirect Saved', description: 'Permanent 301 redirect rule added.' });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Failed to Add Redirect',
        description: err instanceof Error ? err.message : 'Check slug and target path formatting.',
      });
    }
  };

  const handleDeleteRedirect = async (id: string) => {
    try {
      await seoApi.deleteAdminRedirect(id);
      setRedirects((prev) => prev.filter((r) => r.id !== id));
      showToast({ type: 'info', title: 'Redirect Removed' });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Delete Failed',
        description: err instanceof Error ? err.message : 'Could not delete redirect.',
      });
    }
  };

  const titleState = evaluateMetaLength(activeOverride?.metaTitle ?? '', 30, 65);
  const descState = evaluateMetaLength(activeOverride?.metaDescription ?? '', 70, 160);
  const latestAudit = audits[0] ?? null;
  const filteredAuditIssues = (latestAudit?.issues ?? []).filter((issue) =>
    auditSeverityFilter === 'ALL' ? true : issue.severity === auditSeverityFilter
  );

  return (
    <>
      <Seo
        title="Website SEO & Indexing Management | Admin | Ujjain Puja"
        description="Dynamic website indexing, reindexing, sitemap automation, persistent SEO audits, AEO/GEO readiness, and search engine provider management."
        canonicalPath="/admin/website-seo"
        noIndex
      />

      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
              Website SEO &amp; Indexing Management
            </h1>
            <p className="text-sm text-[#665045] mt-1">
              Centralized URL registry, genuine search-engine submission status, persistent audits, AEO/GEO readiness, and automated background workflows.
            </p>
          </div>
          {backendEnabled && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void handleSyncAllUrls()}
                disabled={syncing || loading}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#701F27] hover:bg-[#54151B] disabled:opacity-50 text-xs font-semibold text-white cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
                Sync All URLs
              </button>
              <button
                type="button"
                onClick={() => void handleRunFullAudit()}
                disabled={syncing || loading}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#E5DDD0] bg-white hover:bg-[#FAF7F2] disabled:opacity-50 text-xs font-semibold text-[#35251D] cursor-pointer"
              >
                <SearchCheck className="w-3.5 h-3.5 text-[#E87516]" />
                Run Full Audit
              </button>
            </div>
          )}
        </div>

        {!backendEnabled && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            Backend database connection is not active in this preview. Static fallback discovery files (
            <code>/robots.txt</code>, <code>/sitemap.xml</code>, <code>/llms.txt</code>) are active. Connect the Node.js + MongoDB backend for live URL registry sync, persistent audits, background jobs, and provider API calls.
          </div>
        )}

        {error && (
          <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#E5DDD0] pb-3">
          {(
            [
              { id: 'overview', label: 'Overview', icon: SearchCheck },
              { id: 'urls', label: 'URL Registry', icon: ListChecks },
              { id: 'audits', label: 'SEO Audits', icon: AlertCircle },
              { id: 'aeo-geo', label: 'AEO & GEO', icon: Sparkles },
              { id: 'queue', label: 'Jobs & History', icon: Activity },
              { id: 'providers', label: 'Providers & Settings', icon: Globe },
              { id: 'pages', label: 'Page Overrides', icon: FileSearch },
              { id: 'redirects', label: 'Slug Redirects', icon: ArrowRightLeft },
              { id: 'keywords', label: 'Keyword Map', icon: CheckCircle2 },
              { id: 'keyword-strategy', label: 'Keyword Strategy', icon: Hash },
              { id: 'ai-generate', label: 'AI Generate SEO', icon: Bot },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                tab === id
                  ? 'bg-[#701F27] text-white'
                  : 'bg-white border border-[#E5DDD0] text-[#35251D] hover:border-[#E87516]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="py-16 flex items-center justify-center gap-2 text-sm text-[#665045]">
            <Loader2 className="w-5 h-5 animate-spin text-[#E87516]" />
            Loading Website SEO &amp; Indexing dashboard...
          </div>
        ) : (
          <>
            {/* Overview */}
            {tab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                  {[
                    { label: 'Total Tracked URLs', value: dashboard?.counts.totalUrls ?? DEFAULT_STATIC_PAGE_OVERRIDES.length },
                    { label: 'Indexable (Published)', value: dashboard?.counts.indexableUrls ?? '—' },
                    { label: 'Submitted (Not Verified)', value: dashboard?.counts.submittedUrls ?? '—' },
                    { label: 'Verified Indexed (GSC)', value: dashboard?.counts.verifiedIndexedUrls ?? '—' },
                    { label: 'Pending / Failed', value: dashboard ? `${dashboard.counts.pendingUrls} / ${dashboard.counts.failedUrls}` : '—' },
                  ].map((card) => (
                    <div key={card.label} className="bg-white border border-[#E5DDD0] rounded-xl p-4">
                      <p className="text-[11px] text-[#665045]">{card.label}</p>
                      <p className="font-display text-2xl font-bold text-[#35251D] tabular-nums mt-1">
                        {card.value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  {[
                    { label: 'Missing SEO', value: dashboard?.counts.missingSeoUrls ?? '—' },
                    { label: 'Excluded / Noindex', value: dashboard?.counts.excludedUrls ?? '—' },
                    { label: 'Missing Alt / Schema', value: dashboard ? `${dashboard.counts.missingAltTextUrls} / ${dashboard.counts.missingSchemaUrls}` : '—' },
                    { label: 'Avg AEO / GEO Score', value: dashboard ? `${dashboard.scores.averageAeoScore} / ${dashboard.scores.averageGeoScore}` : '—' },
                  ].map((card) => (
                    <div key={card.label} className="bg-[#FAF7F2] border border-[#E5DDD0] rounded-xl p-4">
                      <p className="text-[11px] text-[#665045]">{card.label}</p>
                      <p className="font-display text-xl font-bold text-[#701F27] tabular-nums mt-1">
                        {card.value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-950">
                  <strong>Indexing Integrity Guarantee:</strong>{' '}
                  {dashboard?.honestyNotice ||
                    'Submitted URLs are never counted as indexed. Verified Indexed reflects only URLs confirmed by Google Search Console URL Inspection API.'}
                </div>

                <div className="grid lg:grid-cols-2 gap-4">
                  <div className="bg-white border border-[#E5DDD0] rounded-2xl p-5 space-y-3">
                    <h2 className="font-display text-base font-semibold text-[#35251D]">Automation Timestamps</h2>
                    <dl className="grid grid-cols-2 gap-3 text-xs">
                      <div><dt className="text-[#665045]">Last Full Sync</dt><dd className="font-medium text-[#35251D]">{formatTimestamp(dashboard?.timestamps.lastFullSyncAt)}</dd></div>
                      <div><dt className="text-[#665045]">Last Sitemap Generated</dt><dd className="font-medium text-[#35251D]">{formatTimestamp(dashboard?.timestamps.lastSitemapGeneratedAt)}</dd></div>
                      <div><dt className="text-[#665045]">Last Provider Submit</dt><dd className="font-medium text-[#35251D]">{formatTimestamp(dashboard?.timestamps.lastIndexingSubmittedAt)}</dd></div>
                      <div><dt className="text-[#665045]">Last Full Audit</dt><dd className="font-medium text-[#35251D]">{formatTimestamp(dashboard?.timestamps.lastFullAuditAt)}</dd></div>
                      <div><dt className="text-[#665045]">Last Build Sync</dt><dd className="font-medium text-[#35251D]">{formatTimestamp(dashboard?.timestamps.lastBuildSyncAt)}</dd></div>
                      <div><dt className="text-[#665045]">Background Queue</dt><dd className="font-medium text-[#35251D]">{dashboard ? `${dashboard.jobs.pending} pending · ${dashboard.jobs.failed} failed` : '—'}</dd></div>
                    </dl>
                  </div>

                  <div className="bg-white border border-[#E5DDD0] rounded-2xl p-5 space-y-3">
                    <h2 className="font-display text-base font-semibold text-[#35251D]">Discovery Endpoints</h2>
                    <div className="grid grid-cols-2 gap-2.5 text-xs">
                      {[
                        { label: 'robots.txt', href: '/robots.txt' },
                        { label: 'sitemap.xml', href: '/sitemap.xml' },
                        { label: 'image-sitemap.xml', href: '/image-sitemap.xml' },
                        { label: 'llms.txt', href: '/llms.txt' },
                        { label: 'rss.xml', href: '/rss.xml' },
                      ].map((f) => (
                        <a
                          key={f.label}
                          href={f.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-xl border border-[#E5DDD0] p-3 hover:border-[#E87516] bg-[#FAF7F2] font-mono font-semibold text-[#701F27] inline-flex items-center justify-between"
                        >
                          {f.label}
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* URL Registry */}
            {tab === 'urls' && (
              <WebsiteUrlsTab backendEnabled={backendEnabled} onMutated={() => void loadAll()} />
            )}

            {/* Persistent SEO Audits */}
            {tab === 'audits' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    {(['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as const).map((sev) => (
                      <button
                        key={sev}
                        type="button"
                        onClick={() => setAuditSeverityFilter(sev)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                          auditSeverityFilter === sev
                            ? 'bg-[#701F27] text-white'
                            : 'bg-white border border-[#E5DDD0] text-[#35251D]'
                        }`}
                      >
                        {sev}
                      </button>
                    ))}
                  </div>
                  {latestAudit && (
                    <span className="text-xs text-[#665045]">
                      Latest audit checked {latestAudit.summary.urlsChecked} URL(s) on {formatTimestamp(latestAudit.completedAt)}
                    </span>
                  )}
                </div>

                <div className="bg-white border border-[#E5DDD0] rounded-2xl overflow-hidden">
                  {!latestAudit ? (
                    <p className="p-6 text-sm text-[#665045]">
                      No persistent audit stored yet. Click <strong>Run Full Audit</strong> to inspect all tracked URLs.
                    </p>
                  ) : filteredAuditIssues.length === 0 ? (
                    <p className="p-6 text-sm text-emerald-800">
                      No issues found for severity filter <strong>{auditSeverityFilter}</strong>.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#EFE6D8]">
                      {filteredAuditIssues.map((issue, idx) => (
                        <div key={`${issue.code}-${idx}`} className="p-4 flex flex-wrap items-start justify-between gap-3 text-xs">
                          <div className="space-y-1 max-w-2xl">
                            <p className="font-semibold text-[#35251D]">{issue.message}</p>
                            <p className="font-mono text-[11px] text-[#701F27]">{issue.path}</p>
                            {issue.suggestedFix && (
                              <p className="text-[#665045]">Suggested fix: {issue.suggestedFix}</p>
                            )}
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                              issue.severity === 'CRITICAL'
                                ? 'bg-rose-100 text-rose-800'
                                : issue.severity === 'HIGH'
                                  ? 'bg-orange-100 text-orange-800'
                                  : issue.severity === 'MEDIUM'
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-stone-100 text-stone-700'
                            }`}
                          >
                            {issue.severity}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* AEO & GEO */}
            {tab === 'aeo-geo' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-[#35251D]">
                      Factual AEO &amp; GEO Readiness
                    </h2>
                    <p className="text-xs text-[#665045]">
                      Grounded strictly in published website copy and configured service areas (Ujjain, Indore, Nalkheda, Omkareshwar). Zero fabricated FAQs or credentials.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={!backendEnabled || syncing}
                    onClick={() => void handleRefreshAeoGeo()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Refresh AEO / GEO
                  </button>
                </div>

                <div className="bg-white border border-[#E5DDD0] rounded-2xl overflow-hidden">
                  {!aeoGeo || aeoGeo.pages.length === 0 ? (
                    <p className="p-6 text-sm text-[#665045]">Run Sync All URLs to calculate factual AEO/GEO readiness scores.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs min-w-[780px]">
                        <thead className="bg-[#FAF7F2] text-[#665045] uppercase tracking-wider text-[10px]">
                          <tr>
                            <th className="px-4 py-3">Page</th>
                            <th className="px-4 py-3">AEO Score</th>
                            <th className="px-4 py-3">GEO Score</th>
                            <th className="px-4 py-3">Detected Areas</th>
                            <th className="px-4 py-3">Top Recommendations</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EFE6D8]">
                          {aeoGeo.pages.map((p) => (
                            <tr key={p.path} className="align-top">
                              <td className="px-4 py-3">
                                <p className="font-semibold text-[#35251D]">{p.title}</p>
                                <p className="font-mono text-[11px] text-[#701F27]">{p.path}</p>
                              </td>
                              <td className="px-4 py-3 tabular-nums font-semibold text-[#35251D]">{p.aeoScore}/100</td>
                              <td className="px-4 py-3 tabular-nums font-semibold text-[#35251D]">{p.geoScore}/100</td>
                              <td className="px-4 py-3 text-[#665045]">{p.geoServiceAreas.join(', ') || '—'}</td>
                              <td className="px-4 py-3 text-[#665045] max-w-sm">
                                {[...p.aeoRecommendations, ...p.geoRecommendations].slice(0, 2).join(' · ') || 'No issues detected'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Jobs & History */}
            {tab === 'queue' && (
              <AutomationQueueTab backendEnabled={backendEnabled} onMutated={() => void loadAll()} />
            )}

            {/* Providers & Settings */}
            {tab === 'providers' && (
              <ProvidersSettingsTab
                backendEnabled={backendEnabled}
                settings={settings}
                setSettings={setSettings}
                serviceAreasText={serviceAreasText}
                setServiceAreasText={setServiceAreasText}
                providers={dashboard?.providers ?? []}
                saving={saving}
                onSave={handleSaveSettings}
                onMutated={() => void loadAll()}
              />
            )}

            {/* Page Overrides */}
            {tab === 'pages' && activeOverride && (
              <div className="grid lg:grid-cols-12 gap-5 items-start">
                <div className="lg:col-span-4 bg-white border border-[#E5DDD0] rounded-2xl p-3 space-y-1">
                  {settings.pageOverrides.map((ov) => (
                    <button
                      key={ov.path}
                      type="button"
                      onClick={() => setSelectedOverridePath(ov.path)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                        ov.path === activeOverride.path
                          ? 'bg-[#701F27] text-white font-semibold'
                          : 'text-[#35251D] hover:bg-[#FAF7F2]'
                      }`}
                    >
                      <p>{ov.label || ov.path}</p>
                      <p className={`font-mono text-[10px] ${ov.path === activeOverride.path ? 'text-white/80' : 'text-[#665045]'}`}>
                        {ov.path}
                      </p>
                    </button>
                  ))}
                </div>

                <form onSubmit={handleSaveSettings} className="lg:col-span-8 bg-white border border-[#E5DDD0] rounded-2xl p-6 space-y-4">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-[#35251D]">{activeOverride.label || activeOverride.path}</h2>
                    <p className="text-xs font-mono text-[#665045]">{activeOverride.path}</p>
                  </div>
                  <div>
                    <label htmlFor="ov-title" className="block text-xs font-medium text-[#35251D] mb-1">
                      Meta Title ({activeOverride.metaTitle.length}/65 · {titleState})
                    </label>
                    <input
                      id="ov-title"
                      value={activeOverride.metaTitle}
                      onChange={(e) => updateActiveOverride({ metaTitle: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="ov-desc" className="block text-xs font-medium text-[#35251D] mb-1">
                      Meta Description ({activeOverride.metaDescription.length}/160 · {descState})
                    </label>
                    <textarea
                      id="ov-desc"
                      rows={3}
                      value={activeOverride.metaDescription}
                      onChange={(e) => updateActiveOverride({ metaDescription: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                    />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="ov-focus" className="block text-xs font-medium text-[#35251D] mb-1">Primary Focus Keyword</label>
                      <input
                        id="ov-focus"
                        value={activeOverride.focusKeyword}
                        onChange={(e) => updateActiveOverride({ focusKeyword: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="ov-schema" className="block text-xs font-medium text-[#35251D] mb-1">Schema Type</label>
                      <select
                        id="ov-schema"
                        value={activeOverride.schemaType}
                        onChange={(e) => updateActiveOverride({ schemaType: e.target.value as SeoSchemaType })}
                        className="w-full px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                      >
                        {SCHEMA_TYPE_OPTIONS.map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-6 text-xs">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={activeOverride.noIndex}
                        onChange={(e) => updateActiveOverride({ noIndex: e.target.checked })}
                        className="accent-[#701F27]"
                      />
                      noindex
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={activeOverride.noFollow}
                        onChange={(e) => updateActiveOverride({ noFollow: e.target.checked })}
                        className="accent-[#701F27]"
                      />
                      nofollow
                    </label>
                  </div>
                  <button
                    type="submit"
                    disabled={saving || !backendEnabled}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#701F27] hover:bg-[#54151B] disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
                  >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    Save Page Overrides
                  </button>
                </form>
              </div>
            )}

            {/* Redirects */}
            {tab === 'redirects' && (
              <div className="space-y-5">
                <form onSubmit={handleCreateRedirect} className="bg-white border border-[#E5DDD0] rounded-2xl p-5 grid sm:grid-cols-12 gap-3 items-end">
                  <div className="sm:col-span-2">
                    <label htmlFor="rd-type" className="block text-[11px] font-medium text-[#35251D] mb-1">Type</label>
                    <select
                      id="rd-type"
                      value={newRedirect.entityType}
                      onChange={(e) => setNewRedirect({ ...newRedirect, entityType: e.target.value as 'PUJA' | 'BLOG' | 'PAGE' })}
                      className="w-full px-3 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-xs"
                    >
                      <option value="PUJA">PUJA</option>
                      <option value="BLOG">BLOG</option>
                      <option value="PAGE">PAGE</option>
                    </select>
                  </div>
                  <div className="sm:col-span-3">
                    <label htmlFor="rd-old" className="block text-[11px] font-medium text-[#35251D] mb-1">Old Slug</label>
                    <input
                      id="rd-old"
                      required
                      value={newRedirect.oldSlug}
                      onChange={(e) => setNewRedirect({ ...newRedirect, oldSlug: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-xs font-mono"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label htmlFor="rd-new" className="block text-[11px] font-medium text-[#35251D] mb-1">New Slug</label>
                    <input
                      id="rd-new"
                      required
                      value={newRedirect.newSlug}
                      onChange={(e) => setNewRedirect({ ...newRedirect, newSlug: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-xs font-mono"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label htmlFor="rd-target" className="block text-[11px] font-medium text-[#35251D] mb-1">Target Path</label>
                    <input
                      id="rd-target"
                      required
                      value={newRedirect.targetPath}
                      onChange={(e) => setNewRedirect({ ...newRedirect, targetPath: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-xs font-mono"
                    />
                  </div>
                  <div className="sm:col-span-1">
                    <button
                      type="submit"
                      disabled={!backendEnabled}
                      className="w-full px-3 py-2 rounded-lg bg-[#E87516] hover:bg-[#C8600D] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                </form>

                <div className="bg-white border border-[#E5DDD0] rounded-2xl overflow-hidden">
                  {redirects.length === 0 ? (
                    <p className="p-6 text-sm text-[#665045]">
                      No slug redirect rules recorded yet. Redirects are created automatically when a Puja or Blog slug changes.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#EFE6D8]">
                      {redirects.map((r) => (
                        <div key={r.id} className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                          <div>
                            <span className="font-semibold text-[#701F27] mr-2">{r.entityType}</span>
                            <span className="font-mono text-[#35251D]">{r.oldSlug}</span>
                            <span className="mx-2 text-[#665045]">→</span>
                            <span className="font-mono text-[#35251D]">{r.targetPath}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => void handleDeleteRedirect(r.id)}
                            className="inline-flex items-center gap-1 text-rose-700 hover:underline cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Keyword Map */}
            {tab === 'keywords' && (
              <div className="bg-white border border-[#E5DDD0] rounded-2xl overflow-hidden">
                <div className="p-5 border-b border-[#EFE6D8]">
                  <h2 className="font-display text-lg font-semibold text-[#35251D]">Keyword-to-Page Strategy</h2>
                  <p className="text-xs text-[#665045] mt-1">
                    Each public route targets a distinct search intent with zero keyword cannibalization.
                  </p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[720px]">
                    <thead className="bg-[#FAF7F2] text-[#665045] uppercase tracking-wider text-[10px]">
                      <tr>
                        <th className="px-4 py-3">Page</th>
                        <th className="px-4 py-3">Route</th>
                        <th className="px-4 py-3">Intent</th>
                        <th className="px-4 py-3">Primary Keyword</th>
                        <th className="px-4 py-3">Supporting Keywords</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFE6D8]">
                      {SEO_KEYWORD_MAP.map((row) => (
                        <tr key={row.path}>
                          <td className="px-4 py-3 font-semibold text-[#35251D]">{row.pageName}</td>
                          <td className="px-4 py-3 font-mono text-[#701F27]">{row.path}</td>
                          <td className="px-4 py-3 text-[#665045]">{row.intent}</td>
                          <td className="px-4 py-3 text-[#35251D]">{row.primaryKeyword}</td>
                          <td className="px-4 py-3 text-[#665045]">{row.secondaryKeywords.join(', ')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Keyword Strategy */}
            {tab === 'keyword-strategy' && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#35251D]">Keyword Strategy &amp; Analysis</h2>
                  <p className="text-xs text-[#665045] mt-1">
                    Analyze keyword density, get AI-powered suggestions, validate strategy, and explore spiritual keyword clusters for Ujjain Puja content optimization.
                  </p>
                </div>

                <div className="grid lg:grid-cols-2 gap-6">
                  {/* Keyword Density Analysis */}
                  <div className="bg-white border border-[#E5DDD0] rounded-2xl p-6 space-y-4">
                    <h3 className="font-display text-base font-semibold text-[#35251D] flex items-center gap-2">
                      <Hash className="w-4 h-4 text-[#E87516]" />
                      Keyword Density Analysis
                    </h3>
                    <p className="text-xs text-[#665045]">Analyze keyword usage in existing content to prevent stuffing and optimize density.</p>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-medium text-[#35251D] mb-1">Content to Analyze</label>
                        <textarea
                          id="kw-content"
                          rows={4}
                          placeholder="Paste content here to analyze keyword density..."
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#35251D] mb-1">Target Keywords (comma-separated)</label>
                        <input
                          id="kw-keywords"
                          type="text"
                          placeholder="mahakaleshwar, rudrabhishek, dosh nivaran, ujjain temple"
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleAnalyzeKeywordDensity}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E87516] text-white text-sm font-semibold hover:bg-[#C8600D] transition-colors cursor-pointer"
                      >
                        Analyze Density
                      </button>
                    </div>
                  </div>

                  {/* Keyword Suggestions */}
                  <div className="bg-white border border-[#E5DDD0] rounded-2xl p-6 space-y-4">
                    <h3 className="font-display text-base font-semibold text-[#35251D] flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#E87516]" />
                      AI Keyword Suggestions
                    </h3>
                    <p className="text-xs text-[#665045]">Get AI-powered focus keyword and secondary keyword recommendations.</p>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-medium text-[#35251D] mb-1">Content Context</label>
                        <textarea
                          id="kw-suggestions-content"
                          rows={3}
                          placeholder="Describe your content or paste existing text..."
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                        />
                      </div>
                      <div className="grid sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-[#35251D] mb-1">Content Type</label>
                          <select id="kw-suggestions-type" className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm">
                            <option value="puja">Puja Service</option>
                            <option value="blog">Blog Post</option>
                            <option value="category">Category</option>
                            <option value="testimonial">Testimonial</option>
                            <option value="gallery">Gallery</option>
                            <option value="kundli">Kundli</option>
                            <option value="taxi">Taxi/Cab</option>
                            <option value="page">General Page</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[#35251D] mb-1">Existing Keywords (comma-separated)</label>
                          <input
                            id="kw-existing-keywords"
                            type="text"
                            placeholder="ujjain, mahakaleshwar, bhasma aarti"
                            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleGetKeywordSuggestions}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E87516] text-white text-sm font-semibold hover:bg-[#C8600D] transition-colors cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        Get Suggestions
                      </button>
                    </div>
                  </div>

                  {/* Strategy Validation */}
                  <div className="bg-white border border-[#E5DDD0] rounded-2xl p-6 space-y-4 lg:col-span-2">
                    <h3 className="font-display text-base font-semibold text-[#35251D] flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#E87516]" />
                      Keyword Strategy Validation
                    </h3>
                    <p className="text-xs text-[#665045]">Validate your keyword strategy against best practices and content analysis.</p>
                    <div className="grid sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-[#35251D] mb-1">Focus Keyword</label>
                        <input
                          id="kw-focus"
                          type="text"
                          placeholder="mahakaleshwar rudrabhishek"
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#35251D] mb-1">Secondary Keywords (comma-separated)</label>
                        <input
                          id="kw-secondary"
                          type="text"
                          placeholder="bhasma aarti, ujjain temple, shipra river"
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#35251D] mb-1">Content Type</label>
                        <select id="kw-validation-type" className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm">
                          <option value="puja">Puja Service</option>
                          <option value="blog">Blog Post</option>
                          <option value="category">Category</option>
                          <option value="testimonial">Testimonial</option>
                          <option value="gallery">Gallery</option>
                          <option value="kundli">Kundli</option>
                          <option value="taxi">Taxi/Cab</option>
                          <option value="page">General Page</option>
                        </select>
                      </div>
                      <div className="sm:col-span-3">
                        <label className="block text-xs font-medium text-[#35251D] mb-1">Main Content</label>
                        <textarea
                          id="kw-validation-content"
                          rows={4}
                          placeholder="Paste your full page content for density analysis..."
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleValidateKeywordStrategy}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#701F27] text-white text-sm font-semibold hover:bg-[#54151B] transition-colors cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Validate Strategy
                    </button>
                  </div>
                </div>

                {/* Keyword Clusters Reference */}
                <div className="bg-white border border-[#E5DDD0] rounded-2xl p-6">
                  <h3 className="font-display text-base font-semibold text-[#35251D] flex items-center gap-2 mb-4">
                    <Globe className="w-4 h-4 text-[#E87516]" />
                    Spiritual Keyword Clusters Reference
                  </h3>
                  <p className="text-xs text-[#665045] mb-4">Pre-defined keyword clusters for Ujjain spiritual content optimization.</p>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4" id="keyword-clusters-container">
                    {/* Clusters will be loaded dynamically */}
                    <div className="p-3 rounded-lg bg-[#FAF7F2] border border-[#E5DDD0] text-center text-xs text-[#665045]">
                      Loading clusters...
                    </div>
                  </div>
                </div>

                {/* Relevant Keywords by Content Type */}
                <div className="bg-white border border-[#E5DDD0] rounded-2xl p-6">
                  <h3 className="font-display text-base font-semibold text-[#35251D] flex items-center gap-2 mb-4">
                    <FileSearch className="w-4 h-4 text-[#E87516]" />
                    Get Relevant Keywords for Content Type
                  </h3>
                  <div className="flex flex-wrap items-end gap-4">
                    <div className="flex-1 min-w-[200px]">
                      <label className="block text-xs font-medium text-[#35251D] mb-1">Content Type</label>
                      <select id="relevant-content-type" className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm">
                        <option value="puja">Puja Service</option>
                        <option value="blog">Blog Post</option>
                        <option value="category">Category</option>
                        <option value="testimonial">Testimonial</option>
                        <option value="gallery">Gallery</option>
                        <option value="kundli">Kundli</option>
                        <option value="taxi">Taxi/Cab</option>
                        <option value="page">General Page</option>
                      </select>
                    </div>
                    <div className="flex-1 min-w-[200px]">
                      <label className="block text-xs font-medium text-[#35251D] mb-1">Custom Keywords (optional, comma-separated)</label>
                      <input
                        type="text"
                        id="relevant-custom-keywords"
                        placeholder="custom, terms, here"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleGetRelevantKeywords}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#E87516] text-white text-sm font-semibold hover:bg-[#C8600D] transition-colors cursor-pointer shrink-0"
                    >
                      <FileSearch className="w-3.5 h-3.5" />
                      Get Keywords
                    </button>
                  </div>
                  <div id="relevant-keywords-result" className="mt-4 min-h-[60px] p-3 rounded-lg bg-[#FAF7F2] border border-[#E5DDD0] text-xs text-[#665045]">
                    Results will appear here...
                  </div>
                </div>
              </div>
            )}

            {/* AI Generate SEO */}
            {tab === 'ai-generate' && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#35251D]">AI-Powered SEO Generation</h2>
                  <p className="text-xs text-[#665045] mt-1">
                    Generate optimized SEO metadata using AI for Puja services, Blog posts, Categories, Static pages, and Homepage.
                    Requires GEMINI_API_KEY or OPENAI_API_KEY configured on backend.
                  </p>
                </div>

                {/* AI Type Tabs */}
                <div className="flex flex-wrap gap-2 border-b border-[#E5DDD0] pb-3">
                  {[
                    { id: 'puja' as const, label: 'Puja Service', icon: Sparkles },
                    { id: 'blog' as const, label: 'Blog Post', icon: FileSearch },
                    { id: 'category' as const, label: 'Category', icon: Globe },
                    { id: 'static' as const, label: 'Static Page', icon: SearchCheck },
                    { id: 'homepage' as const, label: 'Homepage', icon: Activity },
                  ].map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setAiTab(id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        aiTab === id
                          ? 'bg-[#E87516] text-white'
                          : 'bg-white border border-[#E5DDD0] text-[#35251D] hover:border-[#E87516]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                      {label}
                    </button>
                  ))}
                </div>

                {/* Puja AI Form */}
                {aiTab === 'puja' && (
                  <div className="bg-white border border-[#E5DDD0] rounded-2xl p-6 space-y-4 max-w-2xl">
                    <h3 className="font-display text-base font-semibold text-[#35251D]">Generate SEO for Puja Service</h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2">
                        <label htmlFor="ai-puja-name" className="block text-xs font-medium text-[#35251D] mb-1">Puja Name *</label>
                        <input
                          id="ai-puja-name"
                          value={aiPujaForm.name}
                          onChange={(e) => setAiPujaForm({ ...aiPujaForm, name: e.target.value })}
                          placeholder="e.g., Mangal Dosh Nivaran Puja"
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor="ai-puja-slug" className="block text-xs font-medium text-[#35251D] mb-1">Slug *</label>
                        <input
                          id="ai-puja-slug"
                          value={aiPujaForm.slug}
                          onChange={(e) => setAiPujaForm({ ...aiPujaForm, slug: e.target.value })}
                          placeholder="mangal-dosh-puja"
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm font-mono"
                        />
                      </div>
                      <div>
                        <label htmlFor="ai-puja-category" className="block text-xs font-medium text-[#35251D] mb-1">Category</label>
                        <input
                          id="ai-puja-category"
                          value={aiPujaForm.category}
                          onChange={(e) => setAiPujaForm({ ...aiPujaForm, category: e.target.value })}
                          placeholder="Dosha Nivaran"
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor="ai-puja-location" className="block text-xs font-medium text-[#35251D] mb-1">Location</label>
                        <input
                          id="ai-puja-location"
                          value={aiPujaForm.location}
                          onChange={(e) => setAiPujaForm({ ...aiPujaForm, location: e.target.value })}
                          placeholder="Ujjain Temple Pavilion"
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label htmlFor="ai-puja-short" className="block text-xs font-medium text-[#35251D] mb-1">Short Description</label>
                        <textarea
                          id="ai-puja-short"
                          rows={2}
                          value={aiPujaForm.shortDescription}
                          onChange={(e) => setAiPujaForm({ ...aiPujaForm, shortDescription: e.target.value })}
                          placeholder="Brief description of the puja..."
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label htmlFor="ai-puja-significance" className="block text-xs font-medium text-[#35251D] mb-1">Significance</label>
                        <textarea
                          id="ai-puja-significance"
                          rows={3}
                          value={aiPujaForm.significance}
                          onChange={(e) => setAiPujaForm({ ...aiPujaForm, significance: e.target.value })}
                          placeholder="Spiritual significance and benefits..."
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleGenerateAiSeo}
                      disabled={aiLoading || !aiPujaForm.name.trim() || !aiPujaForm.slug.trim() || !backendEnabled}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#701F27] hover:bg-[#54151B] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold cursor-pointer"
                    >
                      {aiLoading ? (
                        <>
                          <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" fill="none"/><path className="opacity-75" d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round"/></svg>
                          Generating...
                        </>
                      ) : (
                        <>
                          <Bot className="w-4 h-4" />
                          Generate SEO with AI
                        </>
                      )}
                    </button>
                    {aiError && (
                      <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-800">
                        {aiError}
                      </div>
                    )}
                    {aiResult && aiTab === 'puja' && (
                      <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 space-y-3">
                        <h4 className="font-semibold text-emerald-900">Generated SEO Metadata</h4>
                        <div className="space-y-2 text-xs">
                          <div><strong>Meta Title:</strong> {aiResult.metaTitle}</div>
                          <div><strong>Meta Description:</strong> {aiResult.metaDescription}</div>
                          <div><strong>Focus Keyword:</strong> {aiResult.focusKeyword}</div>
                          <div><strong>Secondary Keywords:</strong> {aiResult.secondaryKeywords?.join(', ')}</div>
                          <div><strong>Canonical URL:</strong> {aiResult.canonicalUrl}</div>
                          <div><strong>OG Title:</strong> {aiResult.ogTitle}</div>
                          <div><strong>OG Description:</strong> {aiResult.ogDescription}</div>
                          <div><strong>Twitter Title:</strong> {aiResult.twitterTitle}</div>
                          <div><strong>Twitter Description:</strong> {aiResult.twitterDescription}</div>
                          {aiResult.faqSchema && aiResult.faqSchema.length > 0 && (
                            <div>
                              <strong>FAQ Schema:</strong>
                              <ul className="ml-4 mt-1 space-y-1">
                                {aiResult.faqSchema.map((faq: any, i: number) => (
                                  <li key={i} className="text-[11px]">Q: {faq.question} A: {faq.answer}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(aiResult)}
                          className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                        >
                          Copy JSON
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Blog AI Form */}
                {aiTab === 'blog' && (
                  <div className="bg-white border border-[#E5DDD0] rounded-2xl p-6 space-y-4 max-w-2xl">
                    <h3 className="font-display text-base font-semibold text-[#35251D]">Generate SEO for Blog Post</h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2">
                        <label htmlFor="ai-blog-title" className="block text-xs font-medium text-[#35251D] mb-1">Blog Title *</label>
                        <input
                          id="ai-blog-title"
                          value={aiBlogForm.title}
                          onChange={(e) => setAiBlogForm({ ...aiBlogForm, title: e.target.value })}
                          placeholder="e.g., Complete Guide to Mangal Dosh Puja in Ujjain"
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor="ai-blog-slug" className="block text-xs font-medium text-[#35251D] mb-1">Slug *</label>
                        <input
                          id="ai-blog-slug"
                          value={aiBlogForm.slug}
                          onChange={(e) => setAiBlogForm({ ...aiBlogForm, slug: e.target.value })}
                          placeholder="complete-guide-mangal-dosh-puja-ujjain"
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm font-mono"
                        />
                      </div>
                      <div>
                        <label htmlFor="ai-blog-category" className="block text-xs font-medium text-[#35251D] mb-1">Category</label>
                        <input
                          id="ai-blog-category"
                          value={aiBlogForm.category}
                          onChange={(e) => setAiBlogForm({ ...aiBlogForm, category: e.target.value })}
                          placeholder="Vedic Knowledge"
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor="ai-blog-author" className="block text-xs font-medium text-[#35251D] mb-1">Author</label>
                        <input
                          id="ai-blog-author"
                          value={aiBlogForm.author}
                          onChange={(e) => setAiBlogForm({ ...aiBlogForm, author: e.target.value })}
                          placeholder="Ujjain Puja Editorial"
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label htmlFor="ai-blog-tags" className="block text-xs font-medium text-[#35251D] mb-1">Tags (comma-separated)</label>
                        <input
                          id="ai-blog-tags"
                          value={aiBlogForm.tags}
                          onChange={(e) => setAiBlogForm({ ...aiBlogForm, tags: e.target.value })}
                          placeholder="Mangal Dosh, Ujjain Puja, Vedic Rituals"
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label htmlFor="ai-blog-excerpt" className="block text-xs font-medium text-[#35251D] mb-1">Excerpt</label>
                        <textarea
                          id="ai-blog-excerpt"
                          rows={2}
                          value={aiBlogForm.excerpt}
                          onChange={(e) => setAiBlogForm({ ...aiBlogForm, excerpt: e.target.value })}
                          placeholder="Brief summary for blog listing..."
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label htmlFor="ai-blog-content" className="block text-xs font-medium text-[#35251D] mb-1">Content (optional - for better FAQ generation)</label>
                        <textarea
                          id="ai-blog-content"
                          rows={5}
                          value={aiBlogForm.content}
                          onChange={(e) => setAiBlogForm({ ...aiBlogForm, content: e.target.value })}
                          placeholder="Full article content..."
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm font-mono"
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleGenerateAiSeo}
                      disabled={aiLoading || !aiBlogForm.title.trim() || !aiBlogForm.slug.trim() || !backendEnabled}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#701F27] hover:bg-[#54151B] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold cursor-pointer"
                    >
                      {aiLoading ? (
                        <>
                          <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" fill="none"/><path className="opacity-75" d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round"/></svg>
                          Generating...
                        </>
                      ) : (
                        <>
                          <Bot className="w-4 h-4" />
                          Generate SEO with AI
                        </>
                      )}
                    </button>
                    {aiError && (
                      <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-800">
                        {aiError}
                      </div>
                    )}
                    {aiResult && aiTab === 'blog' && (
                      <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 space-y-3">
                        <h4 className="font-semibold text-emerald-900">Generated SEO Metadata</h4>
                        <div className="space-y-2 text-xs">
                          <div><strong>Meta Title:</strong> {aiResult.metaTitle}</div>
                          <div><strong>Meta Description:</strong> {aiResult.metaDescription}</div>
                          <div><strong>Focus Keyword:</strong> {aiResult.focusKeyword}</div>
                          <div><strong>Secondary Keywords:</strong> {aiResult.secondaryKeywords?.join(', ')}</div>
                          <div><strong>Canonical URL:</strong> {aiResult.canonicalUrl}</div>
                          <div><strong>OG Title:</strong> {aiResult.ogTitle}</div>
                          <div><strong>OG Description:</strong> {aiResult.ogDescription}</div>
                          <div><strong>Twitter Title:</strong> {aiResult.twitterTitle}</div>
                          <div><strong>Twitter Description:</strong> {aiResult.twitterDescription}</div>
                          {aiResult.faqSchema && aiResult.faqSchema.length > 0 && (
                            <div>
                              <strong>FAQ Schema:</strong>
                              <ul className="ml-4 mt-1 space-y-1">
                                {aiResult.faqSchema.map((faq: any, i: number) => (
                                  <li key={i} className="text-[11px]">Q: {faq.question} A: {faq.answer}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(aiResult)}
                          className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                        >
                          Copy JSON
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Category AI Form */}
                {aiTab === 'category' && (
                  <div className="bg-white border border-[#E5DDD0] rounded-2xl p-6 space-y-4 max-w-2xl">
                    <h3 className="font-display text-base font-semibold text-[#35251D]">Generate SEO for Category</h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="ai-cat-name" className="block text-xs font-medium text-[#35251D] mb-1">Category Name *</label>
                        <input
                          id="ai-cat-name"
                          value={aiCategoryForm.name}
                          onChange={(e) => setAiCategoryForm({ ...aiCategoryForm, name: e.target.value })}
                          placeholder="e.g., Dosha Nivaran Pujas"
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor="ai-cat-slug" className="block text-xs font-medium text-[#35251D] mb-1">Slug *</label>
                        <input
                          id="ai-cat-slug"
                          value={aiCategoryForm.slug}
                          onChange={(e) => setAiCategoryForm({ ...aiCategoryForm, slug: e.target.value })}
                          placeholder="dosha-nivaran"
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm font-mono"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label htmlFor="ai-cat-desc" className="block text-xs font-medium text-[#35251D] mb-1">Description</label>
                        <textarea
                          id="ai-cat-desc"
                          rows={3}
                          value={aiCategoryForm.description}
                          onChange={(e) => setAiCategoryForm({ ...aiCategoryForm, description: e.target.value })}
                          placeholder="Description of pujas in this category..."
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleGenerateAiSeo}
                      disabled={aiLoading || !aiCategoryForm.name.trim() || !aiCategoryForm.slug.trim() || !backendEnabled}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#701F27] hover:bg-[#54151B] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold cursor-pointer"
                    >
                      {aiLoading ? (
                        <>
                          <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" fill="none"/><path className="opacity-75" d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round"/></svg>
                          Generating...
                        </>
                      ) : (
                        <>
                          <Bot className="w-4 h-4" />
                          Generate SEO with AI
                        </>
                      )}
                    </button>
                    {aiError && (
                      <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-800">
                        {aiError}
                      </div>
                    )}
                    {aiResult && aiTab === 'category' && (
                      <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 space-y-3">
                        <h4 className="font-semibold text-emerald-900">Generated SEO Metadata</h4>
                        <div className="space-y-2 text-xs">
                          <div><strong>Meta Title:</strong> {aiResult.metaTitle}</div>
                          <div><strong>Meta Description:</strong> {aiResult.metaDescription}</div>
                          <div><strong>Focus Keyword:</strong> {aiResult.focusKeyword}</div>
                          <div><strong>Secondary Keywords:</strong> {aiResult.secondaryKeywords?.join(', ')}</div>
                          <div><strong>Canonical URL:</strong> {aiResult.canonicalUrl}</div>
                          <div><strong>OG Title:</strong> {aiResult.ogTitle}</div>
                          <div><strong>OG Description:</strong> {aiResult.ogDescription}</div>
                          <div><strong>Twitter Title:</strong> {aiResult.twitterTitle}</div>
                          <div><strong>Twitter Description:</strong> {aiResult.twitterDescription}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(aiResult)}
                          className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                        >
                          Copy JSON
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Static Page AI Form */}
                {aiTab === 'static' && (
                  <div className="bg-white border border-[#E5DDD0] rounded-2xl p-6 space-y-4 max-w-2xl">
                    <h3 className="font-display text-base font-semibold text-[#35251D]">Generate SEO for Static Page</h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="ai-static-path" className="block text-xs font-medium text-[#35251D] mb-1">Page Path *</label>
                        <input
                          id="ai-static-path"
                          value={aiStaticForm.path}
                          onChange={(e) => setAiStaticForm({ ...aiStaticForm, path: e.target.value })}
                          placeholder="/about"
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm font-mono"
                        />
                      </div>
                      <div>
                        <label htmlFor="ai-static-label" className="block text-xs font-medium text-[#35251D] mb-1">Page Label *</label>
                        <input
                          id="ai-static-label"
                          value={aiStaticForm.label}
                          onChange={(e) => setAiStaticForm({ ...aiStaticForm, label: e.target.value })}
                          placeholder="About Us"
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label htmlFor="ai-static-content" className="block text-xs font-medium text-[#35251D] mb-1">Existing Content Context (optional)</label>
                        <textarea
                          id="ai-static-content"
                          rows={4}
                          value={aiStaticForm.existingContent}
                          onChange={(e) => setAiStaticForm({ ...aiStaticForm, existingContent: e.target.value })}
                          placeholder="Page content or purpose description..."
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleGenerateAiSeo}
                      disabled={aiLoading || !aiStaticForm.path.trim() || !aiStaticForm.label.trim() || !backendEnabled}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#701F27] hover:bg-[#54151B] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold cursor-pointer"
                    >
                      {aiLoading ? (
                        <>
                          <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" fill="none"/><path className="opacity-75" d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round"/></svg>
                          Generating...
                        </>
                      ) : (
                        <>
                          <Bot className="w-4 h-4" />
                          Generate SEO with AI
                        </>
                      )}
                    </button>
                    {aiError && (
                      <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-800">
                        {aiError}
                      </div>
                    )}
                    {aiResult && aiTab === 'static' && (
                      <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 space-y-3">
                        <h4 className="font-semibold text-emerald-900">Generated SEO Metadata</h4>
                        <div className="space-y-2 text-xs">
                          <div><strong>Meta Title:</strong> {aiResult.metaTitle}</div>
                          <div><strong>Meta Description:</strong> {aiResult.metaDescription}</div>
                          <div><strong>Focus Keyword:</strong> {aiResult.focusKeyword}</div>
                          <div><strong>Secondary Keywords:</strong> {aiResult.secondaryKeywords?.join(', ')}</div>
                          <div><strong>Canonical URL:</strong> {aiResult.canonicalUrl}</div>
                          <div><strong>OG Title:</strong> {aiResult.ogTitle}</div>
                          <div><strong>OG Description:</strong> {aiResult.ogDescription}</div>
                          <div><strong>Twitter Title:</strong> {aiResult.twitterTitle}</div>
                          <div><strong>Twitter Description:</strong> {aiResult.twitterDescription}</div>
                          <div><strong>Schema Type:</strong> {aiResult.schemaType}</div>
                          {aiResult.faqSchema && aiResult.faqSchema.length > 0 && (
                            <div>
                              <strong>FAQ Schema:</strong>
                              <ul className="ml-4 mt-1 space-y-1">
                                {aiResult.faqSchema.map((faq: any, i: number) => (
                                  <li key={i} className="text-[11px]">Q: {faq.question} A: {faq.answer}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(aiResult)}
                          className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                        >
                          Copy JSON
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Homepage AI Form */}
                {aiTab === 'homepage' && (
                  <div className="bg-white border border-[#E5DDD0] rounded-2xl p-6 space-y-4 max-w-2xl">
                    <h3 className="font-display text-base font-semibold text-[#35251D]">Generate SEO for Homepage</h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2">
                        <label htmlFor="ai-home-pujas" className="block text-xs font-medium text-[#35251D] mb-1">Featured Pujas (comma-separated names)</label>
                        <input
                          id="ai-home-pujas"
                          value={aiHomepageForm.featuredPujas}
                          onChange={(e) => setAiHomepageForm({ ...aiHomepageForm, featuredPujas: e.target.value })}
                          placeholder="Mangal Dosh, Rudrabhishek, Kaal Sarp, Navagraha"
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label htmlFor="ai-home-cats" className="block text-xs font-medium text-[#35251D] mb-1">Categories (comma-separated names)</label>
                        <input
                          id="ai-home-cats"
                          value={aiHomepageForm.categories}
                          onChange={(e) => setAiHomepageForm({ ...aiHomepageForm, categories: e.target.value })}
                          placeholder="Dosha Nivaran, Abhishek, Graha Shanti, Festival Pujas"
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label htmlFor="ai-home-services" className="block text-xs font-medium text-[#35251D] mb-1">Services (comma-separated)</label>
                        <input
                          id="ai-home-services"
                          value={aiHomepageForm.services}
                          onChange={(e) => setAiHomepageForm({ ...aiHomepageForm, services: e.target.value })}
                          placeholder="Puja booking, Kundli, Taxi, Cab, Donation"
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleGenerateAiSeo}
                      disabled={aiLoading || !backendEnabled}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#701F27] hover:bg-[#54151B] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold cursor-pointer"
                    >
                      {aiLoading ? (
                        <>
                          <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" fill="none"/><path className="opacity-75" d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round"/></svg>
                          Generating...
                        </>
                      ) : (
                        <>
                          <Bot className="w-4 h-4" />
                          Generate SEO with AI
                        </>
                      )}
                    </button>
                    {aiError && (
                      <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-800">
                        {aiError}
                      </div>
                    )}
                    {aiResult && aiTab === 'homepage' && (
                      <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 space-y-3">
                        <h4 className="font-semibold text-emerald-900">Generated SEO Metadata</h4>
                        <div className="space-y-2 text-xs">
                          <div><strong>Meta Title:</strong> {aiResult.metaTitle}</div>
                          <div><strong>Meta Description:</strong> {aiResult.metaDescription}</div>
                          <div><strong>Focus Keyword:</strong> {aiResult.focusKeyword}</div>
                          <div><strong>Secondary Keywords:</strong> {aiResult.secondaryKeywords?.join(', ')}</div>
                          <div><strong>Canonical URL:</strong> {aiResult.canonicalUrl}</div>
                          <div><strong>OG Title:</strong> {aiResult.ogTitle}</div>
                          <div><strong>OG Description:</strong> {aiResult.ogDescription}</div>
                          <div><strong>Twitter Title:</strong> {aiResult.twitterTitle}</div>
                          <div><strong>Twitter Description:</strong> {aiResult.twitterDescription}</div>
                          {aiResult.organizationSchema && (
                            <div><strong>Organization Schema:</strong> Included</div>
                          )}
                          {aiResult.websiteSchema && (
                            <div><strong>Website Schema:</strong> Included</div>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(aiResult)}
                          className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                        >
                          Copy JSON
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
