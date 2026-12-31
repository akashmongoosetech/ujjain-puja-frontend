import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { useUserAuth } from '../../auth/UserAuthContext';
import { useDataStore } from '../../context/DataStoreContext';

export function UserNotificationsPage() {
  const { user } = useUserAuth();
  const { notifications, markNotificationRead, markAllNotificationsRead } = useDataStore();

  const items = useMemo(() => {
    if (!user) return [];
    return notifications
      .filter((n) => n.recipientRole === 'USER' && n.recipientId === user.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [notifications, user]);

  const unreadCount = items.filter((n) => !n.read).length;

  return (
    <>
      <Seo
        title="Notifications | Ujjain Puja"
        description="Read booking confirmations, pandit assignment alerts, and schedule updates."
        path="/user/notifications"
      />

      <div className="space-y-5 max-w-3xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
              Notifications
            </h1>
            <p className="text-sm text-[#665045] mt-1 tabular-nums">
              {unreadCount} unread update{unreadCount === 1 ? '' : 's'}
            </p>
          </div>
          {unreadCount > 0 && user && (
            <button
              type="button"
              onClick={() => markAllNotificationsRead('USER', user.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E8D9C3] bg-white hover:bg-[#FFF9F0] text-xs font-semibold text-[#701F27] cursor-pointer"
            >
              <CheckCheck className="w-4 h-4" /> Mark all as read
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="bg-white border border-[#E8D9C3] rounded-2xl p-10 text-center text-sm text-[#665045]">
            You have no notifications yet.
          </div>
        ) : (
          <ul className="space-y-3">
            {items.map((n) => (
              <li
                key={n.id}
                className={`rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  n.read ? 'bg-white border-[#E8D9C3]' : 'bg-[#FFF5E8] border-[#E87516]/40'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                      n.read ? 'bg-[#FBF2E4] text-[#701F27]' : 'bg-[#E87516] text-white'
                    }`}
                  >
                    <Bell className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#35251D]">{n.title}</p>
                    <p className="text-xs text-[#665045] mt-1 leading-relaxed">{n.message}</p>
                    <p className="text-[11px] text-[#8B7567] mt-1.5 tabular-nums">
                      {new Date(n.createdAt).toLocaleString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {n.bookingId && (
                    <Link
                      to={`/user/booking-tracking?id=${encodeURIComponent(n.bookingId)}`}
                      className="px-3 py-1.5 rounded-lg border border-[#E8D9C3] bg-white text-xs font-medium text-[#701F27] hover:bg-[#FFF9F0]"
                    >
                      Track
                    </Link>
                  )}
                  {!n.read && (
                    <button
                      type="button"
                      onClick={() => markNotificationRead(n.id)}
                      className="px-3 py-1.5 rounded-lg bg-[#701F27] text-white text-xs font-medium hover:bg-[#54151B] cursor-pointer"
                    >
                      Mark Read
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
