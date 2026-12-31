import { useMemo } from 'react';
import { Award, Globe, Phone } from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { BookingStatusBadge } from '../../components/dashboard/StatusBadge';
import { useUserAuth } from '../../auth/UserAuthContext';
import { useDataStore } from '../../context/DataStoreContext';
import { sanitizeBookingForUser } from '../../auth/permissionService';

export function UserAssignedPanditsPage() {
  const { user } = useUserAuth();
  const { bookings, pandits } = useDataStore();

  const assignments = useMemo(() => {
    if (!user) return [];
    return bookings
      .filter((b) => b.userId === user.id && Boolean(b.assignedPanditId))
      .map(sanitizeBookingForUser)
      .map((booking) => ({
        booking,
        pandit: pandits.find((p) => p.id === booking.assignedPanditId),
      }))
      .filter((item): item is { booking: typeof item.booking; pandit: NonNullable<typeof item.pandit> } =>
        Boolean(item.pandit)
      );
  }, [bookings, pandits, user]);

  return (
    <>
      <Seo
        title="Assigned Pandits | Ujjain Puja"
        description="View experienced Vedic pandits assigned to your scheduled pujas in Ujjain."
        path="/user/pandits"
      />

      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
            Assigned Pandits
          </h1>
          <p className="text-sm text-[#665045] mt-1">
            Contact and background details for the Vedic scholars assigned to your bookings.
          </p>
        </div>

        {assignments.length === 0 ? (
          <div className="bg-white border border-[#E8D9C3] rounded-2xl p-10 text-center">
            <p className="text-sm text-[#665045]">
              No pandit has been assigned to your bookings yet. Once an administrator confirms your puja, your assigned pandit will appear here.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-5">
            {assignments.map(({ booking, pandit }) => (
              <article
                key={booking.bookingId}
                className="bg-white border border-[#E8D9C3] rounded-2xl p-5 flex flex-col gap-4"
              >
                <div className="flex items-start gap-4">
                  <img
                    src={pandit.avatarUrl}
                    alt={pandit.name}
                    className="w-16 h-16 rounded-xl object-cover border border-[#D4A64A]/60 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="font-display text-lg font-bold text-[#701F27] truncate">
                        {pandit.name}
                      </h2>
                      <BookingStatusBadge status={booking.status} />
                    </div>
                    <p className="text-xs text-[#665045] mt-0.5 tabular-nums">
                      {booking.bookingId} · {booking.pujaName}
                    </p>
                    <p className="text-xs font-medium text-[#35251D] mt-1">
                      Scheduled: {booking.confirmedDate ?? booking.preferredDate} ·{' '}
                      {booking.confirmedTime ?? booking.preferredTime}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-[#665045] leading-relaxed">{pandit.bio}</p>

                <div className="grid sm:grid-cols-2 gap-2.5 text-xs pt-3 border-t border-[#F1E6D4]">
                  <span className="flex items-center gap-2 text-[#35251D]">
                    <Award className="w-4 h-4 text-[#E87516] shrink-0" />
                    {pandit.experienceYears} years experience
                  </span>
                  <span className="flex items-center gap-2 text-[#35251D] tabular-nums">
                    <Phone className="w-4 h-4 text-[#E87516] shrink-0" />
                    {pandit.mobile}
                  </span>
                  <span className="flex items-center gap-2 text-[#35251D] sm:col-span-2">
                    <Globe className="w-4 h-4 text-[#E87516] shrink-0" />
                    Languages: {pandit.languages.join(', ')}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
