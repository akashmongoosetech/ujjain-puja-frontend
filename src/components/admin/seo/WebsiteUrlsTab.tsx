import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Loader2,
  RefreshCw,
  Search,
  Send,
  ShieldAlert,
  X,
} from 'lucide-react';
import { seoApi } from '../../../services/seoApi';
import { useAppContext } from '../../../context/AppContext';
import type {
  IndexingHistoryRecord,
  WebsiteUrlFilter,
  WebsiteUrlRecord,
} from '../../../types/seo';

interface WebsiteUrlsTabProps {
  backendEnabled: boolean;
  onMutated: () => void;
}

const FILTER_OPTIONS: Array<{ id: WebsiteUrlFilter; label: string }> = [
  { id: 'ALL', label: 'All URLs' },
  { id: 'INDEXED', label: 'Verified Indexed' },
  { id: 'NOT_VERIFIED', label: 'Not Verified' },
  { id: 'SUBMITTED', label: 'Submitted' },
  { id: 'PENDING', label: 'Pending' },
  { id: 'FAILED', label: 'Failed' },
  { id: 'NOINDEX', label: 'Noindex' },
  { id: 'MISSING_SEO', label: 'Missing SEO' },
  { id: 'SITEMAP_EXCLUDED', label: 'Sitemap Excluded' },
  { id: 'RECENTLY_UPDATED', label: 'Recently Updated' },
];

const EXTERNAL_BADGE_CLASSES: Record<string, string> = {
  INDEXED_VERIFIED: 'bg-emerald-100 text-emerald-800',
  SUBMITTED: 'bg-sky-100 text-sky-800',
  PENDING: 'bg-amber-100 text-amber-800',
  FAILED: 'bg-rose-100 text-rose-800',
  EXCLUDED: 'bg-stone-200 text-stone-700',
  NOT_VERIFIED: 'bg-stone-100 text-stone-700',
};

const SEO_BADGE_CLASSES: Record<string, string> = {
  OPTIMAL: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
  NEEDS_ATTENTION: 'bg-amber-50 text-amber-800 border border-amber-200',
  MISSING_SEO: 'bg-rose-50 text-rose-800 border border-rose-200',
  EXCLUDED: 'bg-stone-100 text-stone-600 border border-stone-200',
};

