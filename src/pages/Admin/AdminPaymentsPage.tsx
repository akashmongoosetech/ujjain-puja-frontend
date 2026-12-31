import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Banknote,
  CheckCircle2,
  CreditCard,
  Eye,
  Loader2,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';
import type { AdminPaymentsSummary, PaymentRecord, PaymentStatus } from '../../types/payment';
import { Seo } from '../../components/common/Seo';
import { PaymentStatusBadge } from '../../components/dashboard/StatusBadge';
import { PujaModeBadge } from '../../components/puja/PujaModeBadge';
import { useDataStore } from '../../context/DataStoreContext';
import { useAdminAuth } from '../../auth/AdminAuthContext';
import { useAppContext } from '../../context/AppContext';
import { paymentApi } from '../../services/poojanApi';
import { formatCurrency } from '../../utils/format';
import {
  canManualMarkPaidByAdmin,
  formatPaymentMethodLabel,
  isCashMethod,
  isPaidStatus,
  normalizeDisplayPaymentStatus,
} from '../../utils/paymentRules';

const STATUS_FILTERS: Array<'ALL' | PaymentStatus> = [
  'ALL',
  'PAID',
  'PENDING',
  'PAYMENT_DUE',
  'FAILED',
  'CANCELLED',
  'REFUNDED',
];

