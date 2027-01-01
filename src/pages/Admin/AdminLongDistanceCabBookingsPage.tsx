import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  MessageCircle,
  Phone,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { useAppContext } from '../../context/AppContext';
import { HUB_CITY_OPTIONS } from '../../data/travelContent';
import { longDistanceCabApi } from '../../services/travelApi';
import { buildWhatsAppUrl } from '../../config/business';
import {
  CAB_PREFERENCE_LABELS,
  TRAVEL_ALLOWED_TRANSITIONS,
  formatPickupTime12h,
  formatTravelApiError,
  formatTravelDate,
  formatTravelDateTime,
  getTravelStatusLabel,
  getTravelStatusTone,
} from '../../utils/travelRules';
import type {
  AdminLongDistanceCabBookingRecord,
  TravelBookingStatus,
  TravelSummaryMetrics,
} from '../../types/travel';

const EMPTY_SUMMARY: TravelSummaryMetrics = {
  total: 0,
  pending: 0,
  contacted: 0,
  confirmed: 0,
  completed: 0,
  cancelled: 0,
};

export function AdminLongDistanceCabBookingsPage() {
  const { showToast } = useAppContext();

  const [items, setItems] = useState<AdminLongDistanceCabBookingRecord[]>([]);
  const [summary, setSummary] = useState<TravelSummaryMetrics>(EMPTY_SUMMARY);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [pickupFilter, setPickupFilter] = useState('ALL');
  const [dropFilter, setDropFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [dateFilter, setDateFilter] = useState('');

  const [activeBooking, setActiveBooking] = useState<AdminLongDistanceCabBookingRecord | null>(null);
  const [nextStatus, setNextStatus] = useState<TravelBookingStatus>('CONTACTED');
  const [statusNote, setStatusNote] = useState('');
  const [notesDraft, setNotesDraft] = useState('');
  const [savingStatus, setSavingStatus] = useState(false);
  const [savingNotes, setSavingNotes] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<AdminLongDistanceCabBookingRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadList = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await longDistanceCabApi.listAdminBookings({
        search,
        pickupCity: pickupFilter,
        dropCity: dropFilter,
        bookingStatus: statusFilter,
        journeyDate: dateFilter,
        page,
        limit: 20,
      });
      setItems(res.data ?? []);
      setSummary(res.meta?.summary ?? EMPTY_SUMMARY);
      setTotalPages(res.meta?.totalPages ?? 1);
    } catch (err) {
      setError(formatTravelApiError(err, 'Unable to load long-distance cab bookings.'));
    } finally {
      setLoading(false);
    }
  }, [search, pickupFilter, dropFilter, statusFilter, dateFilter, page]);

  useEffect(() => {
    void loadList();
  }, [loadList]);

  const openManage = (record: AdminLongDistanceCabBookingRecord) => {
    setActiveBooking(record);
    const allowed = TRAVEL_ALLOWED_TRANSITIONS[record.bookingStatus];
    setNextStatus(allowed[0] ?? record.bookingStatus);
    setStatusNote('');
    setNotesDraft(record.adminNotes || '');
  };

  const handleUpdateStatus = async () => {
    if (!activeBooking) return;
    setSavingStatus(true);
    try {
      const res = await longDistanceCabApi.updateStatus(activeBooking.id, nextStatus, statusNote);
      if (res.data) {
        setActiveBooking(res.data);
        setStatusNote('');
        const allowed = TRAVEL_ALLOWED_TRANSITIONS[res.data.bookingStatus];
        setNextStatus(allowed[0] ?? res.data.bookingStatus);
      }
      showToast({
        type: 'success',
        title: 'Status updated',
        description: `${activeBooking.bookingReference} marked ${nextStatus}.`,
      });
      await loadList();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Update failed',
        description: formatTravelApiError(err, 'Could not update booking status.'),
      });
    } finally {
      setSavingStatus(false);
    }
  };

  const handleSaveNotes = async () => {
    if (!activeBooking) return;
    setSavingNotes(true);
    try {
      const res = await longDistanceCabApi.updateNotes(activeBooking.id, notesDraft);
      if (res.data) setActiveBooking(res.data);
      showToast({ type: 'success', title: 'Internal notes saved' });
      await loadList();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Save failed',
        description: formatTravelApiError(err, 'Could not save internal notes.'),
      });
    } finally {
      setSavingNotes(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await longDistanceCabApi.deleteBooking(pendingDelete.id);
      showToast({
        type: 'info',
        title: 'Booking deleted',
        description: `${pendingDelete.bookingReference} removed.`,
      });
      if (activeBooking?.id === pendingDelete.id) setActiveBooking(null);
      setPendingDelete(null);
      await loadList();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Delete failed',
        description: formatTravelApiError(err, 'Could not delete booking.'),
      });
    } finally {
      setDeleting(false);
    }
  };

  const allowedTargets = activeBooking
    ? TRAVEL_ALLOWED_TRANSITIONS[activeBooking.bookingStatus]
    : [];

  return (
    <>
      <Seo
        title="Long-Distance Cab Bookings | Admin"
        description="Manage long-distance intercity cab booking requests, routes, status updates, and private admin notes."
        canonicalPath="/admin/cab-bookings"
      />

      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
            Long-Distance Cab Bookings
          </h1>
          <p className="text-sm text-[#665045] mt-1">
            Review intercity cab requests between Ujjain, Indore, Nalkheda, Omkareshwar, and custom destinations.
          </p>
        </div>

        {/* KPI Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {[
            { label: 'Total Requests', value: summary.total },
            { label: 'Pending', value: summary.pending },
            { label: 'Contacted', value: summary.contacted },
            { label: 'Confirmed', value: summary.confirmed },
            { label: 'Completed', value: summary.completed },
          ].map((kpi) => (
            <div key={kpi.label} className="bg-white border border-[#E8D9C3] rounded-xl p-4">
              <p className="text-xs text-[#665045]">{kpi.label}</p>
              <p className="font-display text-2xl font-bold text-[#35251D] tabular-nums mt-1">
                {kpi.value}
              </p>
            </div>
          ))}
        </div>

        {/* Search & Filters */}
        <div className="bg-white border border-[#E8D9C3] rounded-xl p-4 space-y-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPage(1);
              setSearch(searchInput.trim());
            }}
            className="flex flex-col sm:flex-row gap-2.5"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#665045] absolute left-3 top-3 pointer-events-none" aria-hidden="true" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by customer name, mobile number, reference, or city..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E8D9C3] text-sm focus:outline-none focus:ring-2 focus:ring-[#E87516]/40"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-sm font-semibold whitespace-nowrap cursor-pointer"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => void loadList()}
              aria-label="Refresh list"
              className="inline-flex items-center justify-center w-10 h-9 rounded-lg border border-[#E8D9C3] hover:bg-[#FBF2E4] cursor-pointer"
            >
              <RefreshCw className="w-4 h-4 text-[#35251D]" aria-hidden="true" />
            </button>
          </form>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <select
              value={pickupFilter}
              onChange={(e) => {
                setPickupFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 rounded-lg border border-[#E8D9C3] text-sm bg-white"
            >
              <option value="ALL">All Pickup Cities</option>
              {HUB_CITY_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={dropFilter}
              onChange={(e) => {
                setDropFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 rounded-lg border border-[#E8D9C3] text-sm bg-white"
            >
              <option value="ALL">All Drop Cities</option>
              {HUB_CITY_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 rounded-lg border border-[#E8D9C3] text-sm bg-white"
            >
              <option value="ALL">All Booking Statuses</option>
              {(['PENDING', 'CONTACTED', 'CONFIRMED', 'COMPLETED', 'CANCELLED'] as TravelBookingStatus[]).map(
                (st) => (
                  <option key={st} value={st}>
                    {getTravelStatusLabel(st)}
                  </option>
                )
              )}
            </select>

            <input
              type="date"
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by journey date"
              className="px-3 py-2 rounded-lg border border-[#E8D9C3] text-sm bg-white"
            />
          </div>
        </div>

        {loading && (
          <div className="bg-white border border-[#E8D9C3] rounded-2xl p-12 flex items-center justify-center gap-3 text-sm text-[#665045]">
            <Loader2 className="w-5 h-5 animate-spin text-[#E87516]" aria-hidden="true" />
            Loading long-distance cab bookings...
          </div>
        )}

        {!loading && error && (
          <div className="bg-white border border-[#E8D9C3] rounded-2xl p-10 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-[#701F27] mx-auto" aria-hidden="true" />
            <p className="text-sm text-[#701F27]">{error}</p>
            <button
              type="button"
              onClick={() => void loadList()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#701F27] text-white text-xs font-semibold cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              Retry
            </button>
          </div>
        )}

        {!loading && !error && (
          <div className="bg-white border border-[#E8D9C3] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm min-w-[980px]">
                <thead className="bg-[#FBF2E4] border-b border-[#E8D9C3] text-xs font-semibold text-[#665045]">
                  <tr>
                    <th className="px-4 py-3">Reference</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Pickup → Drop</th>
                    <th className="px-4 py-3">Journey Date</th>
                    <th className="px-4 py-3">Return</th>
                    <th className="px-4 py-3">Pax</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Submitted</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8D9C3]">
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="px-4 py-12 text-center text-sm text-[#665045]">
                        No long-distance cab booking requests match your filters.
                      </td>
                    </tr>
                  ) : (
                    items.map((row) => (
                      <tr key={row.id} className="hover:bg-[#FFF9F0]/60">
                        <td className="px-4 py-3 font-mono text-xs font-bold text-[#701F27] whitespace-nowrap">
                          {row.bookingReference}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-[#35251D]">{row.fullName}</p>
                          <p className="text-xs text-[#665045] tabular-nums">{row.mobileNumber}</p>
                        </td>
                        <td className="px-4 py-3 text-xs font-semibold text-[#35251D] whitespace-nowrap">
                          {row.pickupCity} → {row.dropCity}
                        </td>
                        <td className="px-4 py-3 text-xs text-[#35251D] whitespace-nowrap tabular-nums">
                          {formatTravelDate(row.journeyDate)}
                          <br />
                          <span className="text-[#665045]">{formatPickupTime12h(row.pickupTime)}</span>
                        </td>
                        <td className="px-4 py-3 text-xs text-[#4F3B31] whitespace-nowrap">
                          {row.returnJourneyRequired
                            ? `Yes · ${formatTravelDate(row.returnDate)}`
                            : 'No'}
                        </td>
                        <td className="px-4 py-3 text-xs text-[#35251D] tabular-nums">
                          {row.passengerCount}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded-md border text-[11px] font-semibold ${getTravelStatusTone(row.bookingStatus)}`}
                          >
                            {getTravelStatusLabel(row.bookingStatus)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-[#665045] whitespace-nowrap tabular-nums">
                          {formatTravelDateTime(row.createdAt)}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openManage(row)}
                              className="px-3 py-1.5 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-xs font-semibold cursor-pointer"
                            >
                              Manage
                            </button>
                            <button
                              type="button"
                              onClick={() => setPendingDelete(row)}
                              aria-label={`Delete ${row.bookingReference}`}
                              className="p-1.5 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="px-4 py-3 border-t border-[#E8D9C3] flex items-center justify-between text-xs text-[#665045]">
                <span>
                  Page {page} of {totalPages}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="px-3 py-1 rounded border border-[#E8D9C3] disabled:opacity-40 cursor-pointer"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="px-3 py-1 rounded border border-[#E8D9C3] disabled:opacity-40 cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Manage Cab Booking Modal */}
      {activeBooking && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Manage long-distance cab booking"
        >
          <div className="bg-white rounded-2xl border border-[#E8D9C3] max-w-2xl w-full p-6 space-y-5 max-h-[92vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3 border-b border-[#E8D9C3] pb-3">
              <div>
                <p className="font-mono text-sm font-bold text-[#701F27]">
                  {activeBooking.bookingReference}
                </p>
                <h2 className="font-display text-2xl font-bold text-[#35251D]">
                  {activeBooking.pickupCity} → {activeBooking.dropCity}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveBooking(null)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-lg hover:bg-[#FBF2E4] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-[#665045]">Customer</p>
                <p className="font-semibold text-[#35251D]">{activeBooking.fullName}</p>
                <p className="text-xs text-[#665045]">{activeBooking.email}</p>
                <p className="text-xs text-[#35251D] tabular-nums">{activeBooking.mobileNumber}</p>
              </div>
              <div className="flex flex-wrap items-start gap-2">
                <a
                  href={`tel:${activeBooking.mobileNumber}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-xs font-semibold"
                >
                  <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                  Call Customer
                </a>
                <a
                  href={buildWhatsAppUrl(
                    `Namaste ${activeBooking.fullName}, regarding your Cab request ${activeBooking.bookingReference} (${activeBooking.pickupCity} to ${activeBooking.dropCity}).`,
                    `91${activeBooking.mobileNumber.replace(/[^\d]/g, '').slice(-10)}`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-xs font-semibold"
                >
                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  WhatsApp
                </a>
              </div>
              <div>
                <p className="text-xs text-[#665045]">Exact Pickup Address</p>
                <p className="text-[#35251D]">{activeBooking.pickupAddress}</p>
              </div>
              <div>
                <p className="text-xs text-[#665045]">Exact Drop Address</p>
                <p className="text-[#35251D]">{activeBooking.dropAddress}</p>
              </div>
              <div>
                <p className="text-xs text-[#665045]">Journey Schedule</p>
                <p className="text-[#35251D] tabular-nums">
                  {formatTravelDate(activeBooking.journeyDate)} at{' '}
                  {formatPickupTime12h(activeBooking.pickupTime)} ({activeBooking.passengerCount} pax)
                </p>
              </div>
              <div>
                <p className="text-xs text-[#665045]">Return Journey / Cab Type</p>
                <p className="text-[#35251D]">
                  {activeBooking.returnJourneyRequired
                    ? `Return ${formatTravelDate(activeBooking.returnDate)}`
                    : 'One-way'}{' '}
                  · {CAB_PREFERENCE_LABELS[activeBooking.cabPreference]}
                </p>
              </div>
              {activeBooking.luggageDetails && (
                <div>
                  <p className="text-xs text-[#665045]">Luggage</p>
                  <p className="text-[#35251D]">{activeBooking.luggageDetails}</p>
                </div>
              )}
              <div>
                <p className="text-xs text-[#665045]">Preferred Contact</p>
                <p className="text-[#35251D] font-medium">{activeBooking.preferredContactMethod}</p>
              </div>
              {activeBooking.additionalRequirements && (
                <div className="sm:col-span-2">
                  <p className="text-xs text-[#665045]">Customer Requirements</p>
                  <p className="text-[#35251D] whitespace-pre-wrap">
                    {activeBooking.additionalRequirements}
                  </p>
                </div>
              )}
            </div>

            {/* Status Updater */}
            <div className="border-t border-[#E8D9C3] pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-[#35251D]">Update Status</h3>
                <span
                  className={`inline-flex px-2.5 py-0.5 rounded-md border text-xs font-semibold ${getTravelStatusTone(activeBooking.bookingStatus)}`}
                >
                  Current: {getTravelStatusLabel(activeBooking.bookingStatus)}
                </span>
              </div>
              {allowedTargets.length === 0 ? (
                <p className="text-xs text-[#665045]">
                  This booking is in a terminal status and cannot transition further.
                </p>
              ) : (
                <div className="grid sm:grid-cols-3 gap-2.5">
                  <select
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value as TravelBookingStatus)}
                    className="px-3 py-2 rounded-lg border border-[#E8D9C3] text-sm bg-white"
                  >
                    {allowedTargets.map((st) => (
                      <option key={st} value={st}>
                        {getTravelStatusLabel(st)}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    placeholder="Optional status note"
                    className="px-3 py-2 rounded-lg border border-[#E8D9C3] text-sm"
                  />
                  <button
                    type="button"
                    disabled={savingStatus}
                    onClick={() => void handleUpdateStatus()}
                    className="px-4 py-2 rounded-lg bg-[#701F27] hover:bg-[#54151B] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
                  >
                    {savingStatus ? 'Updating...' : 'Update Status'}
                  </button>
                </div>
              )}
            </div>

            {/* Private Admin Notes */}
            <div className="border-t border-[#E8D9C3] pt-4 space-y-2">
              <label htmlFor="cab-admin-notes" className="font-display text-lg font-bold text-[#35251D] block">
                Internal Admin Notes (Private)
              </label>
              <p className="text-xs text-[#665045]">Never visible to customers or public APIs.</p>
              <textarea
                id="cab-admin-notes"
                rows={3}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                placeholder="Vehicle number, driver assignment, fare discussion notes..."
                className="w-full px-3 py-2 rounded-lg border border-[#E8D9C3] text-sm"
              />
              <button
                type="button"
                disabled={savingNotes}
                onClick={() => void handleSaveNotes()}
                className="px-4 py-2 rounded-lg bg-[#E87516] hover:bg-[#C8600D] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
              >
                {savingNotes ? 'Saving...' : 'Save Internal Notes'}
              </button>
            </div>

            {/* Status History Timeline */}
            {activeBooking.statusHistory?.length > 0 && (
              <div className="border-t border-[#E8D9C3] pt-4 space-y-2">
                <h3 className="font-display text-lg font-bold text-[#35251D]">Status History</h3>
                <ul className="space-y-2 text-xs">
                  {activeBooking.statusHistory.map((h, i) => (
                    <li key={`${h.updatedAt}-${i}`} className="bg-[#FAF4E9] rounded-lg px-3 py-2">
                      <span className="font-semibold text-[#35251D]">
                        {h.oldStatus ? `${h.oldStatus} → ` : ''}
                        {h.newStatus}
                      </span>{' '}
                      <span className="text-[#665045]">
                        by {h.changedByName || 'Admin'} · {formatTravelDateTime(h.updatedAt)}
                      </span>
                      {h.note && <p className="text-[#4F3B31] mt-0.5">{h.note}</p>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {pendingDelete && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm delete cab booking"
        >
          <div className="bg-white rounded-2xl border border-[#E8D9C3] max-w-md w-full p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#35251D]">Delete Cab Booking?</h2>
            <p className="text-sm text-[#665045]">
              Permanently remove cab request{' '}
              <strong className="font-mono text-[#701F27]">{pendingDelete.bookingReference}</strong>{' '}
              ({pendingDelete.pickupCity} → {pendingDelete.dropCity})? This cannot be undone.
            </p>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="px-4 py-2 rounded-lg border border-[#E8D9C3] text-sm font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="px-4 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
              >
                {deleting ? 'Deleting...' : 'Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