export function WebsiteUrlsTab({ backendEnabled, onMutated }: WebsiteUrlsTabProps) {
  const { showToast } = useAppContext();

  const [items, setItems] = useState<WebsiteUrlRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filter, setFilter] = useState<WebsiteUrlFilter>('ALL');
  const [pageType, setPageType] = useState('');
  const [sort, setSort] = useState('updatedAt');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [confirmBulk, setConfirmBulk] = useState<null | {
    provider: 'BING_WEBMASTER' | 'GOOGLE_SEARCH_CONSOLE';
    action: 'SUBMIT' | 'REINDEX' | 'INSPECT';
    label: string;
  }>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerUrl, setDrawerUrl] = useState<WebsiteUrlRecord | null>(null);
  const [drawerHistory, setDrawerHistory] = useState<IndexingHistoryRecord[]>([]);
  const [drawerDraft, setDrawerDraft] = useState({
    metaTitle: '',
    metaDescription: '',
    canonicalUrl: '',
    imageAlt: '',
    customSeoProtected: true,
  });

  const loadUrls = useCallback(async () => {
    if (!backendEnabled) return;
    setLoading(true);
    try {
      const res = await seoApi.listUrls({
        page,
        limit: 20,
        search: search.trim() || undefined,
        filter,
        pageType: pageType || undefined,
        sort,
      });
      setItems(res.data?.items ?? []);
      setTotal(res.data?.pagination?.total ?? 0);
      setTotalPages(res.data?.pagination?.totalPages ?? 1);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Unable to load URLs',
        description: err instanceof Error ? err.message : 'Check backend connection.',
      });
    } finally {
      setLoading(false);
    }
  }, [backendEnabled, page, search, filter, pageType, sort, showToast]);

  useEffect(() => {
    void loadUrls();
  }, [loadUrls]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === items.length && items.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(items.map((u) => u.id));
    }
  };

  const openDetails = async (id: string) => {
    setBusyId(id);
    try {
      const res = await seoApi.getUrlDetails(id);
      if (res.data?.url) {
        setDrawerUrl(res.data.url);
        setDrawerHistory(res.data.history ?? []);
        setDrawerDraft({
          metaTitle: res.data.url.metaTitle || '',
          metaDescription: res.data.url.metaDescription || '',
          canonicalUrl: res.data.url.canonicalUrl || '',
          imageAlt: res.data.url.imageAlt || '',
          customSeoProtected: res.data.url.customSeoProtected,
        });
        setDrawerOpen(true);
      }
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Failed to load URL details',
        description: err instanceof Error ? err.message : 'Try again.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveDrawer = async () => {
    if (!drawerUrl) return;
    setBusyId(drawerUrl.id);
    try {
      const res = await seoApi.updateUrlRecord(drawerUrl.id, drawerDraft);
      setDrawerUrl(res.data);
      showToast({ type: 'success', title: 'URL Metadata Updated', description: 'Manual override protected from auto-overwrite.' });
      await loadUrls();
      onMutated();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Update Failed',
        description: err instanceof Error ? err.message : 'Invalid field value.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleQuickPatch = async (id: string, patch: { includeInSitemap?: boolean; noIndex?: boolean }) => {
    setBusyId(id);
    try {
      await seoApi.updateUrlRecord(id, patch);
      showToast({ type: 'success', title: 'URL Setting Updated' });
      await loadUrls();
      onMutated();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Update Failed',
        description: err instanceof Error ? err.message : 'Could not update URL.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleSyncSingle = async (id: string) => {
    setBusyId(id);
    try {
      await seoApi.syncSingleUrl(id);
      showToast({ type: 'success', title: 'URL Synced' });
      await loadUrls();
      onMutated();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Sync Failed',
        description: err instanceof Error ? err.message : 'Could not sync URL.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleIndexAction = async (
    url: WebsiteUrlRecord,
    provider: 'BING_WEBMASTER' | 'GOOGLE_SEARCH_CONSOLE',
    action: 'SUBMIT' | 'REINDEX' | 'INSPECT'
  ) => {
    setBusyId(url.id);
    try {
      const res = await seoApi.submitUrlForIndexing({ urlId: url.id, provider, action });
      showToast({
        type: res.success ? 'success' : 'info',
        title: res.success ? 'Provider Action Completed' : 'Provider Status Notice',
        description: res.message || 'Check history log for full provider response.',
      });
      await loadUrls();
      onMutated();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Action Failed',
        description: err instanceof Error ? err.message : 'Request could not be processed.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleRunAuditSingle = async (path: string, id: string) => {
    setBusyId(id);
    try {
      await seoApi.runPersistentAudit({ scope: 'SINGLE', targetPaths: [path] });
      showToast({ type: 'success', title: 'URL Audit Complete', description: path });
      await loadUrls();
      onMutated();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Audit Failed',
        description: err instanceof Error ? err.message : 'Could not run audit.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const executeBulkAction = async () => {
    if (!confirmBulk || selectedIds.length === 0) return;
    setBusyId('bulk');
    try {
      const res = await seoApi.bulkIndexUrls({
        urlIds: selectedIds,
        provider: confirmBulk.provider,
        action: confirmBulk.action,
      });
      showToast({
        type: 'success',
        title: 'Bulk Job Queued',
        description: res.message || `Queued ${res.data.queuedCount} job(s).`,
      });
      setSelectedIds([]);
      setConfirmBulk(null);
      onMutated();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Bulk Queue Failed',
        description: err instanceof Error ? err.message : 'Could not queue bulk action.',
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Filter Controls */}
      <div className="bg-white border border-[#E5DDD0] rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap gap-2">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setFilter(opt.id);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                filter === opt.id
                  ? 'bg-[#701F27] text-white'
                  : 'bg-[#FAF7F2] text-[#35251D] border border-[#E5DDD0] hover:border-[#E87516]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="grid sm:grid-cols-12 gap-3 items-center">
          <div className="sm:col-span-6 relative">
            <Search className="w-4 h-4 text-[#665045] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search URL path or title..."
              aria-label="Search website URLs"
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-xs"
            />
          </div>
          <div className="sm:col-span-3">
            <select
              value={pageType}
              onChange={(e) => {
                setPageType(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by page type"
              className="w-full px-3 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-xs"
            >
              <option value="">All Page Types</option>
              <option value="STATIC">Static Pages</option>
              <option value="SERVICE">Services</option>
              <option value="PUJA">Pujas</option>
              <option value="CATEGORY">Categories</option>
              <option value="BLOG">Blogs</option>
              <option value="LEGAL">Legal</option>
            </select>
          </div>
          <div className="sm:col-span-3">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort website URLs"
              className="w-full px-3 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-xs"
            >
              <option value="updatedAt">Recently Updated</option>
              <option value="path">Path (A–Z)</option>
              <option value="aeoScore">AEO Score (High–Low)</option>
              <option value="geoScore">GEO Score (High–Low)</option>
              <option value="lastSubmittedAt">Last Submitted</option>
              <option value="lastAuditedAt">Last Audited</option>
            </select>
          </div>
        </div>
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="rounded-xl bg-[#701F27] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="font-semibold">{selectedIds.length} URL(s) selected</span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                setConfirmBulk({
                  provider: 'BING_WEBMASTER',
                  action: 'SUBMIT',
                  label: `Queue Bing URL submission for ${selectedIds.length} URL(s)?`,
                })
              }
              className="px-3 py-1.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white font-semibold cursor-pointer"
            >
              Queue Bing Submit
            </button>
            <button
              type="button"
              onClick={() =>
                setConfirmBulk({
                  provider: 'GOOGLE_SEARCH_CONSOLE',
                  action: 'INSPECT',
                  label: `Queue Google URL Inspection API checks for ${selectedIds.length} URL(s)?`,
                })
              }
              className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white font-semibold cursor-pointer"
            >
              Queue GSC Inspect
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="px-3 py-1.5 rounded-lg bg-transparent border border-white/30 hover:bg-white/10 text-white cursor-pointer"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Registry Table */}
      <div className="bg-white border border-[#E5DDD0] rounded-2xl overflow-hidden">
        {loading ? (
          <div className="py-12 flex items-center justify-center gap-2 text-xs text-[#665045]">
            <Loader2 className="w-4 h-4 animate-spin text-[#E87516]" /> Loading URL registry...
          </div>
        ) : items.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <p className="text-sm font-medium text-[#35251D]">No website URLs match this filter.</p>
            <p className="text-xs text-[#665045]">
              {backendEnabled
                ? 'Click "Sync All URLs" in the header to populate the registry from routes and MongoDB content.'
                : 'Connect the backend server and MongoDB to inspect live website URLs.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[920px]">
              <thead className="bg-[#FAF7F2] text-[#665045] uppercase tracking-wider text-[10px] border-b border-[#EFE6D8]">
                <tr>
                  <th className="px-3 py-3 w-8">
                    <input
                      type="checkbox"
                      aria-label="Select all visible URLs"
                      checked={items.length > 0 && selectedIds.length === items.length}
                      onChange={toggleSelectAll}
                      className="accent-[#701F27]"
                    />
                  </th>
                  <th className="px-3 py-3">Page / Path</th>
                  <th className="px-3 py-3">Type</th>
                  <th className="px-3 py-3">Internal SEO</th>
                  <th className="px-3 py-3">External Indexing</th>
                  <th className="px-3 py-3">AEO / GEO</th>
                  <th className="px-3 py-3">Flags</th>
                  <th className="px-3 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE6D8]">
                {items.map((u) => (
                  <tr key={u.id} className="hover:bg-[#FAF7F2]/60 align-top">
                    <td className="px-3 py-3">
                      <input
                        type="checkbox"
                        aria-label={`Select ${u.path}`}
                        checked={selectedIds.includes(u.id)}
                        onChange={() => toggleSelect(u.id)}
                        className="accent-[#701F27]"
                      />
                    </td>
                    <td className="px-3 py-3 max-w-[260px]">
                      <p className="font-semibold text-[#35251D] truncate">{u.title || u.path}</p>
                      <p className="font-mono text-[11px] text-[#701F27] truncate">{u.path}</p>
                      {u.seoIssues?.length > 0 && (
                        <p className="text-[10px] text-amber-800 mt-0.5 truncate">
                          {u.seoIssues.join(' · ')}
                        </p>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-[#665045]">
                        {u.pageType}
                      </span>
                      <p className="text-[10px] text-[#8C7A6B]">{u.contentStatus}</p>
                    </td>
                    <td className="px-3 py-3">
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold ${SEO_BADGE_CLASSES[u.seoStatus] || ''}`}>
                        {u.seoStatus.replace(/_/g, ' ')}
                      </span>
                      {u.customSeoProtected && (
                        <p className="text-[10px] text-[#701F27] mt-1">Custom Protected</p>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold ${EXTERNAL_BADGE_CLASSES[u.externalIndexingStatus] || 'bg-stone-100'}`}>
                        {u.externalIndexingStatus.replace(/_/g, ' ')}
                      </span>
                      {u.lastIndexingProvider && (
                        <p className="text-[10px] text-[#665045] mt-1 truncate max-w-[140px]">
                          {u.lastIndexingProvider.replace(/_/g, ' ')}
                        </p>
                      )}
                    </td>
                    <td className="px-3 py-3 tabular-nums font-medium text-[#35251D]">
                      <span>{u.aeoScore}</span>
                      <span className="text-[#8C7A6B] mx-1">/</span>
                      <span>{u.geoScore}</span>
                    </td>
                    <td className="px-3 py-3 space-y-1">
                      <button
                        type="button"
                        disabled={busyId === u.id}
                        onClick={() => void handleQuickPatch(u.id, { includeInSitemap: !u.includeInSitemap })}
                        className={`block w-full text-left px-2 py-0.5 rounded text-[10px] font-medium cursor-pointer border ${
                          u.includeInSitemap
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : 'bg-stone-50 border-stone-200 text-stone-600'
                        }`}
                      >
                        Sitemap: {u.includeInSitemap ? 'ON' : 'OFF'}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === u.id}
                        onClick={() => void handleQuickPatch(u.id, { noIndex: !u.noIndex })}
                        className={`block w-full text-left px-2 py-0.5 rounded text-[10px] font-medium cursor-pointer border ${
                          u.noIndex
                            ? 'bg-rose-50 border-rose-200 text-rose-800'
                            : 'bg-white border-[#E5DDD0] text-[#35251D]'
                        }`}
                      >
                        {u.noIndex ? 'noindex' : 'indexable'}
                      </button>
                    </td>
                    <td className="px-3 py-3 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-1">
                        <button
                          type="button"
                          title="Sync SEO"
                          aria-label={`Sync SEO for ${u.path}`}
                          disabled={busyId === u.id}
                          onClick={() => void handleSyncSingle(u.id)}
                          className="p-1.5 rounded border border-[#E5DDD0] hover:border-[#E87516] bg-white cursor-pointer"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 text-[#35251D] ${busyId === u.id ? 'animate-spin' : ''}`} />
                        </button>
                        <button
                          type="button"
                          title="Submit to Bing Webmaster API"
                          aria-label={`Submit ${u.path} to Bing`}
                          disabled={busyId === u.id || u.noIndex}
                          onClick={() => void handleIndexAction(u, 'BING_WEBMASTER', 'SUBMIT')}
                          className="p-1.5 rounded border border-[#E5DDD0] hover:border-[#E87516] bg-white disabled:opacity-40 cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5 text-[#701F27]" />
                        </button>
                        <button
                          type="button"
                          title="Inspect URL via Google Search Console API"
                          aria-label={`Inspect ${u.path} in Google Search Console`}
                          disabled={busyId === u.id}
                          onClick={() => void handleIndexAction(u, 'GOOGLE_SEARCH_CONSOLE', 'INSPECT')}
                          className="p-1.5 rounded border border-[#E5DDD0] hover:border-[#E87516] bg-white cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                        </button>
                        <button
                          type="button"
                          title="Run Audit on URL"
                          aria-label={`Audit ${u.path}`}
                          disabled={busyId === u.id}
                          onClick={() => void handleRunAuditSingle(u.path, u.id)}
                          className="p-1.5 rounded border border-[#E5DDD0] hover:border-[#E87516] bg-white cursor-pointer"
                        >
                          <ShieldAlert className="w-3.5 h-3.5 text-amber-700" />
                        </button>
                        <button
                          type="button"
                          title="View Details & History"
                          aria-label={`View details for ${u.path}`}
                          disabled={busyId === u.id}
                          onClick={() => void openDetails(u.id)}
                          className="p-1.5 rounded border border-[#E5DDD0] hover:border-[#E87516] bg-white cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#35251D]" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-[#EFE6D8] flex items-center justify-between text-xs text-[#665045]">
          <span>Total tracked: {total} URL(s)</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1 rounded border border-[#E5DDD0] disabled:opacity-40 cursor-pointer"
            >
              Prev
            </button>
            <span className="tabular-nums">
              {page} / {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1 rounded border border-[#E5DDD0] disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Bulk Confirmation Modal */}
      {confirmBulk && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white rounded-2xl border border-[#E5DDD0] max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="font-display text-lg font-semibold text-[#35251D]">Confirm Bulk Operation</h3>
            <p className="text-sm text-[#665045]">{confirmBulk.label}</p>
            <p className="text-xs text-[#665045] bg-[#FAF7F2] rounded-lg p-3 border border-[#E5DDD0]">
              Jobs are queued safely in MongoDB with deduplication and rate limiting. Submitted URLs are never marked as verified indexed until confirmed by Google Search Console Inspection API.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmBulk(null)}
                className="px-4 py-2 rounded-lg border border-[#E5DDD0] text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyId === 'bulk'}
                onClick={() => void executeBulkAction()}
                className="px-4 py-2 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-xs font-semibold cursor-pointer"
              >
                {busyId === 'bulk' ? 'Queueing...' : 'Confirm & Queue'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* URL Details & History Drawer */}
      {drawerOpen && drawerUrl && (
        <div className="fixed inset-0 z-50 bg-black/40 flex justify-end" role="dialog" aria-modal="true">
          <div className="bg-white w-full max-w-xl h-full overflow-y-auto p-6 space-y-5 shadow-2xl border-l border-[#E5DDD0]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-xl font-bold text-[#35251D]">{drawerUrl.title || drawerUrl.path}</h3>
                <p className="font-mono text-xs text-[#701F27]">{drawerUrl.url}</p>
              </div>
              <button
                type="button"
                aria-label="Close URL details"
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-lg border border-[#E5DDD0] hover:bg-[#FAF7F2] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs border-t border-[#EFE6D8] pt-4">
              <h4 className="font-semibold text-[#35251D]">Metadata Override (Protected from Auto-Overwrite)</h4>
              <div>
                <label htmlFor="drawer-title" className="block mb-1 font-medium text-[#35251D]">Meta Title</label>
                <input
                  id="drawer-title"
                  value={drawerDraft.metaTitle}
                  onChange={(e) => setDrawerDraft({ ...drawerDraft, metaTitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2]"
                />
              </div>
              <div>
                <label htmlFor="drawer-desc" className="block mb-1 font-medium text-[#35251D]">Meta Description</label>
                <textarea
                  id="drawer-desc"
                  rows={3}
                  value={drawerDraft.metaDescription}
                  onChange={(e) => setDrawerDraft({ ...drawerDraft, metaDescription: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2]"
                />
              </div>
              <div>
                <label htmlFor="drawer-canonical" className="block mb-1 font-medium text-[#35251D]">Canonical URL</label>
                <input
                  id="drawer-canonical"
                  value={drawerDraft.canonicalUrl}
                  onChange={(e) => setDrawerDraft({ ...drawerDraft, canonicalUrl: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2]"
                />
              </div>
              <div>
                <label htmlFor="drawer-alt" className="block mb-1 font-medium text-[#35251D]">Primary Image Alt Text</label>
                <input
                  id="drawer-alt"
                  value={drawerDraft.imageAlt}
                  onChange={(e) => setDrawerDraft({ ...drawerDraft, imageAlt: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2]"
                />
              </div>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={drawerDraft.customSeoProtected}
                  onChange={(e) => setDrawerDraft({ ...drawerDraft, customSeoProtected: e.target.checked })}
                  className="accent-[#701F27]"
                />
                Protect custom metadata from automatic sync overwrites
              </label>
              <button
                type="button"
                disabled={busyId === drawerUrl.id}
                onClick={() => void handleSaveDrawer()}
                className="w-full py-2.5 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white font-semibold cursor-pointer"
              >
                Save URL Metadata
              </button>
            </div>

            <div className="space-y-2 border-t border-[#EFE6D8] pt-4 text-xs">
              <h4 className="font-semibold text-[#35251D]">
                AEO ({drawerUrl.aeoScore}/100) &amp; GEO ({drawerUrl.geoScore}/100) Recommendations
              </h4>
              {[...drawerUrl.aeoRecommendations, ...drawerUrl.geoRecommendations].length === 0 ? (
                <p className="text-emerald-700">No outstanding AEO/GEO recommendations.</p>
              ) : (
                <ul className="list-disc list-inside space-y-1 text-[#665045]">
                  {[...drawerUrl.aeoRecommendations, ...drawerUrl.geoRecommendations].map((rec, i) => (
                    <li key={i}>{rec}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="space-y-2 border-t border-[#EFE6D8] pt-4 text-xs">
              <h4 className="font-semibold text-[#35251D]">Recent URL History</h4>
              {drawerHistory.length === 0 ? (
                <p className="text-[#665045]">No history recorded for this URL yet.</p>
              ) : (
                <div className="space-y-2">
                  {drawerHistory.map((h) => (
                    <div key={h.id} className="rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] p-2.5 space-y-0.5">
                      <div className="flex justify-between gap-2 font-semibold text-[#35251D]">
                        <span>{h.actionType} · {h.provider}</span>
                        <span className="text-[10px]">{h.internalStatus} / {h.externalStatus}</span>
                      </div>
                      <p className="text-[11px] text-[#665045]">{h.errorMessage || h.providerResponse}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
