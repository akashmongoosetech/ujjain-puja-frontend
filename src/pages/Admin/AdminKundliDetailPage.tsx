import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ExternalLink,
  Loader2,
  Save,
  Send,
} from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { kundliApi } from '../../services/kundliApi';
import { useAppContext } from '../../context/AppContext';
import {
  KUNDLI_ALLOWED_TRANSITIONS,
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
import type { AdminKundliRequestRecord, KundliRequestStatus } from '../../types/kundli';

export function AdminKundliDetailPage() {
  const { id = '' } = useParams<{ id: string }>();
  const { showToast } = useAppContext();

  const [record, setRecord] = useState<AdminKundliRequestRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [nextStatus, setNextStatus] = useState<KundliRequestStatus | ''>('');
  const [statusNote, setStatusNote] = useState('');
  const [savingStatus, setSavingStatus] = useState(false);

  const [adminNotes, setAdminNotes] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);

  const [deliveryUrl, setDeliveryUrl] = useState('');
  const [deliveryMessage, setDeliveryMessage] = useState('');
  const [savingDelivery, setSavingDelivery] = useState(false);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await kundliApi.getAdminRequestById(id);
      const doc = res.data;
      if (!doc) throw new Error('Kundli request not found.');
      setRecord(doc);
      setAdminNotes(doc.adminNotes || '');
      setDeliveryUrl(doc.deliveryUrl || '');
      setDeliveryMessage(doc.deliveryMessage || '');
      const allowed = KUNDLI_ALLOWED_TRANSITIONS[doc.requestStatus] || [];
      setNextStatus(allowed[0] || '');
    } catch (err) {
      setError(formatKundliApiError(err, 'Unable to load Kundli request details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  const handleUpdateStatus = async () => {
    if (!record || !nextStatus) return;
    setSavingStatus(true);
    try {
      const res = await kundliApi.updateStatus(record.requestId, nextStatus, statusNote.trim());
      if (res.data) {
        setRecord(res.data);
        setStatusNote('');
        const allowed = KUNDLI_ALLOWED_TRANSITIONS[res.data.requestStatus] || [];
        setNextStatus(allowed[0] || '');
        showToast({
          type: 'success',
          title: 'Status Updated',
          description: `${res.data.requestId} moved to ${getKundliStatusLabel(res.data.requestStatus)}.`,
        });
      }
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Status Update Failed',
        description: formatKundliApiError(err, 'Could not update request status.'),
      });
    } finally {
      setSavingStatus(false);
    }
  };

  const handleSaveNotes = async () => {
    if (!record) return;
    setSavingNotes(true);
    try {
      const res = await kundliApi.updateNotes(record.requestId, adminNotes);
      if (res.data) {
        setRecord(res.data);
        showToast({
          type: 'success',
          title: 'Notes Saved',
          description: 'Internal admin notes updated privately.',
        });
      }
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Save Failed',
        description: formatKundliApiError(err, 'Could not save internal notes.'),
      });
    } finally {
      setSavingNotes(false);
    }
  };

  const handleSaveDelivery = async (markDelivered: boolean) => {
    if (!record) return;
    setSavingDelivery(true);
    try {
      const res = await kundliApi.updateDelivery(record.requestId, {
        deliveryUrl: deliveryUrl.trim(),
        deliveryMessage: deliveryMessage.trim(),
        markDelivered,
      });
      if (res.data) {
        setRecord(res.data);
        const allowed = KUNDLI_ALLOWED_TRANSITIONS[res.data.requestStatus] || [];
        setNextStatus(allowed[0] || '');
        showToast({
          type: 'success',
          title: markDelivered ? 'Marked Delivered' : 'Delivery Info Saved',
          description: markDelivered
            ? 'Customer can now view the delivery details in My Kundli Requests.'
            : 'Delivery details saved privately until marked Delivered.',
        });
      }
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Delivery Update Failed',
        description: formatKundliApiError(err, 'Could not update delivery details.'),
      });
    } finally {
      setSavingDelivery(false);
    }
  };

  const inputCls =
    'w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2]/50 text-sm text-[#35251D] focus:outline-none focus:border-[#E87516] focus:bg-white';

  if (loading) {
    return (
      <div className="py-20 text-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#E87516] mx-auto mb-2" />
        <p className="text-sm text-[#665045]">Loading Kundli request...</p>
      </div>
    );
  }

  if (error || !record) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-rose-700 mx-auto" />
        <p className="text-sm text-[#701F27]">{error || 'Request not found.'}</p>
        <Link
          to="/admin/kundli"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#701F27] text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Kundli Management
        </Link>
      </div>
    );
  }

  const allowedTransitions = (KUNDLI_ALLOWED_TRANSITIONS[record.requestStatus] || []).filter(
    (s) => record.paymentStatus === 'PAID' || s === 'CANCELLED'
  );

  return (
    <>
      <Seo
        title={`Kundli ${record.requestId} | Admin | Ujjain Puja`}
        description="View customer birth details, verified Cashfree payments, internal notes, and delivery status."
        path={`/admin/kundli/${record.requestId}`}
      />

      <div className="space-y-6 pb-12">
        <div>
          <Link
            to="/admin/kundli"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#701F27] hover:text-[#E87516] mb-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Kundli Management
          </Link>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
                {record.firstName} {record.lastName}
              </h1>
              <p className="font-mono text-xs text-[#701F27] mt-0.5">{record.requestId}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <span
                className={`px-3 py-1 rounded border text-xs font-semibold ${getKundliPaymentTone(record.paymentStatus)}`}
              >
                Payment: {record.paymentStatus}
              </span>
              <span
                className={`px-3 py-1 rounded border text-xs font-semibold ${getKundliStatusTone(record.requestStatus)}`}
              >
                Status: {getKundliStatusLabel(record.requestStatus)}
              </span>
            </div>
          </div>
        </div>

        <div className="grid xl:grid-cols-12 gap-6 items-start">
          {/* Left 7 columns: Customer, Birth, Request, Payment */}
          <div className="xl:col-span-7 space-y-6">
            <section className="bg-white border border-[#E5DDD0] rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-lg font-semibold text-[#701F27]">
                Customer & Birth Information
              </h2>
              <dl className="grid sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-xs text-[#665045]">Account Name</dt>
                  <dd className="font-semibold text-[#35251D]">{record.user?.name || '—'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#665045]">Email / Mobile</dt>
                  <dd className="text-[#35251D]">
                    {record.user?.email || '—'}
                    {record.user?.mobile ? ` · ${record.user.mobile}` : ''}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#665045]">User ID</dt>
                  <dd className="font-mono text-xs text-[#665045] break-all">
                    {record.user?.id || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#665045]">Submitted On</dt>
                  <dd className="text-xs text-[#35251D] tabular-nums">
                    {formatKundliDateTime(record.createdAt)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#665045]">Date of Birth</dt>
                  <dd className="font-semibold text-[#35251D] tabular-nums">
                    {formatBirthDateDisplay(record.dateOfBirth)} ({record.dateOfBirth})
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#665045]">Time of Birth</dt>
                  <dd className="font-semibold text-[#35251D] tabular-nums">
                    {formatBirthTimeDisplay(record.birthTime, record.birthTimePeriod)}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-[#665045]">Place of Birth</dt>
                  <dd className="font-semibold text-[#35251D]">{record.placeOfBirth}</dd>
                </div>
              </dl>

              {record.additionalQuestion && (
                <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E5DDD0]">
                  <p className="text-xs font-semibold text-[#701F27] mb-1">
                    Customer Question / Additional Information
                  </p>
                  <p className="text-sm text-[#4F3B31] whitespace-pre-line">
                    {record.additionalQuestion}
                  </p>
                </div>
              )}
            </section>

            {/* Payment Details */}
            <section className="bg-white border border-[#E5DDD0] rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-lg font-semibold text-[#701F27]">
                Cashfree Payment Information
              </h2>
              <dl className="grid sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-xs text-[#665045]">Amount</dt>
                  <dd className="font-semibold text-[#35251D] tabular-nums">
                    {formatKundliAmount(record.amount)} {record.currency}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#665045]">Method / Environment</dt>
                  <dd className="text-[#35251D]">
                    {record.paymentMethod || 'CASHFREE'} · {record.gatewayEnvironment || 'SANDBOX'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#665045]">Cashfree Order ID</dt>
                  <dd className="font-mono text-xs text-[#35251D] break-all">
                    {record.paymentOrderId || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#665045]">Transaction / Payment Ref</dt>
                  <dd className="font-mono text-xs text-[#35251D] break-all">
                    {record.paymentReference || record.cfPaymentId || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#665045]">Payment Date</dt>
                  <dd className="text-xs text-[#35251D] tabular-nums">
                    {formatKundliDateTime(record.paidAt)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#665045]">Verified Channel</dt>
                  <dd className="text-xs text-[#35251D]">{record.paymentChannel || '—'}</dd>
                </div>
              </dl>

              {Array.isArray(record.paymentAttempts) && record.paymentAttempts.length > 0 && (
                <div className="pt-3 border-t border-[#E5DDD0]">
                  <p className="text-xs font-semibold text-[#665045] mb-2">Payment Attempts</p>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="text-[#665045] border-b border-[#E5DDD0]">
                        <tr>
                          <th className="py-1.5 pr-3">#</th>
                          <th className="py-1.5 pr-3">Order ID</th>
                          <th className="py-1.5 pr-3">Status</th>
                          <th className="py-1.5 pr-3">Amount</th>
                          <th className="py-1.5">Time</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EFE7DA]">
                        {record.paymentAttempts.map((a) => (
                          <tr key={a.orderId}>
                            <td className="py-2 pr-3 tabular-nums">{a.attemptNumber}</td>
                            <td className="py-2 pr-3 font-mono">{a.orderId}</td>
                            <td className="py-2 pr-3 font-semibold">{a.status}</td>
                            <td className="py-2 pr-3 tabular-nums">
                              {formatKundliAmount(a.amount)}
                            </td>
                            <td className="py-2 tabular-nums">
                              {formatKundliDateTime(a.paidAt || a.createdAt)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </section>

            {/* Status History */}
            <section className="bg-white border border-[#E5DDD0] rounded-2xl p-6 space-y-3">
              <h2 className="font-display text-lg font-semibold text-[#701F27]">
                Status History
              </h2>
              {record.statusHistory?.length ? (
                <ul className="space-y-2">
                  {record.statusHistory.map((h, i) => (
                    <li
                      key={`${h.newStatus}-${h.updatedAt}-${i}`}
                      className="p-3 rounded-xl bg-[#FAF7F2] border border-[#EFE7DA] text-xs space-y-1"
                    >
                      <div className="flex flex-wrap justify-between gap-2">
                        <span className="font-semibold text-[#35251D]">
                          {h.oldStatus} → {h.newStatus}
                        </span>
                        <span className="text-[#665045] tabular-nums">
                          {formatKundliDateTime(h.updatedAt)}
                        </span>
                      </div>
                      <p className="text-[#665045]">
                        By: {h.updatedByName || h.updatedByRole || 'System'}
                        {h.note ? ` · ${h.note}` : ''}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[#665045]">No status transitions recorded yet.</p>
              )}
            </section>
          </div>

          {/* Right 5 columns: Status Action, Admin Notes, Delivery */}
          <div className="xl:col-span-5 space-y-6 xl:sticky xl:top-24">
            {/* Status Workflow */}
            <section className="bg-white border border-[#E5DDD0] rounded-2xl p-5 space-y-4">
              <h2 className="font-display text-lg font-semibold text-[#701F27]">
                Update Request Status
              </h2>
              <p className="text-xs text-[#665045]">
                Fulfillment flow: <strong>NEW → PROCESSING → COMPLETED → DELIVERED</strong>. Unpaid
                requests cannot enter processing.
              </p>

              {allowedTransitions.length > 0 ? (
                <div className="space-y-3">
                  <select
                    aria-label="Next request status"
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value as KundliRequestStatus)}
                    className={inputCls}
                  >
                    {allowedTransitions.map((s) => (
                      <option key={s} value={s}>
                        Move to {getKundliStatusLabel(s)}
                      </option>
                    ))}
                  </select>
                  <textarea
                    rows={2}
                    maxLength={500}
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    placeholder="Optional update note shown to user..."
                    className={inputCls}
                  />
                  <button
                    type="button"
                    disabled={savingStatus || !nextStatus}
                    onClick={() => void handleUpdateStatus()}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#701F27] hover:bg-[#54151B] disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
                  >
                    {savingStatus && <Loader2 className="w-4 h-4 animate-spin" />}
                    Update Status
                  </button>
                </div>
              ) : (
                <p className="text-xs text-[#665045] p-3 rounded-lg bg-[#FAF7F2] border border-[#E5DDD0]">
                  No further status transitions available from{' '}
                  <strong>{getKundliStatusLabel(record.requestStatus)}</strong>.
                </p>
              )}
            </section>

            {/* Admin Notes (Never exposed to users) */}
            <section className="bg-white border border-[#E5DDD0] rounded-2xl p-5 space-y-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#701F27]">
                  Internal Admin Notes
                </h2>
                <p className="text-[11px] text-[#665045]">
                  Strictly private — never exposed to the public website or user dashboard.
                </p>
              </div>
              <textarea
                rows={4}
                maxLength={3000}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Record pandit assignment notes, birth-time verification details, or follow-up reminders..."
                className={inputCls}
              />
              <button
                type="button"
                disabled={savingNotes}
                onClick={() => void handleSaveNotes()}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] hover:bg-[#FBF2E4] text-[#35251D] text-sm font-semibold cursor-pointer"
              >
                {savingNotes ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save Internal Notes
              </button>
            </section>

            {/* Delivery Management */}
            <section className="bg-white border border-[#E5DDD0] rounded-2xl p-5 space-y-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#701F27]">
                  Delivery Management
                </h2>
                <p className="text-[11px] text-[#665045]">
                  Visible to the customer only after status is marked Delivered.
                </p>
              </div>
              <div>
                <label htmlFor="delivery-url" className="block text-xs font-semibold text-[#35251D] mb-1">
                  Secure Delivery Document URL
                </label>
                <input
                  id="delivery-url"
                  type="url"
                  value={deliveryUrl}
                  onChange={(e) => setDeliveryUrl(e.target.value)}
                  placeholder="https://drive.google.com/... or secure PDF URL"
                  className={`${inputCls} font-mono text-xs`}
                />
                {isSafeExternalDeliveryUrl(deliveryUrl) && (
                  <a
                    href={deliveryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#701F27] hover:underline mt-1"
                  >
                    Preview link <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
              <div>
                <label htmlFor="delivery-msg" className="block text-xs font-semibold text-[#35251D] mb-1">
                  Delivery Message
                </label>
                <textarea
                  id="delivery-msg"
                  rows={3}
                  maxLength={1200}
                  value={deliveryMessage}
                  onChange={(e) => setDeliveryMessage(e.target.value)}
                  placeholder="Share completion notes or instructions for opening the completed Kundli..."
                  className={inputCls}
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={savingDelivery || record.paymentStatus !== 'PAID'}
                  onClick={() => void handleSaveDelivery(false)}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-[#E5DDD0] bg-white hover:bg-[#FAF7F2] disabled:opacity-50 text-xs font-semibold text-[#35251D] cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" /> Save Draft
                </button>
                <button
                  type="button"
                  disabled={
                    savingDelivery ||
                    record.paymentStatus !== 'PAID' ||
                    (record.requestStatus !== 'COMPLETED' && record.requestStatus !== 'DELIVERED')
                  }
                  onClick={() => void handleSaveDelivery(true)}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-[#E87516] hover:bg-[#C8600D] disabled:opacity-50 text-xs font-semibold text-white cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  {record.requestStatus === 'DELIVERED' ? 'Update Delivery' : 'Mark Delivered'}
                </button>
              </div>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
