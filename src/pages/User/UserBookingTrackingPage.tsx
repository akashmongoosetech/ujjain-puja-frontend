import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Banknote, Check, Clock, CreditCard, ExternalLink, Landmark, Loader2, RefreshCw, Video, XCircle } from 'lucide-react';
import type { BookingWorkflowStatus } from '../../auth/authTypes';
import { Seo } from '../../components/common/Seo';
import { BookingStatusBadge, PaymentStatusBadge } from '../../components/dashboard/StatusBadge';
import { PujaModeBadge } from '../../components/puja/PujaModeBadge';
import { useUserAuth } from '../../auth/UserAuthContext';
import { useDataStore } from '../../context/DataStoreContext';
import { useAppContext } from '../../context/AppContext';
import { sanitizeBookingForUser } from '../../auth/permissionService';
import { canViewMeetingLink, isSafeMeetingLink } from '../../utils/pujaMode';
import { formatCurrency } from '../../utils/format';
import { paymentApi } from '../../services/poojanApi';
import { openCashfreeCheckout } from '../../services/cashfreeCheckout';
import { FRONTEND_URL } from '../../config/urls';
import {
  canShowRetryPayment,
  formatPaymentMethodLabel,
  isCashMethod,
} from '../../utils/paymentRules';

const WORKFLOW_STEPS: Array<{ key: BookingWorkflowStatus; label: string; desc: string }> = [
  { key: 'PENDING_PAYMENT', label: 'Awaiting Payment', desc: 'Complete online Cashfree payment to proceed.' },
  { key: 'PENDING', label: 'Submitted', desc: 'Your puja booking request has been received.' },
  { key: 'UNDER_REVIEW', label: 'Under Review', desc: 'Temple coordinator is verifying dates and details.' },
  { key: 'CONFIRMED', label: 'Confirmed', desc: 'Booking accepted and approved for Ujjain performance.' },
  { key: 'PANDIT_ASSIGNED', label: 'Pandit Assigned', desc: 'A senior Vedic pandit has been allocated.' },
  { key: 'SCHEDULED', label: 'Scheduled', desc: 'Final date, Muhurat timing, and venue confirmed.' },
  { key: 'IN_PROGRESS', label: 'In Progress', desc: 'Sacred Vedic ritual is currently underway.' },
  { key: 'COMPLETED', label: 'Completed', desc: 'Puja completed with blessings and prasadam updates.' },
];

