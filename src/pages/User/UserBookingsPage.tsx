import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Banknote, ExternalLink, Eye, Landmark, Loader2, RefreshCw, Search, Video, X } from 'lucide-react';
import type { BookingWorkflowStatus, ManagedBooking } from '../../auth/authTypes';
import { Seo } from '../../components/common/Seo';
import { BookingStatusBadge, PaymentStatusBadge } from '../../components/dashboard/StatusBadge';
import { PujaModeBadge } from '../../components/puja/PujaModeBadge';
import { ConfirmModal } from '../../components/dashboard/ConfirmModal';
import { DataTablePagination } from '../../components/dashboard/DataTablePagination';
import { useUserAuth } from '../../auth/UserAuthContext';
import { useDataStore } from '../../context/DataStoreContext';
import { useAppContext } from '../../context/AppContext';
import { canCancelOwnBooking, sanitizeBookingForUser } from '../../auth/permissionService';
import { formatCurrency } from '../../utils/format';
import { canViewMeetingLink, isSafeMeetingLink } from '../../utils/pujaMode';
import { paymentApi } from '../../services/poojanApi';
import { openCashfreeCheckout } from '../../services/cashfreeCheckout';
import { FRONTEND_URL } from '../../config/urls';
import {
  canShowRetryPayment,
  formatPaymentMethodLabel,
  isCashMethod,
} from '../../utils/paymentRules';

