import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Clock,
  ExternalLink,
  Landmark,
  Sparkles,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { BookingStatusBadge } from '../../components/dashboard/StatusBadge';
import { PujaModeBadge } from '../../components/puja/PujaModeBadge';
import { useUserAuth } from '../../auth/UserAuthContext';
import { useDataStore } from '../../context/DataStoreContext';
import { sanitizeBookingForUser } from '../../auth/permissionService';
import { formatCurrency } from '../../utils/format';
import { canViewMeetingLink, isSafeMeetingLink } from '../../utils/pujaMode';

export function UserDashboardPage() {
  const { user } = useUserAuth();
  const { bookings, notifications } = useDataStore();

  const myBookings = useMemo(() => {
    if (!user) return [];
    return bookings
      .filter((b) => b.userId === user.id)
      .map(sanitizeBookingForUser)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [bookings, user]);

  const myNotifications = useMemo(() => {
    if (!user) return [];
    return notifications
      .filter((n) => n.recipientRole === 'USER' && n.recipientId === user.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 4);
  }, [notifications, user]);

  const stats = useMemo(() => {
    const total = myBookings.length;
    const pending = myBookings.filter((b) => b.status === 'PENDING' || b.status === 'UNDER_REVIEW').length;
    const confirmed = myBookings.filter((b) =>
      ['CONFIRMED', 'PANDIT_ASSIGNED', 'SCHEDULED', 'IN_PROGRESS'].includes(b.status)
    ).length;
    const upcoming = myBookings.filter((b) =>
      ['PENDING', 'UNDER_REVIEW', 'CONFIRMED', 'PANDIT_ASSIGNED', 'SCHEDULED', 'IN_PROGRESS'].includes(b.status)
    ).length;
    const completed = myBookings.filter((b) => b.status === 'COMPLETED').length;
    const cancelled = myBookings.filter((b) => b.status === 'CANCELLED' || b.status === 'REJECTED').length;
    return { total, pending, confirmed, upcoming, completed, cancelled };
  }, [myBookings]);

  const nextUpcoming = myBookings.find((b) =>
    ['SCHEDULED', 'PANDIT_ASSIGNED', 'CONFIRMED', 'IN_PROGRESS'].includes(b.status)
  ) ?? myBookings.find((b) => b.status === 'PENDING' || b.status === 'UNDER_REVIEW');

  const kpiCards = [
    { label: 'Total Bookings', value: stats.total, icon: Calendar, tone: 'text-[#701F27] bg-[#FBF2E4]' },
    { label: 'Pending Review', value: stats.pending, icon: Clock, tone: 'text-amber-800 bg-amber-50' },
    { label: 'Confirmed', value: stats.confirmed, icon: CheckCircle2, tone: 'text-emerald-800 bg-emerald-50' },
    { label: 'Upcoming', value: stats.upcoming, icon: Sparkles, tone: 'text-[#E87516] bg-[#FFF2E6]' },
    { label: 'Completed', value: stats.completed, icon: UserCheck, tone: 'text-teal-800 bg-teal-50' },
    { label: 'Cancelled', value: stats.cancelled, icon: XCircle, tone: 'text-stone-700 bg-stone-100' },
  ];

  return (
    <>
      <Seo
        title="Devotee Dashboard | Ujjain Puja"
        description="View your sacred puja bookings, confirmed Muhurat timings, and live booking updates."
        path="/user/dashboard"
      />

      <div className="space-y-6">
        {/* Welcome Banner */}
        <section className="rounded-2xl bg-[#701F27] text-white p-6 sm:p-8 relative overflow-hidden">
          <div className="temple-lattice absolute inset-0 opacity-20 pointer-events-none" />
          <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[#F3E4BE]">
                Jai Shri Mahakal
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">
                Welcome, {user?.firstName} {user?.lastName}
              </h1>
              <p className="text-sm text-white/80 mt-1.5 max-w-xl">
                Track your Ujjain puja requests, view confirmed Muhurat timings, and follow live booking status updates.
              </p>
            </div>
            <Link
              to="/book-puja"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#E87516] hover:bg-[#C8600D] text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors"
            >
              <CalendarPlus className="w-4 h-4" />
              Book a Puja
            </Link>
          </div>
        </section>

        {/* 6 KPI Cards */}
        <section className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="bg-white border border-[#E8D9C3] rounded-xl p-4 flex flex-col justify-between"
              >
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${card.tone}`}>
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="mt-3">
                  <p className="font-display text-2xl font-bold text-[#35251D] tabular-nums">
                    {card.value}
                  </p>
                  <p className="text-xs text-[#665045] mt-0.5">{card.label}</p>
                </div>
              </div>
            );
          })}
        </section>

        {/* Main Split Grid */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Upcoming Puja Card */}
          <div className="lg:col-span-2 space-y-6">
            <section className="bg-white border border-[#E8D9C3] rounded-2xl p-5 sm:p-6">
              <div className="flex items-center justify-between gap-4 mb-4">
                <h2 className="font-display text-xl font-semibold text-[#35251D]">
                  Upcoming Puja Spotlight
                </h2>
                {nextUpcoming && (
                  <Link
                    to={`/user/booking-tracking?id=${encodeURIComponent(nextUpcoming.bookingId)}`}
                    className="text-xs font-semibold text-[#701F27] hover:text-[#E87516] inline-flex items-center gap-1"
                  >
                    Track Status <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>

              {nextUpcoming ? (
                <div className="rounded-xl bg-[#FFF9F0] border border-[#E8D9C3] p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-[#665045] tabular-nums">
                        {nextUpcoming.bookingId} · {nextUpcoming.packageName}
                      </p>
                      <h3 className="font-display text-xl font-bold text-[#701F27] mt-0.5">
                        {nextUpcoming.pujaName}
                      </h3>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <PujaModeBadge mode={nextUpcoming.pujaMode} compact />
                      <BookingStatusBadge status={nextUpcoming.status} />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-3 text-sm pt-2 border-t border-[#E8D9C3]">
                    <div>
                      <p className="text-xs text-[#665045]">
                        {nextUpcoming.confirmedDate ? 'Confirmed Date' : 'Preferred Date'}
                      </p>
                      <p className="font-semibold text-[#35251D] tabular-nums mt-0.5">
                        {nextUpcoming.confirmedDate ?? nextUpcoming.preferredDate}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#665045]">
                        {nextUpcoming.confirmedTime ? 'Confirmed Timing' : 'Preferred Slot'}
                      </p>
                      <p className="font-semibold text-[#35251D] mt-0.5">
                        {nextUpcoming.confirmedTime ?? nextUpcoming.preferredTime}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#665045]">Booking Status</p>
                      <div className="mt-1">
                        <BookingStatusBadge status={nextUpcoming.status} />
                      </div>
                    </div>
                  </div>

                  {nextUpcoming.pujaMode === 'ONLINE' &&
                    canViewMeetingLink(user?.role, user?.id, nextUpcoming) &&
                    isSafeMeetingLink(nextUpcoming.onlineDetails?.meetingLink) &&
                    nextUpcoming.onlineDetails?.meetingLink && (
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-indigo-50 border border-indigo-200 px-3.5 py-2.5 text-xs">
                        <span className="text-indigo-900 font-medium">
                          Online Session Ready ({nextUpcoming.onlineDetails.streamingPlatform || 'Live Video'})
                        </span>
                        <a
                          href={nextUpcoming.onlineDetails.meetingLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-indigo-800 hover:underline"
                        >
                          Join Session <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    )}

                  {nextUpcoming.pujaMode === 'OFFLINE' && (
                    <div className="flex items-center gap-2 rounded-lg bg-white border border-[#E8D9C3] px-3.5 py-2 text-xs text-[#35251D]">
                      <Landmark className="w-3.5 h-3.5 text-[#E87516] shrink-0" />
                      <span>
                        <strong>Venue:</strong>{' '}
                        {nextUpcoming.offlineDetails?.locationDetails || nextUpcoming.devoteeDetails.locationPreference}
                      </span>
                    </div>
                  )}

                  {nextUpcoming.customerRemarks && (
                    <div className="rounded-lg bg-white border border-[#E8D9C3] px-3.5 py-2.5 text-xs text-[#35251D]">
                      <span className="font-semibold text-[#701F27]">Coordinator Note: </span>
                      {nextUpcoming.customerRemarks}
                    </div>
                  )}

                  {/* Latest timeline excerpt */}
                  {nextUpcoming.timeline.length > 0 && (
                    <div className="pt-2 border-t border-[#E8D9C3]">
                      <p className="text-xs font-semibold text-[#665045] mb-2">Recent Status Updates</p>
                      <ol className="space-y-2">
                        {nextUpcoming.timeline.slice(-3).reverse().map((step) => (
                          <li key={step.id} className="flex items-start justify-between gap-3 text-xs">
                            <span className="text-[#35251D]">
                              <span className="font-semibold">{step.status.replace('_', ' ')}:</span>{' '}
                              {step.remark}
                            </span>
                            <span className="text-[#665045] whitespace-nowrap tabular-nums shrink-0">
                              {new Date(step.timestamp).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                              })}
                            </span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8 bg-[#FFF9F0] border border-dashed border-[#D9C6AA] rounded-xl">
                  <p className="text-sm text-[#665045]">You have no upcoming pujas scheduled yet.</p>
                  <Link
                    to="/pujas"
                    className="inline-flex items-center gap-1.5 mt-3 text-sm font-semibold text-[#E87516] hover:text-[#701F27]"
                  >
                    Explore Ujjain Pujas <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              )}
            </section>

            {/* Recent Bookings Table */}
            <section className="bg-white border border-[#E8D9C3] rounded-2xl p-5 sm:p-6">
              <div className="flex items-center justify-between gap-4 mb-4">
                <h2 className="font-display text-xl font-semibold text-[#35251D]">
                  Recent Bookings
                </h2>
                <Link
                  to="/user/bookings"
                  className="text-xs font-semibold text-[#701F27] hover:text-[#E87516]"
                >
                  View All ({myBookings.length})
                </Link>
              </div>
              {myBookings.length === 0 ? (
                <p className="text-sm text-[#665045] py-4">No bookings submitted yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead>
                      <tr className="border-b border-[#E8D9C3] text-xs text-[#665045]">
                        <th className="py-2.5 pr-4 font-medium">Booking ID</th>
                        <th className="py-2.5 pr-4 font-medium">Puja</th>
                        <th className="py-2.5 pr-4 font-medium">Mode</th>
                        <th className="py-2.5 pr-4 font-medium">Date</th>
                        <th className="py-2.5 pr-4 font-medium">Amount</th>
                        <th className="py-2.5 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F1E6D4]">
                      {myBookings.slice(0, 5).map((b) => (
                        <tr key={b.bookingId}>
                          <td className="py-3 pr-4 font-semibold text-[#701F27] whitespace-nowrap tabular-nums">
                            {b.bookingId}
                          </td>
                          <td className="py-3 pr-4 text-[#35251D]">{b.pujaName}</td>
                          <td className="py-3 pr-4 whitespace-nowrap">
                            <PujaModeBadge mode={b.pujaMode} compact />
                          </td>
                          <td className="py-3 pr-4 text-[#665045] whitespace-nowrap tabular-nums">
                            {b.confirmedDate ?? b.preferredDate}
                          </td>
                          <td className="py-3 pr-4 text-[#35251D] whitespace-nowrap tabular-nums">
                            {formatCurrency(b.amount)}
                          </td>
                          <td className="py-3">
                            <BookingStatusBadge status={b.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>

          {/* Right Column: Profile Summary + Notifications */}
          <div className="space-y-6">
            <section className="bg-white border border-[#E8D9C3] rounded-2xl p-5">
              <h2 className="font-display text-lg font-semibold text-[#35251D] mb-3">
                Profile Summary
              </h2>
              <div className="space-y-2 text-sm">
                <div>
                  <p className="text-xs text-[#665045]">Devotee Name</p>
                  <p className="font-medium text-[#35251D]">
                    {user?.firstName} {user?.lastName}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#665045]">Email</p>
                  <p className="font-medium text-[#35251D] break-all">{user?.email}</p>
                </div>
                <div>
                  <p className="text-xs text-[#665045]">Mobile</p>
                  <p className="font-medium text-[#35251D] tabular-nums">{user?.mobile}</p>
                </div>
                <div>
                  <p className="text-xs text-[#665045]">Address</p>
                  <p className="text-[#35251D] text-xs leading-relaxed">{user?.address}</p>
                </div>
              </div>
              <Link
                to="/user/profile"
                className="mt-4 inline-flex items-center justify-center w-full py-2 rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] hover:bg-[#FBF2E4] text-xs font-semibold text-[#701F27]"
              >
                Update Profile
              </Link>
            </section>

            <section className="bg-white border border-[#E8D9C3] rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display text-lg font-semibold text-[#35251D] inline-flex items-center gap-2">
                  <Bell className="w-4 h-4 text-[#E87516]" /> Notifications
                </h2>
                <Link
                  to="/user/notifications"
                  className="text-xs font-semibold text-[#701F27] hover:text-[#E87516]"
                >
                  All
                </Link>
              </div>
              {myNotifications.length === 0 ? (
                <p className="text-xs text-[#665045]">No recent notifications.</p>
              ) : (
                <ul className="space-y-3">
                  {myNotifications.map((n) => (
                    <li
                      key={n.id}
                      className={`p-3 rounded-xl border text-xs ${
                        n.read
                          ? 'bg-white border-[#F1E6D4]'
                          : 'bg-[#FFF9F0] border-[#E8D9C3]'
                      }`}
                    >
                      <p className="font-semibold text-[#35251D]">{n.title}</p>
                      <p className="text-[#665045] mt-1 leading-relaxed">{n.message}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