export function UserBookingTrackingPage() {
  const { user } = useUserAuth();
  const { bookings, pandits, upsertBookingFromServer } = useDataStore();
  const { showToast } = useAppContext();
  const [searchParams] = useSearchParams();
  const [isPaying, setIsPaying] = useState(false);
  const initialId = searchParams.get('id') ?? '';

  const myBookings = useMemo(() => {
    if (!user) return [];
    return bookings
      .filter((b) => b.userId === user.id)
      .map(sanitizeBookingForUser)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [bookings, user]);

  const [selectedId, setSelectedId] = useState(initialId);
  const activeBooking =
    myBookings.find((b) => b.bookingId === selectedId) ?? myBookings[0] ?? null;

  const currentStepIndex = activeBooking
    ? WORKFLOW_STEPS.findIndex((s) => s.key === activeBooking.status)
    : -1;
  const isTerminalNegative =
    activeBooking?.status === 'CANCELLED' || activeBooking?.status === 'REJECTED';

  const assignedPandit = activeBooking?.assignedPanditId
    ? pandits.find((p) => p.id === activeBooking.assignedPanditId)
    : undefined;

  const handleRetryPayment = async () => {
    if (!activeBooking || isPaying) return;
    setIsPaying(true);
    try {
      const gw = await paymentApi.probeAvailability();
      if (!gw.online || !gw.configured) {
        showToast({
          type: 'error',
          title: 'Cashfree Backend Unavailable',
          description: !gw.online
            ? 'Payment API is offline in this preview. Start /backend with Cashfree Sandbox credentials to pay online.'
            : 'Cashfree Sandbox credentials must be configured on /backend first.',
        });
        return;
      }
      const returnUrl = `${FRONTEND_URL}/book-puja?payment_order_id={order_id}`;
      const orderRes = await paymentApi.createOrder(activeBooking.bookingId, returnUrl);
      const { orderId, paymentSessionId, checkoutMode } = orderRes.data;
      const checkout = await openCashfreeCheckout({ paymentSessionId, checkoutMode });
      if (checkout.outcome === 'REDIRECTED') return;
      const verifyRes = await paymentApi.verifyOrder(orderId, 'USER');
      if (verifyRes.data.booking) upsertBookingFromServer(verifyRes.data.booking);
      if (verifyRes.data.verified) {
        showToast({ type: 'success', title: 'Payment Verified', description: `Booking ${activeBooking.bookingId} is confirmed.` });
      } else {
        showToast({
          type: 'error',
          title: 'Payment Not Completed',
          description: verifyRes.data.failureReason || 'Your booking remains pending payment.',
        });
      }
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Payment Error',
        description: err instanceof Error ? err.message : 'Unable to start Cashfree checkout.',
      });
    } finally {
      setIsPaying(false);
    }
  };

  return (
    <>
      <Seo
        title="Booking Tracking | Ujjain Puja"
        description="Track real-time status milestones and timeline history for your Ujjain puja bookings."
        path="/user/booking-tracking"
      />

      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
              Booking Tracking
            </h1>
            <p className="text-sm text-[#665045] mt-1">
              Follow every sacred milestone from submission to completion.
            </p>
          </div>
          {myBookings.length > 0 && (
            <select
              aria-label="Select booking to track"
              value={activeBooking?.bookingId ?? ''}
              onChange={(e) => setSelectedId(e.target.value)}
              className="px-3.5 py-2.5 rounded-lg border border-[#E8D9C3] bg-white text-sm font-medium text-[#35251D] min-w-[240px]"
            >
              {myBookings.map((b) => (
                <option key={b.bookingId} value={b.bookingId}>
                  {b.bookingId} — {b.pujaName}
                </option>
              ))}
            </select>
          )}
        </div>

        {!activeBooking ? (
          <div className="bg-white border border-[#E8D9C3] rounded-2xl p-10 text-center text-sm text-[#665045]">
            No bookings found to track yet.
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Vertical Stepper */}
            <section className="lg:col-span-2 bg-white border border-[#E8D9C3] rounded-2xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-5 border-b border-[#E8D9C3]">
                <div>
                  <p className="text-xs font-semibold text-[#701F27] tabular-nums">
                    {activeBooking.bookingId}
                  </p>
                  <h2 className="font-display text-2xl font-bold text-[#35251D]">
                    {activeBooking.pujaName}
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <PujaModeBadge mode={activeBooking.pujaMode} />
                  <PaymentStatusBadge status={activeBooking.paymentStatus} />
                  <BookingStatusBadge status={activeBooking.status} />
                </div>
              </div>

              {activeBooking.status === 'PENDING_PAYMENT' && (
                <div className="mb-6 rounded-xl bg-amber-50 border border-amber-200 p-4 flex flex-wrap items-center justify-between gap-3 text-sm text-amber-950">
                  <div className="flex items-start gap-3">
                    <CreditCard className="w-5 h-5 shrink-0 mt-0.5 text-amber-700" />
                    <div>
                      <p className="font-semibold">Awaiting Verified Cashfree Payment</p>
                      <p className="text-xs mt-1">
                        {activeBooking.pujaMode === 'ONLINE'
                          ? 'Online Puja bookings are confirmed ONLY after verified Cashfree payment.'
                          : 'Complete your Cashfree payment to confirm this booking.'}
                      </p>
                    </div>
                  </div>
                  {canShowRetryPayment(activeBooking) && (
                    <button
                      type="button"
                      disabled={isPaying}
                      onClick={handleRetryPayment}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-xs font-semibold cursor-pointer"
                    >
                      {isPaying ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                      Pay / Retry Now
                    </button>
                  )}
                </div>
              )}

              {activeBooking.pujaMode === 'OFFLINE' &&
                isCashMethod(activeBooking.paymentMethod) &&
                activeBooking.paymentStatus === 'PAYMENT_DUE' && (
                  <div className="mb-6 rounded-xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3 text-sm text-amber-950">
                    <Banknote className="w-5 h-5 shrink-0 mt-0.5 text-amber-700" />
                    <div>
                      <p className="font-semibold">Payment Due in Cash at Venue</p>
                      <p className="text-xs mt-1">
                        Please pay <strong className="tabular-nums">{formatCurrency(activeBooking.amount)}</strong> in cash at the designated temple desk on your ceremony date.
                      </p>
                    </div>
                  </div>
                )}

              {isTerminalNegative && (
                <div className="mb-6 rounded-xl bg-rose-50 border border-rose-200 p-4 flex items-start gap-3 text-sm text-rose-900">
                  <XCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">
                      Booking {activeBooking.status === 'CANCELLED' ? 'Cancelled' : 'Rejected'}
                    </p>
                    <p className="text-xs mt-1">
                      {activeBooking.customerRemarks || 'Please reach out to support for assistance.'}
                    </p>
                  </div>
                </div>
              )}

              <ol className="relative space-y-6">
                {WORKFLOW_STEPS.map((step, idx) => {
                  const historyItem = [...activeBooking.timeline]
                    .reverse()
                    .find((t) => t.status === step.key);
                  const reached =
                    !isTerminalNegative &&
                    (currentStepIndex >= idx || Boolean(historyItem));
                  const isCurrent = !isTerminalNegative && activeBooking.status === step.key;

                  return (
                    <li key={step.key} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center border-2 shrink-0 ${
                            reached
                              ? isCurrent
                                ? 'bg-[#E87516] border-[#E87516] text-white'
                                : 'bg-[#701F27] border-[#701F27] text-white'
                              : 'bg-[#FFF9F0] border-[#D9C6AA] text-[#9A8577]'
                          }`}
                        >
                          {reached ? <Check className="w-4 h-4" /> : <Clock className="w-3.5 h-3.5" />}
                        </div>
                        {idx < WORKFLOW_STEPS.length - 1 && (
                          <div
                            className={`w-0.5 flex-1 mt-1 min-h-[28px] ${
                              !isTerminalNegative && currentStepIndex > idx
                                ? 'bg-[#701F27]'
                                : 'bg-[#E8D9C3]'
                            }`}
                          />
                        )}
                      </div>

                      <div className="pb-1 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3
                            className={`text-sm font-semibold ${
                              reached ? 'text-[#35251D]' : 'text-[#8B7567]'
                            }`}
                          >
                            {step.label}
                          </h3>
                          {historyItem && (
                            <span className="text-[11px] text-[#665045] tabular-nums">
                              {new Date(historyItem.timestamp).toLocaleString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#665045] mt-0.5">
                          {historyItem ? historyItem.remark : step.desc}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>

            {/* Right Summary */}
            <aside className="space-y-5">
              <section className="bg-white border border-[#E8D9C3] rounded-2xl p-5 space-y-3 text-sm">
                <h2 className="font-display text-lg font-semibold text-[#35251D]">
                  Confirmed Schedule
                </h2>
                <div>
                  <p className="text-xs text-[#665045]">Date</p>
                  <p className="font-semibold text-[#35251D] tabular-nums">
                    {activeBooking.confirmedDate ?? `${activeBooking.preferredDate} (Preferred)`}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#665045]">Timing</p>
                  <p className="font-semibold text-[#35251D]">
                    {activeBooking.confirmedTime ?? `${activeBooking.preferredTime} (Preferred)`}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#665045]">Assigned Pandit</p>
                  <p className="font-semibold text-[#35251D]">
                    {assignedPandit ? assignedPandit.name : 'Pending assignment'}
                  </p>
                </div>
                {activeBooking.customerRemarks && (
                  <div className="pt-2 border-t border-[#E8D9C3]">
                    <p className="text-xs font-semibold text-[#701F27]">Coordinator Message</p>
                    <p className="text-xs text-[#35251D] mt-1 leading-relaxed">
                      {activeBooking.customerRemarks}
                    </p>
                  </div>
                )}
              </section>

              <section className="bg-white border border-[#E8D9C3] rounded-2xl p-5 space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-semibold text-[#35251D]">Payment Summary</h2>
                  <PaymentStatusBadge status={activeBooking.paymentStatus} />
                </div>
                <p className="text-[#35251D]">
                  <span className="font-medium">Method:</span>{' '}
                  {formatPaymentMethodLabel(activeBooking.paymentMethod)}
                </p>
                <p className="text-[#35251D] tabular-nums">
                  <span className="font-medium">Amount:</span>{' '}
                  <strong className="text-[#701F27]">{formatCurrency(activeBooking.amount)}</strong>
                </p>
                {activeBooking.latestOrderId && (
                  <p className="text-[#665045] break-all tabular-nums">
                    <span className="font-medium text-[#35251D]">Order ID:</span> {activeBooking.latestOrderId}
                  </p>
                )}
                {activeBooking.latestPaymentRef && (
                  <p className="text-[#665045] break-all tabular-nums">
                    <span className="font-medium text-[#35251D]">Transaction Ref:</span> {activeBooking.latestPaymentRef}
                  </p>
                )}
                {activeBooking.paymentVerifiedAt && (
                  <p className="text-emerald-800">
                    Verified on{' '}
                    {new Date(activeBooking.paymentVerifiedAt).toLocaleString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                )}
              </section>

              {activeBooking.pujaMode === 'ONLINE' && (
                <section className="bg-indigo-50/60 border border-indigo-200 rounded-2xl p-5 space-y-2.5 text-xs">
                  <h2 className="font-display text-lg font-semibold text-indigo-950 inline-flex items-center gap-2">
                    <Video className="w-4 h-4 text-indigo-700" /> Online Puja Access
                  </h2>
                  <p className="text-[#35251D]">
                    <span className="font-medium">Platform:</span>{' '}
                    {activeBooking.onlineDetails?.streamingPlatform || 'Google Meet / Zoom'}
                  </p>
                  <p className="text-[#35251D]">
                    <span className="font-medium">Session Status:</span>{' '}
                    {(activeBooking.onlineDetails?.onlineStatus ?? 'NOT_STARTED').replace(/_/g, ' ')}
                  </p>
                  {activeBooking.onlineDetails?.instructions && (
                    <p className="text-[#4A3B32] leading-relaxed">
                      {activeBooking.onlineDetails.instructions}
                    </p>
                  )}
                  {canViewMeetingLink(user?.role, user?.id, activeBooking) &&
                  isSafeMeetingLink(activeBooking.onlineDetails?.meetingLink) &&
                  activeBooking.onlineDetails?.meetingLink ? (
                    <a
                      href={activeBooking.onlineDetails.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white font-semibold"
                    >
                      Join Live Puja <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <p className="text-indigo-900 bg-white/80 border border-indigo-100 rounded-lg p-2.5">
                      Meeting link will unlock here once your booking is confirmed and scheduled.
                    </p>
                  )}
                </section>
              )}

              {activeBooking.pujaMode === 'OFFLINE' && (
                <section className="bg-[#FFF2E6]/60 border border-[#E87516]/35 rounded-2xl p-5 space-y-2 text-xs">
                  <h2 className="font-display text-lg font-semibold text-[#701F27] inline-flex items-center gap-2">
                    <Landmark className="w-4 h-4 text-[#E87516]" /> Temple Visit Info
                  </h2>
                  <p className="text-[#35251D]">
                    <span className="font-medium">Venue:</span>{' '}
                    {activeBooking.offlineDetails?.locationDetails || activeBooking.devoteeDetails.locationPreference}
                  </p>
                  <p className="text-[#35251D] tabular-nums">
                    <span className="font-medium">Attendees:</span> {activeBooking.devoteeDetails.devoteeCount}
                  </p>
                  <p className="text-[#35251D]">
                    <span className="font-medium">Attendance:</span>{' '}
                    {(activeBooking.offlineDetails?.attendanceStatus ?? 'EXPECTED').replace(/_/g, ' ')}
                  </p>
                  {activeBooking.offlineDetails?.physicalInstructions && (
                    <p className="text-[#4A3B32] leading-relaxed">
                      {activeBooking.offlineDetails.physicalInstructions}
                    </p>
                  )}
                </section>
              )}

              <section className="bg-white border border-[#E8D9C3] rounded-2xl p-5">
                <h2 className="font-display text-lg font-semibold text-[#35251D] mb-3">
                  Activity Log
                </h2>
                <ul className="space-y-3">
                  {[...activeBooking.timeline].reverse().map((item) => (
                    <li key={item.id} className="text-xs border-b border-[#F1E6D4] pb-2.5 last:border-b-0 last:pb-0">
                      <p className="font-semibold text-[#35251D]">
                        {item.status.replace('_', ' ')}
                      </p>
                      <p className="text-[#665045] mt-0.5">{item.remark}</p>
                      <p className="text-[11px] text-[#8B7567] mt-1 tabular-nums">
                        {new Date(item.timestamp).toLocaleString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}