function formatDateTime(value?: string | null): string {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getCustomerName(rec: PaymentRecord): string {
  if (rec.user && typeof rec.user === 'object') {
    const full = `${rec.user.firstName ?? ''} ${rec.user.lastName ?? ''}`.trim();
    if (full) return full;
    if (rec.user.email) return rec.user.email;
  }
  return 'Devotee';
}

export function AdminPaymentsPage() {
  const { bookings, markCashReceivedForBooking } = useDataStore();
  const { admin } = useAdminAuth();
  const { showToast } = useAppContext();

  const [backendMode, setBackendMode] = useState<'loading' | 'live' | 'preview'>('loading');
  const [liveRows, setLiveRows] = useState<PaymentRecord[]>([]);
  const [liveSummary, setLiveSummary] = useState<AdminPaymentsSummary | null>(null);
  const [statusFilter, setStatusFilter] = useState<'ALL' | PaymentStatus>('ALL');
  const [methodFilter, setMethodFilter] = useState<'ALL' | 'CASHFREE' | 'CASH'>('ALL');
  const [modeFilter, setModeFilter] = useState<'ALL' | 'ONLINE' | 'OFFLINE'>('ALL');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<PaymentRecord | null>(null);
  const [cashTarget, setCashTarget] = useState<PaymentRecord | null>(null);
  const [cashNote, setCashNote] = useState('');
  const [savingCash, setSavingCash] = useState(false);

  const loadLivePayments = useCallback(async () => {
    const status = await paymentApi.probeAvailability();
    if (!status.online) {
      setBackendMode('preview');
      return;
    }
    try {
      const res = await paymentApi.listAllAdmin();
      setLiveRows(res.data || []);
      setLiveSummary(res.summary ?? null);
      setBackendMode('live');
    } catch {
      setBackendMode('preview');
    }
  }, []);

  useEffect(() => {
    loadLivePayments();
  }, [loadLivePayments]);

  // Project local bookings cleanly into PaymentRecord shape when backend API is offline
  const previewRows = useMemo<PaymentRecord[]>(() => {
    return bookings.map((b) => {
      const normalizedStatus = normalizeDisplayPaymentStatus(b.paymentStatus) as PaymentStatus;
      const cash = isCashMethod(b.paymentMethod);
      return {
        id: b.bookingId,
        bookingId: b.bookingId,
        bookingCode: b.bookingId,
        user: {
          firstName: b.userName,
          lastName: '',
          email: b.devoteeDetails.email,
          mobile: b.devoteeDetails.mobile,
        },
        booking: {
          bookingId: b.bookingId,
          pujaName: b.pujaName,
          packageName: b.packageName,
          pujaMode: b.pujaMode ?? 'OFFLINE',
          preferredDate: b.preferredDate,
          preferredTime: b.preferredTime,
          status: b.status,
          paymentStatus: normalizedStatus,
          amount: b.amount,
        },
        pujaMode: b.pujaMode ?? 'OFFLINE',
        gateway: cash ? 'cash' : 'cashfree',
        orderId:
          b.latestOrderId ||
          (cash ? `CASH_${b.bookingId}` : isPaidStatus(normalizedStatus) ? `CF_SEED_${b.bookingId}` : `AWAITING_${b.bookingId}`),
        transactionReference: b.latestPaymentRef,
        amount: b.amount,
        currency: 'INR',
        paymentMethod: cash ? 'CASH' : 'CASHFREE',
        status: normalizedStatus,
        gatewayEnvironment: cash ? 'OFFLINE' : 'SANDBOX',
        paidAt: isPaidStatus(normalizedStatus) ? b.paymentVerifiedAt || b.updatedAt : null,
        verifiedAt: b.paymentVerifiedAt || null,
        cashReceivedByName: b.cashReceivedByName,
        cashReceivedAt: b.cashReceivedAt || null,
        createdAt: b.createdAt,
        updatedAt: b.updatedAt,
      };
    });
  }, [bookings]);

  const allRows = backendMode === 'live' ? liveRows : previewRows;

  const summary = useMemo<AdminPaymentsSummary>(() => {
    if (backendMode === 'live' && liveSummary) return liveSummary;
    return allRows.reduce<AdminPaymentsSummary>(
      (acc, r) => {
        if (r.status === 'PAID') acc.totalPaid += r.amount;
        else if (r.status === 'PAYMENT_DUE' && r.gateway === 'cash') acc.pendingCash += r.amount;
        else if (r.status === 'PENDING') acc.pendingOnline += r.amount;
        else if (r.status === 'FAILED' || r.status === 'CANCELLED') acc.failedCount += 1;
        else if (r.status === 'REFUNDED') acc.refundedTotal += r.amount;
        return acc;
      },
      { totalPaid: 0, pendingOnline: 0, pendingCash: 0, failedCount: 0, refundedTotal: 0 }
    );
  }, [allRows, backendMode, liveSummary]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allRows.filter((r) => {
      if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
      if (methodFilter === 'CASH' && !isCashMethod(r.paymentMethod) && r.gateway !== 'cash') return false;
      if (methodFilter === 'CASHFREE' && (isCashMethod(r.paymentMethod) || r.gateway === 'cash')) return false;
      if (modeFilter !== 'ALL' && r.pujaMode !== modeFilter) return false;
      if (!q) return true;
      return (
        r.bookingCode.toLowerCase().includes(q) ||
        r.orderId.toLowerCase().includes(q) ||
        (r.transactionReference || '').toLowerCase().includes(q) ||
        getCustomerName(r).toLowerCase().includes(q) ||
        (r.booking?.pujaName || '').toLowerCase().includes(q)
      );
    });
  }, [allRows, statusFilter, methodFilter, modeFilter, search]);

  const handleConfirmCashReceived = async () => {
    if (!cashTarget || savingCash) return;
    setSavingCash(true);
    try {
      if (backendMode === 'live') {
        await paymentApi.markCashReceivedAdmin(cashTarget.id, cashNote.trim());
        await loadLivePayments();
      } else {
        const res = await markCashReceivedForBooking(
          cashTarget.bookingCode,
          admin?.fullName ?? 'Admin',
          cashNote.trim()
        );
        if (!res.ok) {
          showToast({ type: 'error', title: 'Action Blocked', description: res.error ?? 'Could not mark cash received.' });
          return;
        }
      }
      showToast({
        type: 'success',
        title: 'Cash Payment Recorded',
        description: `${cashTarget.bookingCode} marked as PAID by ${admin?.fullName ?? 'Admin'}.`,
      });
      setCashTarget(null);
      setCashNote('');
      setSelected(null);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Failed to Update Payment',
        description: err instanceof Error ? err.message : 'Unable to mark cash received.',
      });
    } finally {
      setSavingCash(false);
    }
  };

  return (
    <>
      <Seo
        title="Payments | Admin | Ujjain Puja"
        description="Track Cashfree online payments and Offline Puja cash collections."
        path="/admin/payments"
      />

      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
              Payments & Collections
            </h1>
            <p className="text-sm text-[#665045] mt-1">
              Track Cashfree online transactions and Offline Puja cash collections. Online Cashfree payments are verified strictly via Cashfree APIs/webhooks.
            </p>
          </div>
          {backendMode !== 'loading' && (
            <span className="text-xs font-medium px-3 py-1.5 rounded-lg border border-[#E5DDD0] bg-white text-[#665045] self-start sm:self-auto whitespace-nowrap shrink-0">
              {backendMode === 'live' ? 'Live Payment API' : 'Local Preview Ledger (Backend Offline)'}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white border border-[#E5DDD0] rounded-xl p-4">
            <p className="text-xs text-[#665045]">Total Paid</p>
            <p className="font-display text-2xl font-bold text-emerald-800 mt-1 tabular-nums">
              {formatCurrency(summary.totalPaid)}
            </p>
          </div>
          <div className="bg-white border border-[#E5DDD0] rounded-xl p-4">
            <p className="text-xs text-[#665045]">Pending Online</p>
            <p className="font-display text-2xl font-bold text-amber-800 mt-1 tabular-nums">
              {formatCurrency(summary.pendingOnline)}
            </p>
          </div>
          <div className="bg-white border border-[#E5DDD0] rounded-xl p-4">
            <p className="text-xs text-[#665045]">Pending Cash Due</p>
            <p className="font-display text-2xl font-bold text-[#701F27] mt-1 tabular-nums">
              {formatCurrency(summary.pendingCash)}
            </p>
          </div>
          <div className="bg-white border border-[#E5DDD0] rounded-xl p-4">
            <p className="text-xs text-[#665045]">Failed / Cancelled</p>
            <p className="font-display text-2xl font-bold text-rose-800 mt-1 tabular-nums">
              {summary.failedCount}
            </p>
          </div>
          <div className="bg-white border border-[#E5DDD0] rounded-xl p-4">
            <p className="text-xs text-[#665045]">Refunded</p>
            <p className="font-display text-2xl font-bold text-stone-700 mt-1 tabular-nums">
              {formatCurrency(summary.refundedTotal)}
            </p>
          </div>
        </div>

        <div className="bg-white border border-[#E5DDD0] rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative lg:col-span-2">
              <Search className="w-4 h-4 text-[#665045] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search booking ID, devotee, order ID, transaction ref..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm text-[#35251D]"
              />
            </div>

            <select
              aria-label="Filter by payment method"
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value as 'ALL' | 'CASHFREE' | 'CASH')}
              className="px-3 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm text-[#35251D]"
            >
              <option value="ALL">All Methods</option>
              <option value="CASHFREE">Cashfree (Online)</option>
              <option value="CASH">Cash (Offline Venue)</option>
            </select>

            <select
              aria-label="Filter by puja mode"
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value as 'ALL' | 'ONLINE' | 'OFFLINE')}
              className="px-3 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm text-[#35251D]"
            >
              <option value="ALL">All Modes</option>
              <option value="ONLINE">Online Puja</option>
              <option value="OFFLINE">Offline Puja</option>
            </select>
          </div>

          <div className="flex flex-wrap gap-2">
            {STATUS_FILTERS.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setStatusFilter(val)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                  statusFilter === val
                    ? 'bg-[#701F27] text-white border-[#701F27]'
                    : 'bg-[#FAF7F2] text-[#35251D] border-[#E5DDD0]'
                }`}
              >
                {val === 'ALL' ? 'All Records' : val.replace('_', ' ')}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <p className="text-sm text-[#665045] text-center py-8">
              No payment records match your current filters.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-[13px] text-left">
                <thead>
                  <tr className="border-b border-[#EFE6D8] text-[11px] uppercase tracking-wide text-[#665045]">
                    <th className="py-2.5 pr-3 font-medium">Booking</th>
                    <th className="py-2.5 pr-3 font-medium">Devotee</th>
                    <th className="py-2.5 pr-3 font-medium">Mode</th>
                    <th className="py-2.5 pr-3 font-medium">Method / Ref</th>
                    <th className="py-2.5 pr-3 font-medium">Amount</th>
                    <th className="py-2.5 pr-3 font-medium">Status</th>
                    <th className="py-2.5 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5EFE6]">
                  {filtered.map((rec) => {
                    const allowCashMark = canManualMarkPaidByAdmin({
                      pujaMode: rec.pujaMode,
                      paymentMethod: rec.paymentMethod,
                      paymentStatus: rec.status,
                    }).ok;

                    return (
                      <tr key={rec.id} className="align-top">
                        <td className="py-3 pr-3 whitespace-nowrap">
                          <Link
                            to={`/admin/bookings/${encodeURIComponent(rec.bookingCode)}`}
                            className="font-semibold text-[#701F27] hover:underline tabular-nums"
                          >
                            {rec.bookingCode}
                          </Link>
                          <p className="text-[11px] text-[#665045] truncate max-w-[160px]">
                            {rec.booking?.pujaName || '—'}
                          </p>
                        </td>
                        <td className="py-3 pr-3 text-[#35251D]">{getCustomerName(rec)}</td>
                        <td className="py-3 pr-3 whitespace-nowrap">
                          <PujaModeBadge mode={rec.pujaMode} compact />
                        </td>
                        <td className="py-3 pr-3 text-xs">
                          <p className="font-medium text-[#35251D] inline-flex items-center gap-1">
                            {rec.gateway === 'cash' ? (
                              <Banknote className="w-3.5 h-3.5 text-[#701F27]" />
                            ) : (
                              <CreditCard className="w-3.5 h-3.5 text-[#E87516]" />
                            )}
                            {formatPaymentMethodLabel(rec.paymentMethod)}
                          </p>
                          <p className="text-[11px] text-[#665045] tabular-nums truncate max-w-[190px]">
                            {rec.transactionReference || rec.orderId}
                          </p>
                        </td>
                        <td className="py-3 pr-3 font-semibold text-[#35251D] tabular-nums whitespace-nowrap">
                          {formatCurrency(rec.amount)}
                        </td>
                        <td className="py-3 pr-3 whitespace-nowrap">
                          <PaymentStatusBadge status={rec.status} />
                          {rec.webhookVerified && (
                            <p className="text-[10px] text-emerald-700 mt-0.5">Webhook verified</p>
                          )}
                        </td>
                        <td className="py-3 text-right whitespace-nowrap space-x-2">
                          {allowCashMark && (
                            <button
                              type="button"
                              onClick={() => {
                                setCashTarget(rec);
                                setCashNote('');
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Mark Cash Received
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setSelected(rec)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] hover:bg-[#EFE6D8] text-xs font-medium text-[#35251D] cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" /> Details
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Payment Detail Modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Payment details for ${selected.bookingCode}`}
          className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white border border-[#E5DDD0] rounded-2xl shadow-2xl max-w-lg w-full max-h-[88vh] overflow-y-auto p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#EFE6D8] pb-3">
              <div>
                <p className="text-xs font-semibold text-[#701F27] tabular-nums">{selected.bookingCode}</p>
                <h2 className="font-display text-xl font-bold text-[#35251D]">Payment Record</h2>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setSelected(null)}
                className="p-1 text-[#665045] hover:text-[#35251D] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <PujaModeBadge mode={selected.pujaMode} />
              <PaymentStatusBadge status={selected.status} />
            </div>

            <dl className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <dt className="text-[#665045]">Devotee</dt>
                <dd className="font-semibold text-[#35251D]">{getCustomerName(selected)}</dd>
              </div>
              <div>
                <dt className="text-[#665045]">Amount</dt>
                <dd className="font-bold text-[#701F27] tabular-nums">{formatCurrency(selected.amount)}</dd>
              </div>
              <div>
                <dt className="text-[#665045]">Method</dt>
                <dd className="font-medium text-[#35251D]">{formatPaymentMethodLabel(selected.paymentMethod)}</dd>
              </div>
              <div>
                <dt className="text-[#665045]">Environment</dt>
                <dd className="font-medium text-[#35251D]">{selected.gatewayEnvironment || '—'}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-[#665045]">Order ID</dt>
                <dd className="font-medium text-[#35251D] tabular-nums break-all">{selected.orderId}</dd>
              </div>
              {selected.transactionReference && (
                <div className="col-span-2">
                  <dt className="text-[#665045]">Transaction / Cash Reference</dt>
                  <dd className="font-medium text-[#35251D] tabular-nums break-all">{selected.transactionReference}</dd>
                </div>
              )}
              {selected.bankReference && (
                <div className="col-span-2">
                  <dt className="text-[#665045]">Bank Reference</dt>
                  <dd className="font-medium text-[#35251D] tabular-nums break-all">{selected.bankReference}</dd>
                </div>
              )}
              <div>
                <dt className="text-[#665045]">Created At</dt>
                <dd className="text-[#35251D] tabular-nums">{formatDateTime(selected.createdAt)}</dd>
              </div>
              <div>
                <dt className="text-[#665045]">Paid / Verified At</dt>
                <dd className="text-[#35251D] tabular-nums">{formatDateTime(selected.paidAt || selected.verifiedAt)}</dd>
              </div>
              {selected.cashReceivedByName && (
                <div className="col-span-2 rounded-lg bg-emerald-50 border border-emerald-200 p-3">
                  <p className="font-semibold text-emerald-900">
                    Cash collected by {selected.cashReceivedByName}
                  </p>
                  <p className="text-emerald-800 mt-0.5 tabular-nums">{formatDateTime(selected.cashReceivedAt)}</p>
                  {selected.cashReceiptNote && (
                    <p className="text-emerald-900 mt-1">Note: {selected.cashReceiptNote}</p>
                  )}
                </div>
              )}
              {selected.failureReason && (
                <div className="col-span-2 rounded-lg bg-rose-50 border border-rose-200 p-3 text-rose-900">
                  <p className="font-semibold">Failure / Status Reason</p>
                  <p className="mt-0.5">{selected.failureReason}</p>
                </div>
              )}
            </dl>

            {selected.gateway !== 'cash' && selected.status !== 'PAID' && (
              <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-950 flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                <span>
                  Online Cashfree payments cannot be manually marked as PAID. They update automatically when verified against Cashfree APIs or webhooks.
                </span>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-[#EFE6D8]">
              {canManualMarkPaidByAdmin({
                pujaMode: selected.pujaMode,
                paymentMethod: selected.paymentMethod,
                paymentStatus: selected.status,
              }).ok && (
                <button
                  type="button"
                  onClick={() => {
                    setCashTarget(selected);
                    setCashNote('');
                  }}
                  className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                >
                  Mark Cash Received
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="px-4 py-2 rounded-lg bg-[#701F27] text-white text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mark Cash Received Modal */}
      {cashTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mark cash payment received"
          className="fixed inset-0 z-[110] bg-black/50 flex items-center justify-center p-4"
          onClick={() => !savingCash && setCashTarget(null)}
        >
          <div
            className="bg-white border border-[#E5DDD0] rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <h2 className="font-display text-xl font-bold text-[#35251D]">Confirm Cash Received</h2>
              <p className="text-xs text-[#665045] mt-1">
                Record physical cash collection of{' '}
                <strong className="text-[#701F27] tabular-nums">{formatCurrency(cashTarget.amount)}</strong>{' '}
                for Offline Puja booking <strong>{cashTarget.bookingCode}</strong>.
              </p>
            </div>
            <div>
              <label htmlFor="cash-receipt-note" className="block text-xs font-medium text-[#35251D] mb-1">
                Receipt Note (optional)
              </label>
              <textarea
                id="cash-receipt-note"
                rows={2}
                value={cashNote}
                onChange={(e) => setCashNote(e.target.value)}
                placeholder="e.g., Received at Mahakal gate desk, receipt #104"
                className="w-full px-3 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm text-[#35251D]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={savingCash}
                onClick={() => setCashTarget(null)}
                className="px-4 py-2 rounded-lg border border-[#E5DDD0] text-xs font-medium text-[#35251D] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={savingCash}
                onClick={handleConfirmCashReceived}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
              >
                {savingCash && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Confirm & Mark Paid
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
