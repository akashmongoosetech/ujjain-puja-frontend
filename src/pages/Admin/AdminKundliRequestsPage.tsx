import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Eye,
  Loader2,
  RefreshCw,
  Search,
  Settings,
} from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { kundliApi } from '../../services/kundliApi';
import {
  formatBirthDateDisplay,
  formatBirthTimeDisplay,
  formatKundliAmount,
  formatKundliApiError,
  formatKundliDateTime,
  getKundliPaymentTone,
  getKundliStatusLabel,
  getKundliStatusTone,
} from '../../utils/kundliRules';
import type { AdminKundliRequestRecord, KundliSummaryMetrics } from '../../types/kundli';

const EMPTY_SUMMARY: KundliSummaryMetrics = {
  totalRequests: 0,
  pendingPayment: 0,
  newCount: 0,
  processingCount: 0,
  completedCount: 0,
  deliveredCount: 0,
  paidRevenue: 0,
};

export function AdminKundliRequestsPage() {
  const [requests, setRequests] = useState<AdminKundliRequestRecord[]>([]);
  const [summary, setSummary] = useState<KundliSummaryMetrics>(EMPTY_SUMMARY);
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [requestStatus, setRequestStatus] = useState('ALL');
  const [paymentStatus, setPaymentStatus] = useState('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sort, setSort] = useState<'newest' | 'oldest' | 'amount_desc' | 'amount_asc'>('newest');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await kundliApi.listAdminRequests({
        search: searchQuery || undefined,
        requestStatus,
        paymentStatus,
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
        sort,
        page,
        limit: 15,
      });
      setRequests(Array.isArray(res.data) ? res.data : []);
      if (res.meta) {
        setTotalPages(res.meta.totalPages || 1);
        setTotal(res.meta.total || 0);
        setSummary(res.meta.summary || EMPTY_SUMMARY);
      }
    } catch (err) {
      setRequests([]);
      setError(formatKundliApiError(err, 'Unable to load Kundli requests from MongoDB.'));
    } finally {
      setLoading(false);
    }
  }, [dateFrom, dateTo, page, paymentStatus, requestStatus, searchQuery, sort]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSearchQuery(searchInput.trim());
  };

  return (
    <>
      <Seo
        title="Kundli Management | Admin | Ujjain Puja"
        description="Manage all Janam Kundli requests, verified Cashfree payments, internal notes, and deliveries."
        path="/admin/kundli"
      />

      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
              Kundli Management
            </h1>
            <p className="text-xs sm:text-sm text-[#665045] mt-1">
              Review paid Janam Kundli requests, update fulfillment statuses, record internal notes, and deliver completed charts.
            </p>
          </div>
          <Link
            to="/admin/kundli/settings"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#E5DDD0] bg-white hover:bg-[#FAF7F2] text-sm font-semibold text-[#35251D]"
          >
            <Settings className="w-4 h-4 text-[#701F27]" /> Service Settings
          </Link>
        </div>

        {/* KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Total Requests', value: summary.totalRequests },
            { label: 'Pending Payment', value: summary.pendingPayment },
            { label: 'New (Paid)', value: summary.newCount },
            { label: 'Processing', value: summary.processingCount },
            { label: 'Delivered', value: summary.deliveredCount },
            { label: 'Paid Revenue', value: formatKundliAmount(summary.paidRevenue) },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="bg-white border border-[#E5DDD0] rounded-xl p-4"
            >
              <p className="text-[11px] font-medium text-[#665045]">{kpi.label}</p>
              <p className="font-display text-2xl font-bold text-[#35251D] tabular-nums mt-1">
                {kpi.value}
              </p>
            </div>
          ))}
        </div>

        {/* Filter Bar */}
        <div className="bg-white border border-[#E5DDD0] rounded-2xl p-4 space-y-3">
          <form onSubmit={handleSearchSubmit} className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-[#8B7567] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by name, Request ID, email, or mobile..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E5DDD0] text-sm text-[#35251D] focus:outline-none focus:border-[#E87516]"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-xs font-semibold cursor-pointer"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => void loadData()}
              aria-label="Refresh Kundli requests"
              className="p-2 rounded-lg border border-[#E5DDD0] hover:bg-[#FAF7F2] text-[#35251D] cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </form>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-2.5">
            <select
              aria-label="Filter by request status"
              value={requestStatus}
              onChange={(e) => {
                setRequestStatus(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 rounded-lg border border-[#E5DDD0] text-xs text-[#35251D] bg-white"
            >
              <option value="ALL">All Request Statuses</option>
              <option value="PENDING_PAYMENT">Pending Payment</option>
              <option value="NEW">New</option>
              <option value="PROCESSING">Processing</option>
              <option value="COMPLETED">Completed</option>
              <option value="DELIVERED">Delivered</option>
              <option value="CANCELLED">Cancelled</option>
            </select>

            <select
              aria-label="Filter by payment status"
              value={paymentStatus}
              onChange={(e) => {
                setPaymentStatus(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 rounded-lg border border-[#E5DDD0] text-xs text-[#35251D] bg-white"
            >
              <option value="ALL">All Payments</option>
              <option value="PAID">Paid</option>
              <option value="PENDING">Pending</option>
              <option value="FAILED">Failed</option>
              <option value="CANCELLED">Cancelled</option>
              <option value="REFUNDED">Refunded</option>
            </select>

            <input
              type="date"
              aria-label="Filter from date"
              value={dateFrom}
              onChange={(e) => {
                setDateFrom(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 rounded-lg border border-[#E5DDD0] text-xs text-[#35251D] bg-white"
            />
            <input
              type="date"
              aria-label="Filter to date"
              value={dateTo}
              onChange={(e) => {
                setDateTo(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 rounded-lg border border-[#E5DDD0] text-xs text-[#35251D] bg-white"
            />
            <select
              aria-label="Sort requests"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value as 'newest' | 'oldest' | 'amount_desc' | 'amount_asc');
                setPage(1);
              }}
              className="px-3 py-2 rounded-lg border border-[#E5DDD0] text-xs text-[#35251D] bg-white col-span-2 md:col-span-1"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="oldest">Sort: Oldest First</option>
              <option value="amount_desc">Sort: Highest Amount</option>
              <option value="amount_asc">Sort: Lowest Amount</option>
            </select>
          </div>
        </div>

        {/* Table / States */}
        <div className="bg-white border border-[#E5DDD0] rounded-2xl overflow-hidden">
          {loading ? (
            <div className="p-14 text-center">
              <Loader2 className="w-6 h-6 animate-spin text-[#E87516] mx-auto mb-2" />
              <p className="text-sm text-[#665045]">Loading Kundli requests...</p>
            </div>
          ) : error ? (
            <div className="p-12 text-center space-y-3">
              <AlertCircle className="w-9 h-9 text-rose-700 mx-auto" />
              <p className="text-sm font-medium text-[#701F27] max-w-md mx-auto">{error}</p>
              <button
                type="button"
                onClick={() => void loadData()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#701F27] text-white text-xs font-semibold cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Retry
              </button>
            </div>
          ) : requests.length === 0 ? (
            <div className="p-12 text-center text-sm text-[#665045]">
              No Kundli requests match the selected filters.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF7F2] border-b border-[#E5DDD0] font-semibold text-[#665045]">
                  <tr>
                    <th className="px-4 py-3 whitespace-nowrap">Request ID</th>
                    <th className="px-4 py-3 whitespace-nowrap">Customer</th>
                    <th className="px-4 py-3 whitespace-nowrap">Birth Details</th>
                    <th className="px-4 py-3 whitespace-nowrap">Question</th>
                    <th className="px-4 py-3 whitespace-nowrap">Amount</th>
                    <th className="px-4 py-3 whitespace-nowrap">Payment</th>
                    <th className="px-4 py-3 whitespace-nowrap">Status</th>
                    <th className="px-4 py-3 whitespace-nowrap">Submitted</th>
                    <th className="px-4 py-3 whitespace-nowrap text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFE7DA]">
                  {requests.map((r) => (
                    <tr key={r.id} className="hover:bg-[#FAF7F2]/60">
                      <td className="px-4 py-3 font-mono font-semibold text-[#701F27] whitespace-nowrap">
                        {r.requestId}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <p className="font-semibold text-[#35251D]">
                          {r.firstName} {r.lastName}
                        </p>
                        <p className="text-[11px] text-[#665045]">
                          {r.user?.email || '—'}
                          {r.user?.mobile ? ` · ${r.user.mobile}` : ''}
                        </p>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap tabular-nums">
                        <p className="text-[#35251D]">
                          {formatBirthDateDisplay(r.dateOfBirth)} ·{' '}
                          {formatBirthTimeDisplay(r.birthTime, r.birthTimePeriod)}
                        </p>
                        <p className="text-[11px] text-[#665045] max-w-[180px] truncate">
                          {r.placeOfBirth}
                        </p>
                      </td>
                      <td className="px-4 py-3 max-w-[160px] truncate text-[#665045]">
                        {r.additionalQuestion || '—'}
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#35251D] tabular-nums whitespace-nowrap">
                        {formatKundliAmount(r.amount)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 rounded border text-[11px] font-semibold ${getKundliPaymentTone(r.paymentStatus)}`}
                        >
                          {r.paymentStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 rounded border text-[11px] font-semibold ${getKundliStatusTone(r.requestStatus)}`}
                        >
                          {getKundliStatusLabel(r.requestStatus)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[#665045] tabular-nums whitespace-nowrap">
                        {formatKundliDateTime(r.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <Link
                          to={`/admin/kundli/${encodeURIComponent(r.requestId)}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E5DDD0] bg-white hover:bg-[#FBF2E4] font-semibold text-[#35251D]"
                        >
                          <Eye className="w-3.5 h-3.5" /> Manage
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && totalPages > 1 && (
            <div className="px-4 py-3 border-t border-[#E5DDD0] flex items-center justify-between text-xs text-[#665045]">
              <span className="tabular-nums">
                Page {page} of {totalPages} · {total} requests
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="p-1.5 rounded border border-[#E5DDD0] disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="p-1.5 rounded border border-[#E5DDD0] disabled:opacity-40 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
