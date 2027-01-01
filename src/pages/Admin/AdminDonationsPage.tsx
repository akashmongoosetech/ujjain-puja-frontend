import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileText,
  Loader2,
  RefreshCw,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { SafeImage } from '../../components/common/SafeImage';
import { formatINR } from '../../utils/format';
import { donationApi } from '../../services/poojanApi';
import { useAppContext } from '../../context/AppContext';
import type { AdminDonationListItem, DonationRecord } from '../../types/donation';

const STATUS_FILTERS: Array<'ALL' | 'SUCCESS' | 'PENDING' | 'FAILED' | 'USER_DROPPED'> = [
  'ALL',
  'SUCCESS',
  'PENDING',
  'FAILED',
  'USER_DROPPED',
];

export function AdminDonationsPage() {
  const [rows, setRows] = useState<AdminDonationListItem[]>([]);
  const [stats, setStats] = useState<{
    totalSuccessfulDonations: number;
    totalSuccessfulAmount: number;
    pendingDonationAmount: number;
    failedDonationAmount: number;
    todaysDonations: number;
    thisMonthDonations: number;
    categoryWiseTotals: Array<{ category: string; total: number; count: number }>;
    dateWiseTotals: Array<{ date: string; total: number; count: number }>;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<DonationRecord | null>(null);
  const { showToast } = useAppContext();
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'SUCCESS' | 'PENDING' | 'FAILED' | 'USER_DROPPED'>('ALL');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [downloading, setDownloading] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      qs.set('page', String(page));
      qs.set('limit', '20');
      if (search) qs.set('search', search);
      if (statusFilter !== 'ALL') qs.set('status', statusFilter);

      const [listRes, statsRes] = await Promise.all([
        donationApi.listDonationsAdmin({ page, limit: 20, search, status: statusFilter }),
        donationApi.getDonationStatsAdmin(),
      ]);

      setRows(listRes.data || []);
      setTotalPages(listRes.meta?.totalPages ?? 1);
      setTotalItems(listRes.meta?.total ?? 0);
      if (statsRes.data) setStats(statsRes.data);
    } catch (err) {
      console.error('[AdminDonations] Load failed:', err);
      showToast({ type: 'error', title: 'Load failed', description: err instanceof Error ? err.message : 'Failed to load donations.' });
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDownloadCSV = async () => {
    setDownloading(true);
    try {
      const qs = new URLSearchParams();
      if (search) qs.set('search', search);
      if (statusFilter !== 'ALL') qs.set('status', statusFilter);
      const blob = await donationApi.exportDonationsAdmin(Object.fromEntries(qs));
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `donations-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('[AdminDonations] Export failed:', err);
      showToast({ type: 'error', title: 'Export failed', description: err instanceof Error ? err.message : 'Failed to export donations.' });
    } finally {
      setDownloading(false);
    }
  };

  const handleDownloadReceipt = async (donationId: string, receiptNumber?: string | null) => {
    try {
      const blob = await donationApi.downloadAdminReceipt(donationId);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${receiptNumber || 'receipt'}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('[AdminDonations] Receipt download failed:', err);
      showToast({ type: 'error', title: 'Receipt download failed', description: err instanceof Error ? err.message : 'Failed to download receipt.' });
    }
  };

  const formatDate = (val?: string | null) => {
    if (!val) return '—';
    return new Date(val).toLocaleString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  };

  return (
    <>
      <Seo title="Donations | Admin | Ujjayini Puja" description="Manage all donations, track payments, receipts, and email notifications." path="/admin/donations" />
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">Donation Management</h1>
            <p className="text-sm text-[#665045] mt-1">Track all donations, payments, receipts, and email notifications.</p>
          </div>
          {stats && (
            <button
              onClick={handleDownloadCSV}
              disabled={downloading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#E5DDD0] bg-white text-[#35251D] font-semibold hover:bg-[#FAF7F2] transition-colors disabled:opacity-50"
            >
              {downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />} Export CSV
            </button>
          )}
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
            <div className="bg-white border border-[#E5DDD0] rounded-xl p-4">
              <p className="text-xs text-[#665045]">Total Successful</p>
              <p className="font-display text-2xl font-bold text-emerald-800 mt-1 tabular-nums">{stats.totalSuccessfulDonations}</p>
            </div>
            <div className="bg-white border border-[#E5DDD0] rounded-xl p-4">
              <p className="text-xs text-[#665045]">Total Amount Collected</p>
              <p className="font-display text-2xl font-bold text-emerald-800 mt-1 tabular-nums">{formatINR(stats.totalSuccessfulAmount)}</p>
            </div>
            <div className="bg-white border border-[#E5DDD0] rounded-xl p-4">
              <p className="text-xs text-[#665045]">Pending Amount</p>
              <p className="font-display text-2xl font-bold text-amber-800 mt-1 tabular-nums">{formatINR(stats.pendingDonationAmount)}</p>
            </div>
            <div className="bg-white border border-[#E5DDD0] rounded-xl p-4">
              <p className="text-xs text-[#665045]">Failed Amount</p>
              <p className="font-display text-2xl font-bold text-rose-800 mt-1 tabular-nums">{formatINR(stats.failedDonationAmount)}</p>
            </div>
            <div className="bg-white border border-[#E5DDD0] rounded-xl p-4">
              <p className="text-xs text-[#665045]">Today's Donations</p>
              <p className="font-display text-2xl font-bold text-[#701F27] mt-1 tabular-nums">{stats.todaysDonations}</p>
            </div>
            <div className="bg-white border border-[#E5DDD0] rounded-xl p-4">
              <p className="text-xs text-[#665045]">This Month</p>
              <p className="font-display text-2xl font-bold text-[#701F27] mt-1 tabular-nums">{stats.thisMonthDonations}</p>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white border border-[#E5DDD0] rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="grid sm:grid-cols-3 gap-3">
            <div className="relative sm:col-span-2">
              <Search className="w-4 h-4 text-[#665045] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search donation ID, donor, email, mobile..."
                className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as any);
                setPage(1);
              }}
              className="px-3 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
            >
              {STATUS_FILTERS.map((v) => (
                <option key={v} value={v}>
                  {v === 'ALL' ? 'All Status' : v.replace('_', ' ')}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white border border-[#E5DDD0] rounded-2xl p-4 sm:p-5">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-[#E87516]" />
            </div>
          ) : rows.length === 0 ? (
            <div className="py-12 text-center">
              <Clock className="w-8 h-8 mx-auto text-[#D4A64A]" />
              <p className="mt-4 text-sm text-[#665045]">No donations match your filters.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-[#EFE6D8] text-[11px] uppercase tracking-wide text-[#665045]">
                    <th className="py-3 pr-4 font-medium">Donation ID</th>
                    <th className="py-3 pr-4 font-medium">Donor</th>
                    <th className="py-3 pr-4 font-medium">Category</th>
                    <th className="py-3 pr-4 font-medium text-right">Amount</th>
                    <th className="py-3 pr-4 font-medium">Payment</th>
                    <th className="py-3 pr-4 font-medium">Receipt</th>
                    <th className="py-3 pr-4 font-medium">Email</th>
                    <th className="py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5EFE6]">
                  {rows.map((r) => (
                    <tr key={r.id} className="align-top">
                      <td className="py-3 pr-4 whitespace-nowrap">
                        <span className="font-medium text-[#35251D] tabular-nums">{r.donationReference}</span>
                        <p className="text-[11px] text-[#665045] truncate max-w-[140px]">{formatDate(r.date)}</p>
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-medium text-[#35251D]">{r.donorName}</p>
                        <p className="text-[11px] text-[#665045] truncate max-w-[120px]">{r.email}</p>
                      </td>
                      <td className="py-3 pr-4">
                        <span className="text-xs text-[#35251D] block">{r.category}</span>
                        <span className="text-[10px] text-[#665045] block">{r.mobile}</span>
                      </td>
                      <td className="py-3 pr-4 font-semibold text-[#35251D] tabular-nums whitespace-nowrap">{formatINR(r.amount)}</td>
                      <td className="py-3 pr-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border whitespace-nowrap ${
                            r.paymentStatus === 'SUCCESS'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : r.paymentStatus === 'PENDING'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-rose-50 text-rose-800 border-rose-200'
                          }`}
                        >
                          {r.paymentStatus.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3 pr-4 whitespace-nowrap">
                        {r.receiptNumber ? (
                          <span className="text-xs font-medium text-[#35251D] tabular-nums">{r.receiptNumber}</span>
                        ) : (
                          <span className="text-xs text-[#665045]">—</span>
                        )}
                      </td>
                      <td className="py-3 pr-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium ${
                            r.emailStatus === 'SENT'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200 border'
                              : r.emailStatus === 'FAILED'
                              ? 'bg-rose-50 text-rose-800 border-rose-200 border'
                              : 'bg-amber-50 text-amber-800 border-amber-200 border'
                          }`}
                        >
                          {r.emailStatus.charAt(0).toUpperCase() + r.emailStatus.slice(1).toLowerCase()}
                        </span>
                      </td>
                      <td className="py-3 text-right whitespace-nowrap space-x-2">
                        {r.receiptNumber && r.paymentStatus === 'SUCCESS' && (
                          <button
                            type="button"
                            onClick={() => handleDownloadReceipt(r.id, r.receiptNumber)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-xs font-medium text-[#35251D] hover:bg-[#EFE6D8] cursor-pointer"
                            title="Download Receipt"
                          >
                            <Download className="w-3 h-3" /> Receipt
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            // Fetch full detail
                            donationApi.getDonationAdmin(r.id).then((res) => {
                              setSelected(res.data);
                            });
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-xs font-medium text-[#35251D] hover:bg-[#EFE6D8] cursor-pointer"
                          title="View Details"
                        >
                          <Eye className="w-3 h-3" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="flex items-center justify-between pt-4 border-t border-[#EFE6D8]">
            <p className="text-xs text-[#665045] tabular-nums">
              Page {page} of {totalPages} · {totalItems} donation{totalItems === 1 ? '' : 's'}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-4 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-xs font-medium text-[#35251D] hover:bg-[#EFE6D8] disabled:opacity-50"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= totalPages || loading}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-4 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-xs font-medium text-[#35251D] hover:bg-[#EFE6D8] disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Donation Detail Modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Donation details for ${selected.donationReference}`}
          className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white border border-[#E5DDD0] rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#EFE6D8] pb-3">
              <div>
                <p className="text-xs font-semibold text-[#701F27] tabular-nums">{selected.donationReference}</p>
                <h2 className="font-display text-xl font-bold text-[#35251D]">Donation Details</h2>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="text-[#665045] hover:text-[#35251D] p-1 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-[#665045] uppercase tracking-wider font-medium">Donor Name</p>
                <p className="font-medium text-[#35251D]">{selected.donor.firstName} {selected.donor.lastName}</p>
              </div>
              <div>
                <p className="text-xs text-[#665045] uppercase tracking-wider font-medium">Email</p>
                <p className="font-medium text-[#35251D]">{selected.donor.email}</p>
              </div>
              <div>
                <p className="text-xs text-[#665045] uppercase tracking-wider font-medium">Mobile</p>
                <p className="font-medium text-[#35251D]">{selected.donor.mobile}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs text-[#665045] uppercase tracking-wider font-medium">Category</p>
                <p className="font-medium text-[#35251D]">{selected.categorySnapshot?.nameEnglish || '—'} ({selected.categorySnapshot?.nameHindi || ''})</p>
              </div>
              <div>
                <p className="text-xs text-[#665045] uppercase tracking-wider font-medium">Amount</p>
                <p className="font-bold text-[#701F27] tabular-nums">{formatINR(selected.amount || 0)}</p>
              </div>
              <div>
                <p className="text-xs text-[#665045] uppercase tracking-wider font-medium">Payment Status</p>
                <p className={`font-medium ${selected.paymentStatus === 'SUCCESS' ? 'text-emerald-700' : selected.paymentStatus === 'PENDING' ? 'text-amber-700' : 'text-rose-700'}`}>
                  {selected.paymentStatus}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#665045] uppercase tracking-wider font-medium">Receipt Status</p>
                <p className="font-medium text-[#35251D]">{selected.receiptStatus}</p>
              </div>
              <div>
                <p className="text-xs text-[#665045] uppercase tracking-wider font-medium">Email Status</p>
                <p className="font-medium text-[#35251D]">{selected.emailStatus}</p>
              </div>
              {selected.cashfreeOrderId && (
                <div>
                  <p className="text-xs text-[#665045] uppercase tracking-wider font-medium">Cashfree Order ID</p>
                  <p className="font-medium text-[#35251D] tabular-nums break-all">{selected.cashfreeOrderId}</p>
                </div>
              )}
              {selected.cashfreePaymentId && (
                <div>
                  <p className="text-xs text-[#665045] uppercase tracking-wider font-medium">Transaction ID</p>
                  <p className="font-medium text-[#35251D] tabular-nums break-all">{selected.cashfreePaymentId}</p>
                </div>
              )}
              {selected.receiptNumber && (
                <div className="sm:col-span-2">
                  <p className="text-xs text-[#665045] uppercase tracking-wider font-medium">Receipt Number</p>
                  <p className="font-medium text-[#35251D] tabular-nums">{selected.receiptNumber}</p>
                </div>
              )}
              {selected.paymentCompletedAt && (
                <div>
                  <p className="text-xs text-[#665045] uppercase tracking-wider font-medium">Completed At</p>
                  <p className="font-medium text-[#35251D]">{formatDate(selected.paymentCompletedAt)}</p>
                </div>
              )}
              {selected.totalAttempts !== undefined && (
                <div>
                  <p className="text-xs text-[#665045] uppercase tracking-wider font-medium">Total Attempts</p>
                  <p className="font-medium text-[#35251D] tabular-nums">{selected.totalAttempts}</p>
                </div>
              )}
            </div>

            {selected.message && (
              <div className="sm:col-span-2">
                <p className="text-xs text-[#665045] uppercase tracking-wider font-medium">Donor Message</p>
                <p className="font-medium text-[#35251D]">{selected.message}</p>
              </div>
            )}

            <div className="sm:col-span-2 pt-4 border-t border-[#EFE6D8]">
              <p className="text-xs text-[#665045] uppercase tracking-wider font-medium mb-2">Audit Timeline</p>
              {(selected.auditEvents || []).slice().reverse().map((evt, idx) => (
                <div key={idx} className="flex gap-3 mb-2">
                  <div className="w-2 h-2 rounded-full bg-[#E87516] mt-0.5 shrink-0" />
                  <div className="flex-1">
                    <p className="text-xs font-medium text-[#35251D]">{evt.event}</p>
                    <p className="text-[10px] text-[#665045]">{new Date(evt.timestamp).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                    {evt.details && Object.keys(evt.details).length > 0 && (
                      <p className="text-[10px] text-[#665045] mt-0.5 truncate max-w-[300px]">{JSON.stringify(evt.details).slice(0, 200)}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {selected.receiptNumber && selected.paymentStatus === 'SUCCESS' && (
              <div className="sm:col-span-2 pt-4 border-t border-[#EFE6D8]">
                <button
                  onClick={() => handleDownloadReceipt(selected.id!, selected.receiptNumber)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white font-semibold"
                >
                  <Download className="w-4 h-4" /> Download Receipt PDF
                </button>
              </div>
            )}

            <div className="flex justify-end pt-4 border-t border-[#EFE6D8]">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="px-6 py-2 rounded-lg bg-[#701F27] text-white text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
    );
  }
