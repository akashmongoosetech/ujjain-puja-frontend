import { useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, Banknote, CheckCircle2, Info, Landmark, Lock, Video } from 'lucide-react';
import type { BookingWorkflowStatus, DemoPaymentStatus } from '../../auth/authTypes';
import { Seo } from '../../components/common/Seo';
import { BookingStatusBadge, PaymentStatusBadge } from '../../components/dashboard/StatusBadge';
import { PujaModeBadge } from '../../components/puja/PujaModeBadge';
import { useDataStore } from '../../context/DataStoreContext';
import { useAdminAuth } from '../../auth/AdminAuthContext';
import { useAppContext } from '../../context/AppContext';
import { hasPanditScheduleConflict } from '../../utils/validation';
import { formatCurrency } from '../../utils/format';
import {
  canManualMarkPaidByAdmin,
  formatPaymentMethodLabel,
  isPaidStatus,
} from '../../utils/paymentRules';

const STATUS_OPTIONS: BookingWorkflowStatus[] = [
  'PENDING_PAYMENT',
  'PENDING',
  'UNDER_REVIEW',
  'CONFIRMED',
  'PANDIT_ASSIGNED',
  'SCHEDULED',
  'IN_PROGRESS',
  'COMPLETED',
  'REJECTED',
  'CANCELLED',
];