const STATUS_FILTERS: Array<{ value: 'ALL' | BookingWorkflowStatus; label: string }> = [
  { value: 'ALL', label: 'All' },
  { value: 'PENDING_PAYMENT', label: 'Pending Payment' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'UNDER_REVIEW', label: 'Under Review' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'PANDIT_ASSIGNED', label: 'Pandit Assigned' },
  { value: 'SCHEDULED', label: 'Scheduled' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

type PublicBooking = Omit<ManagedBooking, 'internalNotes'>;

export function UserBookingsPage() {
  const { user } = useUserAuth();
  const { bookings, pandits, requestCancelBookingByUser, upsertBookingFromServer } = useDataStore();
  const { showToast } = useAppContext();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | BookingWorkflowStatus>('ALL');
  const [page, setPage] = useState(1);
  const [selectedBooking, setSelectedBooking] = useState<PublicBooking | null>(null);
  const [cancelTarget, setCancelTarget] = useState<PublicBooking | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [retryingBookingId, setRetryingBookingId] = useState<string | null>(null);

  const pageSize = 8;

  // Strictly scoped to authenticated session user and stripped of internalNotes
  const ownedBookings = useMemo<PublicBooking[]>(() => {
    if (!user) return [];
    return bookings
      .filter((b) => b.userId === user.id)
      .map(sanitizeBookingForUser)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [bookings, user]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ownedBookings.filter((b) => {
      if (statusFilter !== 'ALL' && b.status !== statusFilter) return false;
      if (!q) return true;
      return (
        b.bookingId.toLowerCase().includes(q) ||
        b.pujaName.toLowerCase().includes(q) ||
        b.packageName.toLowerCase().includes(q)
      );
    });
  }, [ownedBookings, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleConfirmCancel = () => {
    if (!cancelTarget || !user) return;
    const ok = requestCancelBookingByUser(cancelTarget.bookingId, user.id, cancelReason);
    if (ok) {
      showToast({
        type: 'info',
        title: 'Booking Cancelled',
        description: `${cancelTarget.bookingId} has been marked as cancelled.`,
      });
    } else {
      showToast({
        type: 'error',
        title: 'Action Blocked',
        description: 'You can only cancel your own eligible bookings.',
      });
    }
    setCancelTarget(null);
    setCancelReason('');
    setSelectedBooking(null);
  };

  const handlePayNow = async (booking: PublicBooking) => {
    if (retryingBookingId) return;
    setRetryingBookingId(booking.bookingId);
    try {
      const gw = await paymentApi.probeAvailability();
      if (!gw.online || !gw.configured) {
        showToast({
          type: 'error',
          title: 'Cashfree Backend Unavailable',
          description: !gw.online
            ? 'Payment API is offline in this preview. Start /backend with Cashfree Sandbox credentials to pay online.'
            : 'CASHFREE_APP_ID and CASHFREE_SECRET_KEY must be configured on the backend to pay online.',
        });
        return;
      }
      const returnUrl = `${window.location.origin}/book-puja?payment_order_id={order_id}`;
      const orderRes = await paymentApi.createOrder(booking.bookingId, returnUrl);
      const { orderId, paymentSessionId, checkoutMode } = orderRes.data;
      const checkout = await openCashfreeCheckout({ paymentSessionId, checkoutMode });
      if (checkout.outcome === 'REDIRECTED') return;
      const verifyRes = await paymentApi.verifyOrder(orderId, 'USER');
      if (verifyRes.data.booking) {
        upsertBookingFromServer(verifyRes.data.booking);
      }
      if (verifyRes.data.verified) {
        showToast({
          type: 'success',
          title: 'Payment Verified',
          description: `Booking ${booking.bookingId} is now confirmed.`,
        });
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
      setRetryingBookingId(null);
    }
  };

  return (
    <>
      <Seo
        title="My Bookings | Ujjain Puja"
        description="Manage your own puja bookings, check pandit assignments, and request cancellations."
        path="/user/bookings"
      />

      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
              My Bookings
            </h1>
            <p className="text-sm text-[#665045] mt-1">
              Showing only bookings owned by your authenticated devotee account.
            </p>
          </div>
          <Link
            to="/book-puja"
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-sm font-semibold whitespace-nowrap"
          >
            + New Puja Booking
          </Link>
        </div>

        {/* Filters */}
        <div className="bg-white border border-[#E8D9C3] rounded-2xl p-4 space-y-3">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-[#665045] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by Booking ID or Puja name..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] text-sm text-[#35251D] focus:outline-none focus:ring-2 focus:ring-[#E87516]/40"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {STATUS_FILTERS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  setStatusFilter(opt.value);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  statusFilter === opt.value
                    ? 'bg-[#701F27] text-white border-[#701F27]'
                    : 'bg-white text-[#35251D] border-[#E8D9C3] hover:bg-[#FFF9F0]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="bg-white border border-[#E8D9C3] rounded-2xl p-4 sm:p-5">
          {pageItems.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-[#665045]">No bookings match your current filter.</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-[13px] text-left">
                  <thead>
                    <tr className="border-b border-[#E8D9C3] text-xs text-[#665045]">
                      <th className="py-2.5 pr-3 font-medium">Booking</th>
                      <th className="py-2.5 pr-3 font-medium">Puja & Package</th>
                      <th className="py-2.5 pr-3 font-medium">Date / Slot</th>
                      <th className="py-2.5 pr-3 font-medium">Pandit</th>
                      <th className="py-2.5 pr-3 font-medium">Amount</th>
                      <th className="py-2.5 pr-3 font-medium">Payment</th>
                      <th className="py-2.5 pr-3 font-medium">Status</th>
                      <th className="py-2.5 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1E6D4]">
                    {pageItems.map((booking) => {
                      const pandit = booking.assignedPanditId
                        ? pandits.find((p) => p.id === booking.assignedPanditId)
                        : undefined;
                      const allowCancel = user
                        ? canCancelOwnBooking(user.role, user.id, booking)
                        : false;
                      const showPayNow = canShowRetryPayment(booking);
                      return (
                        <tr key={booking.bookingId} className="align-top">
                          <td className="py-3 pr-3 whitespace-nowrap space-y-1">
                            <p className="font-semibold text-[#701F27] tabular-nums">{booking.bookingId}</p>
                            <PujaModeBadge mode={booking.pujaMode} compact />
                          </td>
                          <td className="py-3 pr-3 max-w-[165px]">
                            <p className="font-medium text-[#35251D] leading-snug">{booking.pujaName}</p>
                            <p className="text-xs text-[#665045]">{booking.packageName}</p>
                          </td>
                          <td className="py-3 pr-3 whitespace-nowrap text-xs">
                            <p className="text-[#35251D] font-medium tabular-nums">
                              {booking.confirmedDate ?? booking.preferredDate}
                            </p>
                            <p className="text-[#665045]">
                              {booking.confirmedTime ?? booking.preferredTime}
                            </p>
                          </td>
                          <td className="py-3 pr-3 text-xs text-[#35251D] max-w-[110px]">
                            {pandit ? pandit.name : <span className="text-[#665045]">Unassigned</span>}
                          </td>
                          <td className="py-3 pr-3 font-semibold text-[#35251D] whitespace-nowrap tabular-nums">
                            {formatCurrency(booking.amount)}
                          </td>
                          <td className="py-3 pr-3 whitespace-nowrap space-y-1">
                            <PaymentStatusBadge status={booking.paymentStatus} />
                            <p className="text-[11px] text-[#665045]">
                              {formatPaymentMethodLabel(booking.paymentMethod)}
                            </p>
                          </td>
                          <td className="py-3 pr-3 whitespace-nowrap">
                            <BookingStatusBadge status={booking.status} />
                          </td>
                          <td className="py-3 text-right">
                            <div className="flex flex-wrap items-center justify-end gap-1.5">
                              {showPayNow && (
                                <button
                                  type="button"
                                  disabled={retryingBookingId === booking.bookingId}
                                  onClick={() => handlePayNow(booking)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] disabled:opacity-60 text-xs font-semibold text-white whitespace-nowrap cursor-pointer"
                                >
                                  {retryingBookingId === booking.bookingId ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  ) : (
                                    <RefreshCw className="w-3.5 h-3.5" />
                                  )}
                                  Pay Now
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => setSelectedBooking(booking)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] hover:bg-[#FBF2E4] text-xs font-medium text-[#35251D] whitespace-nowrap cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" /> View
                              </button>
                              {allowCancel && (
                                <button
                                  type="button"
                                  onClick={() => setCancelTarget(booking)}
                                  className="inline-flex items-center px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-xs font-medium text-rose-800 whitespace-nowrap cursor-pointer"
                                >
                                  Cancel
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <DataTablePagination
                page={safePage}
                totalPages={totalPages}
                totalItems={filtered.length}
                onPageChange={setPage}
              />
            </>
          )}
        </div>
      </div>

      {/* View Details Modal (public fields only — internalNotes is never present) */}
      {selectedBooking && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Booking ${selectedBooking.bookingId}`}
          className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4"
          onClick={() => setSelectedBooking(null)}
        >
          <div
            className="bg-white border border-[#E8D9C3] rounded-2xl shadow-2xl max-w-xl w-full max-h-[88vh] overflow-y-auto p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E8D9C3] pb-4">
              <div>
                <p className="text-xs font-semibold text-[#701F27] tabular-nums">
                  {selectedBooking.bookingId}
                </p>
                <h2 className="font-display text-2xl font-bold text-[#35251D] mt-0.5">
                  {selectedBooking.pujaName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                aria-label="Close modal"
                className="p-1.5 text-[#665045] hover:text-[#35251D] rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <PujaModeBadge mode={selectedBooking.pujaMode} />
              <BookingStatusBadge status={selectedBooking.status} />
              <PaymentStatusBadge status={selectedBooking.paymentStatus} />
            </div>

            <dl className="grid sm:grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-xs text-[#665045]">Package</dt>
                <dd className="font-medium text-[#35251D]">{selectedBooking.packageName}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#665045]">Total (Demo)</dt>
                <dd className="font-semibold text-[#701F27] tabular-nums">
                  {formatCurrency(selectedBooking.amount)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#665045]">Confirmed Date</dt>
                <dd className="font-medium text-[#35251D] tabular-nums">
                  {selectedBooking.confirmedDate ?? 'Awaiting confirmation'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#665045]">Confirmed Timing</dt>
                <dd className="font-medium text-[#35251D]">
                  {selectedBooking.confirmedTime ?? selectedBooking.preferredTime}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#665045]">Devotee Name</dt>
                <dd className="font-medium text-[#35251D]">{selectedBooking.devoteeDetails.fullName}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#665045]">Gotra</dt>
                <dd className="font-medium text-[#35251D]">
                  {selectedBooking.devoteeDetails.gotra || 'Not provided'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#665045]">Location Preference</dt>
                <dd className="font-medium text-[#35251D]">
                  {selectedBooking.devoteeDetails.locationPreference}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#665045]">Payment Method</dt>
                <dd className="font-medium text-[#35251D]">
                  {formatPaymentMethodLabel(selectedBooking.paymentMethod)}
                </dd>
              </div>
              {selectedBooking.latestOrderId && (
                <div>
                  <dt className="text-xs text-[#665045]">Order ID</dt>
                  <dd className="font-medium text-[#35251D] tabular-nums text-xs break-all">
                    {selectedBooking.latestOrderId}
                  </dd>
                </div>
              )}
              {selectedBooking.latestPaymentRef && (
                <div>
                  <dt className="text-xs text-[#665045]">Transaction Reference</dt>
                  <dd className="font-medium text-[#35251D] tabular-nums text-xs break-all">
                    {selectedBooking.latestPaymentRef}
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-xs text-[#665045]">Assigned Pandit</dt>
                <dd className="font-medium text-[#35251D]">
                  {selectedBooking.assignedPanditId
                    ? pandits.find((p) => p.id === selectedBooking.assignedPanditId)?.name ?? 'Assigned'
                    : 'Not yet assigned'}
                </dd>
              </div>
            </dl>

            {selectedBooking.pujaMode === 'OFFLINE' &&
              isCashMethod(selectedBooking.paymentMethod) &&
              selectedBooking.paymentStatus === 'PAYMENT_DUE' && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-950 flex items-start gap-2.5">
                  <Banknote className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                  <div>
                    <p className="font-semibold">Cash Payment Due at Venue</p>
                    <p className="mt-0.5">
                      Please pay <strong className="tabular-nums">{formatCurrency(selectedBooking.amount)}</strong> in cash at the designated temple desk.
                    </p>
                  </div>
                </div>
              )}

            {canShowRetryPayment(selectedBooking) && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-xs text-rose-950 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold">Online Payment Pending</p>
                  <p className="mt-0.5">Complete Cashfree payment to confirm this booking.</p>
                </div>
                <button
                  type="button"
                  disabled={retryingBookingId === selectedBooking.bookingId}
                  onClick={() => handlePayNow(selectedBooking)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white font-semibold cursor-pointer"
                >
                  {retryingBookingId === selectedBooking.bookingId ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="w-3.5 h-3.5" />
                  )}
                  Pay / Retry Now
                </button>
              </div>
            )}

            {/* Mode-Specific Participation Details */}
            {selectedBooking.pujaMode === 'ONLINE' && (
              <div className="rounded-xl bg-indigo-50/60 border border-indigo-200 p-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-indigo-900 inline-flex items-center gap-1.5">
                    <Video className="w-4 h-4" /> Online Puja Participation
                  </p>
                  <span className="font-medium text-indigo-800">
                    {(selectedBooking.onlineDetails?.onlineStatus ?? 'NOT_STARTED').replace(/_/g, ' ')}
                  </span>
                </div>
                <p className="text-[#35251D]">
                  <span className="font-medium">Platform:</span>{' '}
                  {selectedBooking.onlineDetails?.streamingPlatform || 'Google Meet / Zoom'}
                </p>
                {selectedBooking.onlineDetails?.instructions && (
                  <p className="text-[#4A3B32] leading-relaxed">
                    {selectedBooking.onlineDetails.instructions}
                  </p>
                )}
                {canViewMeetingLink(user?.role, user?.id, selectedBooking) &&
                isSafeMeetingLink(selectedBooking.onlineDetails?.meetingLink) &&
                selectedBooking.onlineDetails?.meetingLink ? (
                  <a
                    href={selectedBooking.onlineDetails.meetingLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white font-semibold"
                  >
                    Join Online Puja <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <p className="rounded-lg bg-white/80 border border-indigo-100 px-3 py-2 text-indigo-900">
                    Your private video meeting link will appear here once your booking is confirmed and scheduled by our Ujjain coordinator.
                  </p>
                )}
              </div>
            )}

            {selectedBooking.pujaMode === 'OFFLINE' && (
              <div className="rounded-xl bg-[#FFF2E6]/60 border border-[#E87516]/35 p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-[#701F27] inline-flex items-center gap-1.5">
                    <Landmark className="w-4 h-4 text-[#E87516]" /> Offline Temple Visit Details
                  </p>
                  <span className="font-medium text-[#9A4707]">
                    {(selectedBooking.offlineDetails?.attendanceStatus ?? 'EXPECTED').replace(/_/g, ' ')}
                  </span>
                </div>
                <p className="text-[#35251D]">
                  <span className="font-medium">Venue:</span>{' '}
                  {selectedBooking.offlineDetails?.locationDetails || selectedBooking.devoteeDetails.locationPreference}
                </p>
                <p className="text-[#35251D] tabular-nums">
                  <span className="font-medium">Attendees:</span> {selectedBooking.devoteeDetails.devoteeCount}
                </p>
                {selectedBooking.offlineDetails?.physicalInstructions && (
                  <p className="text-[#4A3B32] leading-relaxed">
                    {selectedBooking.offlineDetails.physicalInstructions}
                  </p>
                )}
              </div>
            )}

            {!selectedBooking.pujaMode && (
              <div className="rounded-xl bg-stone-50 border border-stone-200 p-3.5 text-xs text-stone-700">
                This is an earlier (legacy) booking recorded before Online/Offline selection was introduced. Venue details are shown in Location Preference above.
              </div>
            )}

            {selectedBooking.customerRemarks && (
              <div className="rounded-xl bg-[#FFF9F0] border border-[#E8D9C3] p-4 text-sm">
                <p className="text-xs font-semibold text-[#701F27] mb-1">Coordinator Remarks</p>
                <p className="text-[#35251D]">{selectedBooking.customerRemarks}</p>
              </div>
            )}

            <div className="pt-2 border-t border-[#E8D9C3] flex items-center justify-between gap-3">
              <Link
                to={`/user/booking-tracking?id=${encodeURIComponent(selectedBooking.bookingId)}`}
                className="text-sm font-semibold text-[#E87516] hover:text-[#701F27]"
              >
                Open Full Tracking Timeline
              </Link>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="px-4 py-2 rounded-lg bg-[#701F27] text-white text-sm font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      <ConfirmModal
        open={Boolean(cancelTarget)}
        title="Request Booking Cancellation"
        description={`Are you sure you want to cancel booking ${cancelTarget?.bookingId ?? ''} (${cancelTarget?.pujaName ?? ''})?`}
        confirmLabel="Confirm Cancellation"
        danger
        onClose={() => {
          setCancelTarget(null);
          setCancelReason('');
        }}
        onConfirm={handleConfirmCancel}
      >
        <label className="block text-xs font-medium text-[#35251D] mb-1" htmlFor="cancel-reason">
          Cancellation Reason (optional)
        </label>
        <textarea
          id="cancel-reason"
          rows={3}
          value={cancelReason}
          onChange={(e) => setCancelReason(e.target.value)}
          placeholder="Let our Ujjain coordinator know why you are cancelling..."
          className="w-full px-3 py-2 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] text-sm text-[#35251D] focus:outline-none focus:ring-2 focus:ring-[#E87516]/40"
        />
      </ConfirmModal>
    </>
  );
}
