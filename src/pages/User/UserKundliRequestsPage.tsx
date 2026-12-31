import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Compass,
  CreditCard,
  ExternalLink,
  Eye,
  Loader2,
  Plus,
  RefreshCw,
  X,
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
  isSafeExternalDeliveryUrl,
} from '../../utils/kundliRules';
import type { KundliRequestRecord } from '../../types/kundli';

export function UserKundliRequestsPage() {
  const [requests, setRequests] = useState<KundliRequestRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<KundliRequestRecord | null>(null);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await kundliApi.listMyRequests();
      setRequests(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setRequests([]);
      setError(
        formatKundliApiError(err, 'Unable to load your Kundli requests right now.')
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  return (
    <>
      <Seo
        title="My Kundli Requests | Devotee Portal | Ujjain Puja"
        description="Track your personalized Janam Kundli requests, verified Cashfree payment status, and completed delivery links."
        canonicalPath="/user/kundli-requests"
      />

      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
              My Kundli Requests
            </h1>
            <p className="text-sm text-[#665045] mt-1">
              View your private birth-chart requests, payment verification status, and completed deliveries.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => void loadRequests()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-white hover:bg-[#FAF7F2] text-xs font-semibold text-[#35251D] cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </button>
            <Link
              to="/kundli-making#kundli-request-form"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" /> New Kundli Request
            </Link>
          </div>
        </div>

        {loading && (
          <div className="bg-white border border-[#E5DDD0] rounded-2xl p-12 text-center">
            <Loader2 className="w-6 h-6 animate-spin text-[#E87516] mx-auto mb-2" />
            <p className="text-sm text-[#665045]">Loading your Kundli requests...</p>
          </div>
        )}

        {!loading && error && (
          <div className="bg-white border border-[#E5DDD0] rounded-2xl p-10 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-rose-700 mx-auto" />
            <p className="text-sm text-[#35251D] font-medium max-w-md mx-auto">{error}</p>
            <button
              type="button"
              onClick={() => void loadRequests()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#701F27] text-white text-xs font-semibold cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Retry
            </button>
          </div>
        )}

        {!loading && !error && requests.length === 0 && (
          <div className="bg-white border border-[#E5DDD0] rounded-2xl p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#FBF2E4] text-[#E87516] flex items-center justify-center mx-auto">
              <Compass className="w-6 h-6" />
            </div>
            <h2 className="font-display text-xl font-semibold text-[#35251D]">
              No Kundli Requests Yet
            </h2>
            <p className="text-sm text-[#665045] max-w-md mx-auto">
              Submit your birth details on the Kundli Making page to request your personalized Janam Kundli.
            </p>
            <Link
              to="/kundli-making"
              className="inline-flex items-center gap-1.5 mt-2 px-5 py-2.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-sm font-semibold"
            >
              Explore Kundli Making
            </Link>
          </div>
        )}

        {!loading && !error && requests.length > 0 && (
          <div className="bg-white border border-[#E5DDD0] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#FAF7F2] border-b border-[#E5DDD0] text-xs font-semibold text-[#665045]">
                  <tr>
                    <th className="px-4 py-3 whitespace-nowrap">Request ID</th>
                    <th className="px-4 py-3 whitespace-nowrap">Name</th>
                    <th className="px-4 py-3 whitespace-nowrap">Birth Details</th>
                    <th className="px-4 py-3 whitespace-nowrap">Amount</th>
                    <th className="px-4 py-3 whitespace-nowrap">Payment</th>
                    <th className="px-4 py-3 whitespace-nowrap">Status</th>
                    <th className="px-4 py-3 whitespace-nowrap">Submitted</th>
                    <th className="px-4 py-3 whitespace-nowrap text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFE7DA]">
                  {requests.map((req) => (
                    <tr key={req.id} className="hover:bg-[#FAF7F2]/60">
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-[#701F27] whitespace-nowrap">
                        {req.requestId}
                      </td>
                      <td className="px-4 py-3 font-medium text-[#35251D] whitespace-nowrap">
                        {req.firstName} {req.lastName}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#665045] whitespace-nowrap tabular-nums">
                        {formatBirthDateDisplay(req.dateOfBirth)} ·{' '}
                        {formatBirthTimeDisplay(req.birthTime, req.birthTimePeriod)}
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-[#35251D] whitespace-nowrap tabular-nums">
                        {formatKundliAmount(req.amount)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 rounded border text-[11px] font-semibold ${getKundliPaymentTone(req.paymentStatus)}`}
                        >
                          {req.paymentStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 rounded border text-[11px] font-semibold ${getKundliStatusTone(req.requestStatus)}`}
                        >
                          {getKundliStatusLabel(req.requestStatus)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#665045] whitespace-nowrap tabular-nums">
                        {formatKundliDateTime(req.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                        {req.paymentStatus !== 'PAID' && req.requestStatus !== 'CANCELLED' && (
                          <Link
                            to={`/kundli-making/payment/${encodeURIComponent(req.requestId)}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#E87516] text-white text-xs font-semibold hover:bg-[#C8600D]"
                          >
                            <CreditCard className="w-3.5 h-3.5" /> Pay
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => setSelected(req)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E5DDD0] text-xs font-semibold text-[#35251D] hover:bg-[#FBF2E4] cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" /> View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Request Details Modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Kundli Request ${selected.requestId}`}
          className="fixed inset-0 z-[90] bg-black/55 flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white border border-[#E5DDD0] rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#E5DDD0] pb-4">
              <div>
                <p className="font-mono text-xs text-[#701F27] font-semibold">
                  {selected.requestId}
                </p>
                <h2 className="font-display text-2xl font-bold text-[#35251D]">
                  {selected.firstName} {selected.lastName}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close request details"
                onClick={() => setSelected(null)}
                className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-[#FAF7F2] text-[#665045] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <span
                className={`px-2.5 py-1 rounded border text-xs font-semibold ${getKundliPaymentTone(selected.paymentStatus)}`}
              >
                Payment: {selected.paymentStatus}
              </span>
              <span
                className={`px-2.5 py-1 rounded border text-xs font-semibold ${getKundliStatusTone(selected.requestStatus)}`}
              >
                Status: {getKundliStatusLabel(selected.requestStatus)}
              </span>
            </div>

            <dl className="grid sm:grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-xs text-[#665045]">Date of Birth</dt>
                <dd className="font-semibold text-[#35251D] tabular-nums">
                  {formatBirthDateDisplay(selected.dateOfBirth)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#665045]">Time of Birth</dt>
                <dd className="font-semibold text-[#35251D] tabular-nums">
                  {formatBirthTimeDisplay(selected.birthTime, selected.birthTimePeriod)}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-[#665045]">Place of Birth</dt>
                <dd className="font-semibold text-[#35251D]">{selected.placeOfBirth}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#665045]">Amount</dt>
                <dd className="font-semibold text-[#35251D] tabular-nums">
                  {formatKundliAmount(selected.amount)} {selected.currency}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#665045]">Payment Reference</dt>
                <dd className="font-mono text-xs text-[#35251D] break-all">
                  {selected.paymentReference || selected.paymentOrderId || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#665045]">Created</dt>
                <dd className="text-xs text-[#35251D] tabular-nums">
                  {formatKundliDateTime(selected.createdAt)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#665045]">Last Updated</dt>
                <dd className="text-xs text-[#35251D] tabular-nums">
                  {formatKundliDateTime(selected.updatedAt)}
                </dd>
              </div>
            </dl>

            {selected.additionalQuestion && (
              <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E5DDD0]">
                <p className="text-xs font-semibold text-[#701F27] mb-1">Your Question / Note</p>
                <p className="text-sm text-[#4F3B31] whitespace-pre-line">
                  {selected.additionalQuestion}
                </p>
              </div>
            )}

            {selected.requestStatus === 'DELIVERED' && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2">
                <p className="text-xs font-semibold text-emerald-900">
                  Completed Kundli Delivery
                </p>
                {selected.deliveryMessage && (
                  <p className="text-sm text-emerald-950 whitespace-pre-line">
                    {selected.deliveryMessage}
                  </p>
                )}
                {isSafeExternalDeliveryUrl(selected.deliveryUrl) && (
                  <a
                    href={selected.deliveryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
                  >
                    Open / Download Completed Kundli
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            )}

            {selected.statusHistory && selected.statusHistory.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-[#E5DDD0]">
                <p className="text-xs font-semibold text-[#701F27]">Status History</p>
                <ul className="space-y-2">
                  {selected.statusHistory.map((h, i) => (
                    <li
                      key={`${h.newStatus}-${h.updatedAt}-${i}`}
                      className="text-xs text-[#4F3B31] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 bg-[#FAF7F2] px-3 py-2 rounded-lg border border-[#EFE7DA]"
                    >
                      <span>
                        <strong>{h.newStatus}</strong>
                        {h.note ? ` — ${h.note}` : ''}
                      </span>
                      <span className="text-[#665045] tabular-nums shrink-0">
                        {formatKundliDateTime(h.updatedAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {selected.paymentStatus !== 'PAID' && selected.requestStatus !== 'CANCELLED' && (
              <div className="pt-2 flex justify-end">
                <Link
                  to={`/kundli-making/payment/${encodeURIComponent(selected.requestId)}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-sm font-semibold"
                >
                  <CreditCard className="w-4 h-4" />
                  Complete / Retry Payment
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
