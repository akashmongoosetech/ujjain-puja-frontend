import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays } from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { BookingStatusBadge } from '../../components/dashboard/StatusBadge';
import { useDataStore } from '../../context/DataStoreContext';

export function AdminCalendarPage() {
  const { bookings, pandits } = useDataStore();

  const groupedByDate = useMemo(() => {
    const map = new Map<string, typeof bookings>();
    bookings
      .filter((b) => !['CANCELLED', 'REJECTED'].includes(b.status))
      .forEach((b) => {
        const key = b.confirmedDate ?? b.preferredDate;
        const list = map.get(key) ?? [];
        list.push(b);
        map.set(key, list);
      });
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [bookings]);

  return (
    <>
      <Seo
        title="Calendar & Scheduling | Admin | Ujjain Puja"
        description="View date-grouped Ujjain puja schedules and pandit assignments."
        path="/admin/calendar"
      />

      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
            Calendar & Scheduling
          </h1>
          <p className="text-sm text-[#665045] mt-1">
            Date-wise view of upcoming rituals and pandit allocations across Ujjain.
          </p>
        </div>

        <div className="space-y-4">
          {groupedByDate.map(([date, list]) => (
            <section
              key={date}
              className="bg-white border border-[#E5DDD0] rounded-2xl overflow-hidden"
            >
              <div className="px-5 py-3 bg-[#FAF7F2] border-b border-[#EFE6D8] flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-display text-lg font-semibold text-[#701F27] tabular-nums">
                  <CalendarDays className="w-4 h-4 text-[#E87516]" /> {date}
                </span>
                <span className="text-xs font-medium text-[#665045] tabular-nums">
                  {list.length} ritual{list.length === 1 ? '' : 's'}
                </span>
              </div>
              <div className="divide-y divide-[#F5EFE6]">
                {list.map((b) => {
                  const pandit = b.assignedPanditId
                    ? pandits.find((p) => p.id === b.assignedPanditId)
                    : undefined;
                  return (
                    <div
                      key={b.bookingId}
                      className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-4"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#35251D]">
                          {b.pujaName}{' '}
                          <span className="text-xs font-normal text-[#665045] tabular-nums">
                            ({b.bookingId})
                          </span>
                        </p>
                        <p className="text-xs text-[#665045] mt-0.5">
                          {b.userName} · Slot: {b.confirmedTime ?? b.preferredTime} · Pandit:{' '}
                          <strong className="text-[#35251D]">
                            {pandit ? pandit.name : 'Unassigned'}
                          </strong>
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <BookingStatusBadge status={b.status} />
                        <Link
                          to={`/admin/bookings/${encodeURIComponent(b.bookingId)}`}
                          className="text-xs font-semibold text-[#E87516] hover:text-[#701F27]"
                        >
                          Edit Schedule
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
