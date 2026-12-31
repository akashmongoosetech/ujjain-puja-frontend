import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { useDataStore } from '../../context/DataStoreContext';

export function AdminNotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useDataStore();

  const items = useMemo(
    () =>
      notifications
        .filter((n) => n.recipientRole === 'ADMIN')
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [notifications]
  );

  const unread = items.filter((n) => !n.read).length;

  return (
    <>
      <Seo
        title="Notifications | Admin | Ujjain Puja"
        description="Review new booking alerts and cancellation notices."
        path="/admin/notifications"
      />

      <div className="max-w-3xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
              Admin Notifications
            </h1>
            <p className="text-sm text-[#665045] mt-1 tabular-nums">{unread} unread alert{unread === 1 ? '' : 's'}</p>
          </div>
          {unread > 0 && (
            <button
              type="button"
              onClick={() => markAllNotificationsRead('ADMIN', 'ALL_ADMINS')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-white text-xs font-semibold text-[#701F27] cursor-pointer"
            >
              <CheckCheck className="w-4 h-4" /> Mark all read
            </button>
          )}
        </div>

        <ul className="space-y-3">
          {items.map((n) => (
            <li
              key={n.id}
              className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                n.read ? 'bg-white border-[#E5DDD0]' : 'bg-[#FFF5E8] border-[#E87516]/40'
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                    n.read ? 'bg-[#FBF2E4] text-[#701F27]' : 'bg-[#E87516] text-white'
                  }`}
                >
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#35251D]">{n.title}</p>
                  <p className="text-xs text-[#665045] mt-0.5">{n.message}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {n.bookingId && (
                  <Link
                    to={`/admin/bookings/${encodeURIComponent(n.bookingId)}`}
                    className="px-3 py-1.5 rounded-lg border border-[#E5DDD0] bg-white text-xs font-medium text-[#701F27]"
                  >
                    Open Booking
                  </Link>
                )}
                {!n.read && (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(n.id)}
                    className="px-3 py-1.5 rounded-lg bg-[#701F27] text-white text-xs font-medium cursor-pointer"
                  >
                    Read
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