export function AdminBookingDetailPage() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const {
    bookings,
    pandits,
    updateBookingByAdmin,
    markCashReceivedForBooking,
    updateBookingOnlineDetails,
    updateBookingOfflineDetails,
    verifyPaymentByOrderId,
  } = useDataStore();
  const { admin } = useAdminAuth();
  const { showToast } = useAppContext();

  const booking = bookings.find((b) => b.bookingId === bookingId);

  const [status, setStatus] = useState<BookingWorkflowStatus>(booking?.status ?? 'PENDING');
  const [assignedPanditId, setAssignedPanditId] = useState(booking?.assignedPanditId ?? '');
  const [confirmedDate, setConfirmedDate] = useState(
    booking?.confirmedDate ?? booking?.preferredDate ?? ''
  );
  const [confirmedTime, setConfirmedTime] = useState(
    booking?.confirmedTime ?? '08:00 AM'
  );
  const [paymentStatus, setPaymentStatus] = useState<DemoPaymentStatus>(
    booking?.paymentStatus ?? 'DEMO_PENDING'
  );
  const [customerRemarks, setCustomerRemarks] = useState(booking?.customerRemarks ?? '');
  const [internalNotes, setInternalNotes] = useState(booking?.internalNotes ?? '');
  const [timelineRemark, setTimelineRemark] = useState('');

  // Online Puja management state
  const [meetingLink, setMeetingLink] = useState(booking?.onlineDetails?.meetingLink ?? '');
  const [streamingPlatform, setStreamingPlatform] = useState(
    booking?.onlineDetails?.streamingPlatform ?? 'Google Meet'
  );
  const [onlineInstructions, setOnlineInstructions] = useState(
    booking?.onlineDetails?.instructions ?? ''
  );
  const [onlineStatus, setOnlineStatus] = useState<'NOT_STARTED' | 'LINK_SHARED' | 'LIVE' | 'COMPLETED'>(
    booking?.onlineDetails?.onlineStatus ?? 'NOT_STARTED'
  );
  const [onlineError, setOnlineError] = useState('');

  // Offline Puja management state
  const [locationDetails, setLocationDetails] = useState(
    booking?.offlineDetails?.locationDetails ?? booking?.devoteeDetails.locationPreference ?? ''
  );
  const [devoteeCount, setDevoteeCount] = useState(
    booking?.devoteeDetails.devoteeCount ?? 2
  );
  const [attendanceStatus, setAttendanceStatus] = useState<'EXPECTED' | 'CHECKED_IN' | 'ABSENT' | 'COMPLETED'>(
    booking?.offlineDetails?.attendanceStatus ?? 'EXPECTED'
  );
  const [physicalInstructions, setPhysicalInstructions] = useState(
    booking?.offlineDetails?.physicalInstructions ?? ''
  );

  if (!booking) {
    return (
      <div className="bg-white border border-[#E5DDD0] rounded-2xl p-10 text-center space-y-3">
        <h1 className="font-display text-2xl font-bold text-[#35251D]">Booking Not Found</h1>
        <Link to="/admin/bookings" className="text-sm font-semibold text-[#E87516]">
          Return to All Bookings
        </Link>
      </div>
    );
  }

  const conflict = assignedPanditId
    ? hasPanditScheduleConflict(
        bookings,
        assignedPanditId,
        confirmedDate,
        confirmedTime,
        booking.bookingId
      )
    : undefined;

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (conflict) {
      showToast({
        type: 'error',
        title: 'Pandit Schedule Conflict',
        description: `Selected pandit is already assigned to ${conflict.bookingId} at ${confirmedDate} ${confirmedTime}.`,
      });
      return;
    }

    const res = await updateBookingByAdmin(booking.bookingId, {
      status,
      assignedPanditId: assignedPanditId || undefined,
      confirmedDate: confirmedDate || undefined,
      confirmedTime: confirmedTime || undefined,
      paymentStatus,
      customerRemarks,
      internalNotes,
      timelineRemark: timelineRemark.trim() || undefined,
      actorName: admin?.fullName ?? 'Admin',
    });
    if (!res.ok) {
      showToast({
        type: 'error',
        title: 'Update Blocked',
        description: res.error ?? 'Could not update booking due to payment verification rules.',
      });
      return;
    }
    setTimelineRemark('');
    showToast({
      type: 'success',
      title: 'Booking Updated',
      description: `${booking.bookingId} saved and devotee notification sent.`,
    });
  };

  const canMarkCashHere = canManualMarkPaidByAdmin(booking).ok;
  const handleMarkCashReceived = async () => {
    const res = await markCashReceivedForBooking(
      booking.bookingId,
      admin?.fullName ?? 'Admin',
      'Marked received from Booking Detail page'
    );
    if (!res.ok) {
      showToast({
        type: 'error',
        title: 'Action Blocked',
        description: res.error ?? 'Cash receipt cannot be recorded for this booking.',
      });
      return;
    }
    setPaymentStatus('PAID');
    showToast({
      type: 'success',
      title: 'Cash Payment Marked Paid',
      description: `${booking.bookingId} updated to PAID.`,
    });
  };

  const handleVerifyCashfreePayment = async () => {
    if (!booking.latestOrderId) {
      showToast({
        type: 'error',
        title: 'No Payment Order',
        description: `${booking.bookingId} does not have a Cashfree order to verify.`,
      });
      return;
    }
    const res = await verifyPaymentByOrderId(booking.latestOrderId, 'ADMIN');
    if (!res.ok) {
      showToast({
        type: 'error',
        title: 'Verification Failed',
        description: res.error ?? 'Could not verify Cashfree payment.',
      });
      return;
    }
    showToast({
      type: 'success',
      title: 'Cashfree Verification Complete',
      description: `${booking.bookingId} payment status synced with Cashfree.`,
    });
  };

  const handleSaveOnlineDetails = async (e: FormEvent) => {
    e.preventDefault();
    setOnlineError('');
    const result = await updateBookingOnlineDetails(booking.bookingId, {
      meetingLink: meetingLink.trim() || undefined,
      streamingPlatform: streamingPlatform.trim() || undefined,
      instructions: onlineInstructions.trim() || undefined,
      onlineStatus,
      actorName: admin?.fullName ?? 'Admin',
    });
    if (!result.ok) {
      setOnlineError(result.error ?? 'Could not update online puja details.');
      showToast({
        type: 'error',
        title: 'Invalid Online Details',
        description: result.error ?? 'Please enter a valid https:// meeting link.',
      });
      return;
    }
    showToast({
      type: 'success',
      title: 'Online Puja Details Saved',
      description: 'Meeting details and instructions updated.',
    });
  };

  const handleSaveOfflineDetails = async (e: FormEvent) => {
    e.preventDefault();
    const result = await updateBookingOfflineDetails(booking.bookingId, {
      locationDetails: locationDetails.trim(),
      attendanceStatus,
      physicalInstructions: physicalInstructions.trim() || undefined,
      devoteeCount: Math.max(1, Math.min(25, Number(devoteeCount) || 1)),
      actorName: admin?.fullName ?? 'Admin',
    });
    if (!result.ok) {
      showToast({
        type: 'error',
        title: 'Could Not Save Venue Details',
        description: result.error ?? 'Please check the venue details and try again.',
      });
      return;
    }
    showToast({
      type: 'success',
      title: 'Offline Puja Details Saved',
      description: 'Temple location and attendance status updated.',
    });
  };

  return (
    <>
      <Seo
        title={`Manage ${booking.bookingId} | Admin | Ujjain Puja`}
        description="Update booking workflow status, assign pandits, schedule Muhurat timings, and save remarks."
        path={`/admin/bookings/${booking.bookingId}`}
      />

      <div className="space-y-6">
        <Link
          to="/admin/bookings"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#701F27] hover:text-[#E87516]"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Bookings
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#701F27] tabular-nums">{booking.bookingId}</p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D] mt-0.5">
              {booking.pujaName}
            </h1>
            <p className="text-sm text-[#665045] mt-1">
              {booking.packageName} · Devotee: <strong>{booking.userName}</strong>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <PujaModeBadge mode={booking.pujaMode} />
            <BookingStatusBadge status={booking.status} />
            <PaymentStatusBadge status={booking.paymentStatus} />
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Management Column */}
          <div className="lg:col-span-2 space-y-6">
          <form
            onSubmit={handleSave}
            className="bg-white border border-[#E5DDD0] rounded-2xl p-6 space-y-5"
          >
            <h2 className="font-display text-xl font-semibold text-[#35251D]">
              Workflow & Scheduling
            </h2>

            {conflict && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 flex items-start gap-3 text-xs text-rose-900">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <div>
                  <p className="font-semibold">Pandit Schedule Conflict Detected</p>
                  <p className="mt-0.5">
                    This pandit is already booked for <strong>{conflict.bookingId}</strong> ({conflict.pujaName}) on {confirmedDate} at {confirmedTime}. Choose a different pandit or time slot.
                  </p>
                </div>
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="adm-status" className="block text-xs font-medium text-[#35251D] mb-1">
                  Booking Status
                </label>
                <select
                  id="adm-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as BookingWorkflowStatus)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm text-[#35251D]"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt.replace('_', ' ')}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="adm-pay" className="block text-xs font-medium text-[#35251D] mb-1">
                  Payment Status
                </label>
                <select
                  id="adm-pay"
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value as DemoPaymentStatus)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm text-[#35251D]"
                >
                  <option value="PENDING">Pending</option>
                  <option value="PAYMENT_DUE">Payment Due (Cash)</option>
                  <option value="PAID" disabled={!canMarkCashHere && !isPaidStatus(booking.paymentStatus)}>
                    Paid {!canMarkCashHere && !isPaidStatus(booking.paymentStatus) ? '(Cashfree verified only)' : ''}
                  </option>
                  <option value="FAILED">Failed</option>
                  <option value="CANCELLED">Cancelled</option>
                  <option value="REFUNDED">Refunded</option>
                </select>
                {booking.pujaMode === 'ONLINE' && !isPaidStatus(booking.paymentStatus) && (
                  <p className="text-[11px] text-amber-800 mt-1">
                    Online Puja bookings cannot be confirmed or marked PAID manually — Cashfree verification is required.
                  </p>
                )}
              </div>
            </div>

            {canMarkCashHere && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-2.5 text-xs text-amber-950">
                  <Banknote className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                  <div>
                    <p className="font-semibold">Offline Cash Payment Due</p>
                    <p className="mt-0.5">
                      Record receipt of <strong className="tabular-nums">{formatCurrency(booking.amount)}</strong> once collected at the temple desk.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleMarkCashReceived}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Mark Cash Received
                </button>
              </div>
            )}
            {booking.pujaMode === 'ONLINE' && !isPaidStatus(booking.paymentStatus) && booking.latestOrderId && (
              <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-2.5 text-xs text-indigo-950">
                  <Lock className="w-4 h-4 shrink-0 mt-0.5 text-indigo-700" />
                  <div>
                    <p className="font-semibold">Verify Cashfree Payment</p>
                    <p className="mt-0.5">
                      Re-check this online booking&apos;s payment directly against Cashfree. Only a verified PAID result will mark the booking Confirmed.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleVerifyCashfreePayment}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-semibold cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" /> Verify with Cashfree
                </button>
              </div>
            )}

            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="adm-pandit" className="block text-xs font-medium text-[#35251D] mb-1">
                  Assign Pandit
                </label>
                <select
                  id="adm-pandit"
                  value={assignedPanditId}
                  onChange={(e) => setAssignedPanditId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm text-[#35251D]"
                >
                  <option value="">Unassigned</option>
                  {pandits
                    .filter((p) => p.status === 'ACTIVE')
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.availability})
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label htmlFor="adm-date" className="block text-xs font-medium text-[#35251D] mb-1">
                  Confirmed Date
                </label>
                <input
                  id="adm-date"
                  type="date"
                  value={confirmedDate}
                  onChange={(e) => setConfirmedDate(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm text-[#35251D]"
                />
              </div>

              <div>
                <label htmlFor="adm-time" className="block text-xs font-medium text-[#35251D] mb-1">
                  Confirmed Time
                </label>
                <input
                  id="adm-time"
                  type="text"
                  value={confirmedTime}
                  onChange={(e) => setConfirmedTime(e.target.value)}
                  placeholder="e.g., 08:30 AM"
                  className="w-full px-3 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm text-[#35251D]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="adm-cust-rem" className="block text-xs font-medium text-[#35251D] mb-1">
                Public Customer Remarks (visible to Devotee)
              </label>
              <textarea
                id="adm-cust-rem"
                rows={2}
                value={customerRemarks}
                onChange={(e) => setCustomerRemarks(e.target.value)}
                placeholder="Instructions visible in the devotee portal (reporting time, dress code, gate info)..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm text-[#35251D]"
              />
            </div>

            <div className="rounded-xl bg-[#261813]/5 border border-[#D4A64A]/40 p-4">
              <label
                htmlFor="adm-internal"
                className="flex items-center gap-1.5 text-xs font-semibold text-[#701F27] mb-1"
              >
                <Lock className="w-3.5 h-3.5" /> Private Admin Internal Notes (NEVER shown to USER role)
              </label>
              <textarea
                id="adm-internal"
                rows={2}
                value={internalNotes}
                onChange={(e) => setInternalNotes(e.target.value)}
                placeholder="Private coordinator notes, VIP arrangements, or internal checklists..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-white text-sm text-[#35251D]"
              />
            </div>

            <div>
              <label htmlFor="adm-tl-rem" className="block text-xs font-medium text-[#35251D] mb-1">
                Timeline Entry Note (optional)
              </label>
              <input
                id="adm-tl-rem"
                type="text"
                value={timelineRemark}
                onChange={(e) => setTimelineRemark(e.target.value)}
                placeholder="Short summary for the booking history log"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm text-[#35251D]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <span className="text-xs text-[#665045]">
                Saving notifies <strong>{booking.userName}</strong> automatically.
              </span>
              <button
                type="submit"
                disabled={Boolean(conflict)}
                className="px-6 py-2.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
              >
                Save & Notify Devotee
              </button>
            </div>
          </form>

          {/* Mode-Specific Management Panel */}
          {booking.pujaMode === 'ONLINE' && (
            <form
              onSubmit={handleSaveOnlineDetails}
              className="bg-white border border-indigo-200 rounded-2xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-xl font-semibold text-[#35251D] inline-flex items-center gap-2">
                  <Video className="w-5 h-5 text-indigo-700" /> Online Puja Details
                </h2>
                <PujaModeBadge mode="ONLINE" compact />
              </div>

              <p className="text-xs text-[#665045]">
                Meeting links are validated for <strong>https://</strong> only and are automatically hidden from the devotee until this booking is confirmed or scheduled.
              </p>

              {onlineError && (
                <div className="rounded-lg bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-900">
                  {onlineError}
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="adm-online-platform" className="block text-xs font-medium text-[#35251D] mb-1">
                    Streaming Platform
                  </label>
                  <select
                    id="adm-online-platform"
                    value={streamingPlatform}
                    onChange={(e) => setStreamingPlatform(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm text-[#35251D]"
                  >
                    <option value="Google Meet">Google Meet</option>
                    <option value="Zoom">Zoom</option>
                    <option value="YouTube Live">YouTube Live</option>
                    <option value="WhatsApp Video">WhatsApp Video</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="adm-online-status" className="block text-xs font-medium text-[#35251D] mb-1">
                    Online Session Status
                  </label>
                  <select
                    id="adm-online-status"
                    value={onlineStatus}
                    onChange={(e) =>
                      setOnlineStatus(e.target.value as 'NOT_STARTED' | 'LINK_SHARED' | 'LIVE' | 'COMPLETED')
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm text-[#35251D]"
                  >
                    <option value="NOT_STARTED">Not Started</option>
                    <option value="LINK_SHARED">Link Shared</option>
                    <option value="LIVE">Live Now</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="adm-meeting-link" className="block text-xs font-medium text-[#35251D] mb-1">
                  Private Meeting / Live Stream Link (https://)
                </label>
                <input
                  id="adm-meeting-link"
                  type="url"
                  value={meetingLink}
                  onChange={(e) => setMeetingLink(e.target.value)}
                  placeholder="https://meet.google.com/xxx-yyyy-zzz"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm text-[#35251D]"
                />
              </div>

              <div>
                <label htmlFor="adm-online-inst" className="block text-xs font-medium text-[#35251D] mb-1">
                  Online Puja Instructions (visible to devotee)
                </label>
                <textarea
                  id="adm-online-inst"
                  rows={2}
                  value={onlineInstructions}
                  onChange={(e) => setOnlineInstructions(e.target.value)}
                  placeholder="Instructions for joining the live Sankalp, items to keep ready at home..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm text-[#35251D]"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-sm font-semibold cursor-pointer"
                >
                  Save Online Details
                </button>
              </div>
            </form>
          )}

          {booking.pujaMode === 'OFFLINE' && (
            <form
              onSubmit={handleSaveOfflineDetails}
              className="bg-white border border-[#E87516]/35 rounded-2xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-xl font-semibold text-[#35251D] inline-flex items-center gap-2">
                  <Landmark className="w-5 h-5 text-[#E87516]" /> Offline Puja Details
                </h2>
                <PujaModeBadge mode="OFFLINE" compact />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="adm-offline-att" className="block text-xs font-medium text-[#35251D] mb-1">
                    Attendance Status
                  </label>
                  <select
                    id="adm-offline-att"
                    value={attendanceStatus}
                    onChange={(e) =>
                      setAttendanceStatus(e.target.value as 'EXPECTED' | 'CHECKED_IN' | 'ABSENT' | 'COMPLETED')
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm text-[#35251D]"
                  >
                    <option value="EXPECTED">Expected</option>
                    <option value="CHECKED_IN">Checked In</option>
                    <option value="ABSENT">Absent</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="adm-offline-count" className="block text-xs font-medium text-[#35251D] mb-1">
                    Number of Devotees Attending
                  </label>
                  <input
                    id="adm-offline-count"
                    type="number"
                    min={1}
                    max={25}
                    value={devoteeCount}
                    onChange={(e) => setDevoteeCount(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm text-[#35251D] tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="adm-offline-loc" className="block text-xs font-medium text-[#35251D] mb-1">
                  Temple / Designated Puja Location
                </label>
                <input
                  id="adm-offline-loc"
                  required
                  value={locationDetails}
                  onChange={(e) => setLocationDetails(e.target.value)}
                  placeholder="Mangalnath Temple Campus, Ujjain, MP"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm text-[#35251D]"
                />
              </div>

              <div>
                <label htmlFor="adm-offline-inst" className="block text-xs font-medium text-[#35251D] mb-1">
                  Physical Attendance Instructions
                </label>
                <textarea
                  id="adm-offline-inst"
                  rows={2}
                  value={physicalInstructions}
                  onChange={(e) => setPhysicalInstructions(e.target.value)}
                  placeholder="Reporting gate, dress code, parking info, and arrival timing..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm text-[#35251D]"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-sm font-semibold cursor-pointer"
                >
                  Save Offline Details
                </button>
              </div>
            </form>
          )}

          {!booking.pujaMode && (
            <div className="bg-stone-50 border border-stone-200 rounded-2xl p-5 flex items-start gap-3 text-xs text-stone-700">
              <Info className="w-5 h-5 text-stone-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-stone-800">Legacy Booking Record</p>
                <p className="mt-1 leading-relaxed">
                  This booking was created before Online/Offline participation mode selection was introduced. All workflow updates, pandit assignments, and remarks continue to work normally.
                </p>
              </div>
            </div>
          )}
          </div>

          {/* Right Sidebar: Devotee Details + Timeline */}
          <aside className="space-y-5">
            <section className="bg-white border border-[#E5DDD0] rounded-2xl p-5 space-y-3 text-sm">
              <h2 className="font-display text-lg font-semibold text-[#35251D]">Devotee Details</h2>
              <dl className="space-y-2 text-xs">
                <div>
                  <dt className="text-[#665045]">Name</dt>
                  <dd className="font-semibold text-[#35251D]">{booking.devoteeDetails.fullName}</dd>
                </div>
                <div>
                  <dt className="text-[#665045]">Mobile / WhatsApp</dt>
                  <dd className="font-semibold text-[#35251D] tabular-nums">
                    {booking.devoteeDetails.mobile} / {booking.devoteeDetails.whatsapp}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#665045]">Email</dt>
                  <dd className="text-[#35251D] break-all">{booking.devoteeDetails.email}</dd>
                </div>
                <div>
                  <dt className="text-[#665045]">Gotra</dt>
                  <dd className="text-[#35251D]">{booking.devoteeDetails.gotra || 'Not provided'}</dd>
                </div>
                <div>
                  <dt className="text-[#665045]">City / State</dt>
                  <dd className="text-[#35251D]">
                    {booking.devoteeDetails.city}, {booking.devoteeDetails.state} ({booking.devoteeDetails.country})
                  </dd>
                </div>
                <div>
                  <dt className="text-[#665045]">Location / Priest Pref</dt>
                  <dd className="text-[#35251D]">
                    {booking.devoteeDetails.locationPreference} · {booking.devoteeDetails.priestPreference}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#665045]">Puja Mode</dt>
                  <dd className="mt-0.5">
                    <PujaModeBadge mode={booking.pujaMode} compact />
                  </dd>
                </div>
                <div>
                  <dt className="text-[#665045]">Payment Method</dt>
                  <dd className="font-medium text-[#35251D]">
                    {formatPaymentMethodLabel(booking.paymentMethod)}
                  </dd>
                </div>
                {booking.latestOrderId && (
                  <div>
                    <dt className="text-[#665045]">Order ID</dt>
                    <dd className="font-medium text-[#35251D] tabular-nums break-all">{booking.latestOrderId}</dd>
                  </div>
                )}
                {booking.latestPaymentRef && (
                  <div>
                    <dt className="text-[#665045]">Transaction / Cash Ref</dt>
                    <dd className="font-medium text-[#35251D] tabular-nums break-all">{booking.latestPaymentRef}</dd>
                  </div>
                )}
                {booking.cashReceivedByName && (
                  <div>
                    <dt className="text-[#665045]">Cash Collected By</dt>
                    <dd className="text-emerald-800 font-medium">
                      {booking.cashReceivedByName}
                      {booking.cashReceivedAt ? ` (${new Date(booking.cashReceivedAt).toLocaleString('en-IN')})` : ''}
                    </dd>
                  </div>
                )}
                <div>
                  <dt className="text-[#665045]">Total Amount</dt>
                  <dd className="font-bold text-[#701F27] text-sm tabular-nums">
                    {formatCurrency(booking.amount)}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="bg-white border border-[#E5DDD0] rounded-2xl p-5">
              <h2 className="font-display text-lg font-semibold text-[#35251D] mb-3">
                Timeline History
              </h2>
              <ol className="space-y-3 text-xs">
                {[...booking.timeline].reverse().map((t) => (
                  <li key={t.id} className="border-b border-[#F5EFE6] pb-2.5 last:border-b-0">
                    <p className="font-semibold text-[#35251D]">
                      {t.status.replace('_', ' ')} · <span className="text-[#701F27]">{t.actor}</span>
                    </p>
                    <p className="text-[#665045] mt-0.5">{t.remark}</p>
                    <p className="text-[11px] text-[#8B7567] mt-0.5 tabular-nums">
                      {new Date(t.timestamp).toLocaleString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </li>
                ))}
              </ol>
            </section>
          </aside>
        </div>
      </div>
    </>
  );
}
