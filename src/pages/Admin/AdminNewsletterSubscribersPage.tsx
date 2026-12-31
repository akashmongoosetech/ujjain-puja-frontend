import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Download,
  Eye,
  Loader2,
  Mail,
  RefreshCw,
  Search,
  Trash2,
  UserCheck,
  UserMinus,
  X,
} from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { useAppContext } from '../../context/AppContext';
import { newsletterApi } from '../../services/newsletterApi';
import {
  formatNewsletterAdminError,
  formatSubscriberDateTime,
} from '../../utils/newsletterRules';
import type {
  NewsletterStatus,
  NewsletterSubscriberRecord,
  NewsletterSummaryMetrics,
} from '../../types/newsletter';

const EMPTY_SUMMARY: NewsletterSummaryMetrics = {
  total: 0,
  active: 0,
  unsubscribed: 0,
};

export function AdminNewsletterSubscribersPage() {
  const { showToast } = useAppContext();

  const [items, setItems] = useState<NewsletterSubscriberRecord[]>([]);
  const [summary, setSummary] = useState<NewsletterSummaryMetrics>(EMPTY_SUMMARY);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalFiltered, setTotalFiltered] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | NewsletterStatus>('ALL');
  const [exporting, setExporting] = useState(false);

  const [selected, setSelected] = useState<NewsletterSubscriberRecord | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<NewsletterSubscriberRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadSubscribers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await newsletterApi.listAdminSubscribers({
        search,
        status: statusFilter,
        page,
        limit: 20,
      });
      setItems(res.data ?? []);
      setSummary(res.meta?.summary ?? EMPTY_SUMMARY);
      setTotalPages(res.meta?.totalPages ?? 1);
      setTotalFiltered(res.meta?.total ?? 0);
    } catch (err) {
      setError(formatNewsletterAdminError(err, 'Unable to load newsletter subscribers.'));
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, page]);

  useEffect(() => {
    void loadSubscribers();
  }, [loadSubscribers]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleStatusToggle = async (
    subscriber: NewsletterSubscriberRecord,
    nextStatus: NewsletterStatus
  ) => {
    setUpdatingId(subscriber.id);
    try {
      const res = await newsletterApi.updateStatus(subscriber.id, nextStatus);
      if (selected?.id === subscriber.id && res.data) {
        setSelected(res.data);
      }
      showToast({
        type: 'success',
        title: nextStatus === 'ACTIVE' ? 'Subscriber reactivated' : 'Subscriber unsubscribed',
        description: subscriber.email,
      });
      await loadSubscribers();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Status update failed',
        description: formatNewsletterAdminError(err, 'Could not update subscriber status.'),
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      await newsletterApi.downloadCsv({ search, status: statusFilter });
      showToast({ type: 'success', title: 'CSV exported' });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Export failed',
        description: formatNewsletterAdminError(err, 'Could not export subscribers CSV.'),
      });
    } finally {
      setExporting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await newsletterApi.deleteSubscriber(pendingDelete.id);
      if (selected?.id === pendingDelete.id) setSelected(null);
      showToast({
        type: 'info',
        title: 'Subscriber deleted',
        description: pendingDelete.email,
      });
      setPendingDelete(null);
      await loadSubscribers();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Delete failed',
        description: formatNewsletterAdminError(err, 'Could not delete subscriber record.'),
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <Seo
        title="Newsletter Subscribers | Admin"
        description="Manage footer newsletter subscribers, statuses, search, and CSV exports."
        noIndex
      />

      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold text-[#35251D]">
              Newsletter Subscribers
            </h1>
            <p className="text-sm text-[#665045] mt-1">
              Manage email subscriptions collected from the website footer, filter status, or export
              records securely.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleExportCsv()}
            disabled={exporting || summary.total === 0}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#E8D9C3] bg-white hover:bg-[#FBF2E4] disabled:opacity-55 disabled:cursor-not-allowed text-sm font-semibold text-[#35251D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {exporting ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Download className="w-4 h-4 text-[#701F27]" aria-hidden="true" />
            )}
            Export CSV
          </button>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-[#E8D9C3] rounded-xl p-5">
            <p className="text-xs text-[#665045]">Total Subscribers</p>
            <p className="font-display text-3xl font-bold text-[#35251D] tabular-nums mt-1">
              {summary.total}
            </p>
          </div>
          <div className="bg-white border border-[#E8D9C3] rounded-xl p-5">
            <p className="text-xs text-[#665045]">Active Subscribers</p>
            <p className="font-display text-3xl font-bold text-emerald-800 tabular-nums mt-1">
              {summary.active}
            </p>
          </div>
          <div className="bg-white border border-[#E8D9C3] rounded-xl p-5">
            <p className="text-xs text-[#665045]">Unsubscribed</p>
            <p className="font-display text-3xl font-bold text-[#701F27] tabular-nums mt-1">
              {summary.unsubscribed}
            </p>
          </div>
        </div>

        {/* Search & Status Filters */}
        <form
          onSubmit={handleSearchSubmit}
          className="bg-white border border-[#E8D9C3] rounded-xl p-4 flex flex-col md:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-[#665045] absolute left-3.5 top-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search subscribers by email address..."
              aria-label="Search subscribers by email address"
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-[#E8D9C3] bg-[#FFFDF9] text-sm text-[#35251D] focus:outline-none focus:ring-2 focus:ring-[#E87516]/40"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as 'ALL' | NewsletterStatus);
              setPage(1);
            }}
            aria-label="Filter by subscription status"
            className="px-3.5 py-2 rounded-lg border border-[#E8D9C3] bg-[#FFFDF9] text-sm text-[#35251D] focus:outline-none focus:ring-2 focus:ring-[#E87516]/40"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="UNSUBSCRIBED">Unsubscribed</option>
          </select>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => void loadSubscribers()}
              aria-label="Refresh subscriber list"
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E8D9C3] bg-white hover:bg-[#FBF2E4] text-[#35251D] transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </form>

        {/* Data States */}
        {loading ? (
          <div className="bg-white border border-[#E8D9C3] rounded-xl p-12 flex flex-col items-center justify-center gap-3 text-[#665045]">
            <Loader2 className="w-6 h-6 animate-spin text-[#E87516]" aria-hidden="true" />
            <p className="text-sm">Loading subscribers...</p>
          </div>
        ) : error ? (
          <div
            role="alert"
            className="bg-white border border-[#E8D9C3] rounded-xl p-10 text-center space-y-3"
          >
            <AlertCircle className="w-8 h-8 text-[#701F27] mx-auto" aria-hidden="true" />
            <p className="text-sm font-medium text-[#701F27] max-w-md mx-auto">{error}</p>
            <button
              type="button"
              onClick={() => void loadSubscribers()}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              Retry
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white border border-[#E8D9C3] rounded-xl p-12 text-center space-y-2">
            <Mail className="w-8 h-8 text-[#D4A64A] mx-auto" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-[#35251D]">No subscribers found</h2>
            <p className="text-sm text-[#665045]">
              {search || statusFilter !== 'ALL'
                ? 'Try clearing your search or status filter.'
                : 'Email subscriptions submitted from the website footer will appear here.'}
            </p>
          </div>
        ) : (
          <div className="bg-white border border-[#E8D9C3] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#FAF4E9] border-b border-[#E8D9C3] text-xs font-semibold text-[#4F3B31]">
                  <tr>
                    <th className="px-5 py-3.5">Email</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Subscription Date</th>
                    <th className="px-5 py-3.5">Source</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8D9C3]/70">
                  {items.map((sub) => (
                    <tr key={sub.id} className="hover:bg-[#FFF9F0]/60 transition-colors">
                      <td className="px-5 py-3.5 font-medium text-[#35251D] break-all">
                        {sub.email}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span
                          className={`text-xs font-semibold ${
                            sub.status === 'ACTIVE' ? 'text-emerald-800' : 'text-[#701F27]'
                          }`}
                        >
                          {sub.status === 'ACTIVE' ? 'Active' : 'Unsubscribed'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-[#665045] tabular-nums whitespace-nowrap">
                        {formatSubscriberDateTime(sub.subscribedAt)}
                      </td>
                      <td className="px-5 py-3.5 text-[#665045] whitespace-nowrap">
                        {sub.source === 'FOOTER' ? 'Footer' : sub.source}
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelected(sub)}
                            aria-label={`View ${sub.email}`}
                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#E8D9C3] bg-white hover:bg-[#FBF2E4] text-[#35251D] cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>

                          {sub.status === 'ACTIVE' ? (
                            <button
                              type="button"
                              disabled={updatingId === sub.id}
                              onClick={() => void handleStatusToggle(sub, 'UNSUBSCRIBED')}
                              aria-label={`Unsubscribe ${sub.email}`}
                              title="Unsubscribe"
                              className="inline-flex items-center gap-1 px-2.5 h-8 rounded-lg border border-[#E8D9C3] bg-white hover:bg-[#FBF2E4] text-xs font-medium text-[#701F27] disabled:opacity-50 cursor-pointer"
                            >
                              <UserMinus className="w-3.5 h-3.5" aria-hidden="true" />
                              Unsubscribe
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={updatingId === sub.id}
                              onClick={() => void handleStatusToggle(sub, 'ACTIVE')}
                              aria-label={`Reactivate ${sub.email}`}
                              title="Reactivate"
                              className="inline-flex items-center gap-1 px-2.5 h-8 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-xs font-medium text-emerald-800 disabled:opacity-50 cursor-pointer"
                            >
                              <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                              Reactivate
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => setPendingDelete(sub)}
                            aria-label={`Delete ${sub.email}`}
                            title="Delete record"
                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-rose-200 bg-white hover:bg-rose-50 text-rose-700 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="px-5 py-3.5 border-t border-[#E8D9C3] bg-[#FFFDF9] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-[#665045]">
              <span className="tabular-nums">
                Showing {items.length} of {totalFiltered} matching records
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 rounded-lg border border-[#E8D9C3] bg-white hover:bg-[#FBF2E4] disabled:opacity-45 font-medium text-[#35251D] cursor-pointer"
                >
                  Previous
                </button>
                <span className="tabular-nums font-medium text-[#35251D]">
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1.5 rounded-lg border border-[#E8D9C3] bg-white hover:bg-[#FBF2E4] disabled:opacity-45 font-medium text-[#35251D] cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Subscriber Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Subscriber details"
        >
          <div className="bg-white border border-[#E8D9C3] rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-[#E8D9C3] pb-3">
              <div>
                <p className="text-xs font-medium text-[#701F27]">Subscriber Record</p>
                <h2 className="font-display text-xl font-bold text-[#35251D] break-all mt-0.5">
                  {selected.email}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close subscriber details"
                className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-[#FBF2E4] text-[#35251D] cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-xs text-[#665045]">Status</dt>
                <dd
                  className={`font-semibold mt-0.5 ${
                    selected.status === 'ACTIVE' ? 'text-emerald-800' : 'text-[#701F27]'
                  }`}
                >
                  {selected.status === 'ACTIVE' ? 'Active' : 'Unsubscribed'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#665045]">Source</dt>
                <dd className="font-medium text-[#35251D] mt-0.5">
                  {selected.source === 'FOOTER' ? 'Footer' : selected.source}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#665045]">Subscribed At</dt>
                <dd className="text-[#35251D] tabular-nums mt-0.5">
                  {formatSubscriberDateTime(selected.subscribedAt)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#665045]">Unsubscribed At</dt>
                <dd className="text-[#35251D] tabular-nums mt-0.5">
                  {formatSubscriberDateTime(selected.unsubscribedAt)}
                </dd>
              </div>
            </dl>

            <div className="pt-3 border-t border-[#E8D9C3] flex flex-wrap justify-end gap-2">
              {selected.status === 'ACTIVE' ? (
                <button
                  type="button"
                  disabled={updatingId === selected.id}
                  onClick={() => void handleStatusToggle(selected, 'UNSUBSCRIBED')}
                  className="px-4 py-2 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  Mark Unsubscribed
                </button>
              ) : (
                <button
                  type="button"
                  disabled={updatingId === selected.id}
                  onClick={() => void handleStatusToggle(selected, 'ACTIVE')}
                  className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  Reactivate Subscriber
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="px-4 py-2 rounded-lg border border-[#E8D9C3] bg-white hover:bg-[#FBF2E4] text-xs font-semibold text-[#35251D] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Modal */}
      {pendingDelete && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm subscriber deletion"
        >
          <div className="bg-white border border-[#E8D9C3] rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <h2 className="font-display text-xl font-bold text-[#35251D]">Delete Subscriber?</h2>
            <p className="text-sm text-[#665045] leading-relaxed">
              Permanently remove <strong className="text-[#35251D]">{pendingDelete.email}</strong>{' '}
              from the newsletter database? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setPendingDelete(null)}
                className="px-4 py-2 rounded-lg border border-[#E8D9C3] bg-white hover:bg-[#FBF2E4] text-xs font-semibold text-[#35251D] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-55"
              >
                {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
