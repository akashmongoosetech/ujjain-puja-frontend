import { Bell, ArrowRight } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useCallback, useEffect, useState } from 'react';
import type { AppNotification } from '../../auth/authTypes';
import { notificationApi } from '../../services/poojanApi';
import {
  connectSocket,
  disconnectSocket,
  getSocket,
  onNotificationNew,
  onUnreadCount,
  onNotificationRead,
  onAllNotificationsRead,
} from '../../services/socketClient';

interface AlertNotificationBellProps {
  role: 'USER' | 'ADMIN';
  recipientId: string;
}

export function AlertNotificationBell({ role, recipientId }: AlertNotificationBellProps) {
  const [unreadCount, setUnreadCount] = useState(0);
  const [isConnected, setIsConnected] = useState(false);
  const [alerts, setAlerts] = useState<AppNotification[]>([]);
  const [panelOpen, setPanelOpen] = useState(false);

  // Fetch unread count and recent alerts
  const fetchAlerts = useCallback(async () => {
    try {
      const [listRes, countRes] = await Promise.all([
        notificationApi.list(role),
        notificationApi.getUnreadCount(role),
      ]);
      setUnreadCount(countRes.data?.count ?? 0);
      setAlerts((listRes.data || []).slice(0, 5).map((n: any) => ({
        id: n.id || n._id,
        recipientRole: n.recipientRole,
        recipientId: n.recipientId,
        title: n.title,
        message: n.message,
        category: n.category || 'GENERAL',
        type: n.type || 'INFO',
        bookingId: n.bookingId,
        read: Boolean(n.read),
        createdAt: n.createdAt,
      })));
    } catch {
      // Silent failure; alerts are not critical
    }
  }, [role]);

  // Mark a single alert as read
  const markRead = useCallback(async (id: string) => {
    try {
      await notificationApi.markRead(id, role);
      setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, read: true } : a)));
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch {
      // Silent failure
    }
  }, [role]);

  const markAllRead = useCallback(async () => {
    try {
      await notificationApi.markAllRead(role);
      setAlerts((prev) => prev.map((a) => ({ ...a, read: true })));
      setUnreadCount(0);
    } catch {
      // Silent failure
    }
  }, [role]);

  const refresh = useCallback(() => {
    void fetchAlerts();
  }, [fetchAlerts]);

  // Socket.IO real-time integration
  useEffect(() => {
    connectSocket('');

    const unsubNew = onNotificationNew((notification: any) => {
      setAlerts((prev) => {
        const exists = prev.find((n) => n.id === notification.id);
        if (exists) return prev;
        return [
          {
            id: notification.id,
            recipientRole: notification.recipientRole,
            recipientId: notification.recipientId,
            title: notification.title,
            message: notification.message,
            category: notification.category || 'GENERAL',
            type: notification.type || 'INFO',
            bookingId: notification.bookingId,
            read: Boolean(notification.read),
            createdAt: notification.createdAt,
          },
          ...prev,
        ].slice(0, 5);
      });
      setUnreadCount((prev) => prev + 1);
    });

    const unsubCount = onUnreadCount((data) => {
      setUnreadCount(data.count);
    });

    const unsubRead = onNotificationRead((data) => {
      setAlerts((prev) => prev.map((a) => (a.id === data.id ? { ...a, read: true } : a)));
    });

    const unsubAllRead = onAllNotificationsRead(() => {
      setAlerts((prev) => prev.map((a) => ({ ...a, read: true })));
      setUnreadCount(0);
    });

    setIsConnected(Boolean(getSocket()?.connected));

    return () => {
      unsubNew();
      unsubCount();
      unsubRead();
      unsubAllRead();
      disconnectSocket();
    };
  }, [role, recipientId]);

  // Initial fetch
  useEffect(() => {
    void fetchAlerts();
  }, [fetchAlerts]);

  const badgeText = unreadCount > 99 ? '99+' : String(unreadCount);

  return (
    <div className="relative">
      {/* Prominent alert bell at top */}
      <button
        type="button"
        onClick={() => setPanelOpen(!panelOpen)}
        aria-label={`Alert notifications - ${unreadCount} unread`}
        title={unreadCount > 0 ? `${unreadCount} unread alert notifications` : 'Alert Notifications'}
        className="relative p-2.5 rounded-lg text-[#701F27] hover:bg-[#FBF2E4] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E87516] border border-transparent hover:border-[#E8D9C3] active:scale-95"
      >
        <div className="relative flex items-center justify-center">
          <Bell className="w-6 h-6 shrink-0" aria-hidden="true" />
          {unreadCount > 0 && (
            <span className="absolute top-0 right-0 w-5 h-5 bg-[#E87516] text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-[#FFF9F0] shadow-sm z-10 animate-pulse">
              {badgeText}
            </span>
          )}
          {isConnected ? (
            <span className="absolute bottom-0 right-0 w-1.5 h-1.5 bg-[#15803d] rounded-full border-2 border-[#FFF9F0]" />
          ) : (
            <span className="absolute bottom-0 right-0 w-1.5 h-1.5 bg-[#9a836d] rounded-full border-2 border-[#FFF9F0]" />
          )}
        </div>
      </button>

      {/* Alert panel dropdown */}
      <AnimatePresence>
        {panelOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute right-0 mt-3 w-80 bg-white border border-[#E8D9C3] rounded-lg shadow-xl z-50"
          >
            <div className="px-4 py-3 border-b border-[#E8D9C3] flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#35251D]">Alert Notifications</h3>
              <div className="flex items-center gap-1">
                <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${
                  unreadCount > 0 ? 'bg-[#E87516]/10 text-[#E87516]' : 'bg-[#15803d]/10 text-[#15803d]'
                }`}>
                  {unreadCount > 0 ? `${unreadCount} Unread` : 'All Read'}
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="text-xs text-[#E87516] hover:text-[#701F27] font-medium"
                  >
                    Mark all read
                  </button>
                )}
              </div>
            </div>

            <div className="max-h-[360px] overflow-y-auto">
              {alerts.length === 0 ? (
                <div className="p-6 text-center">
                  <Bell className="w-8 h-8 text-[#9a836d] mx-auto mb-2" />
                  <p className="text-sm text-[#665045]">No alert notifications.</p>
                </div>
              ) : (
                <div className="divide-y divide-[#E8D9C3]">
                  {alerts.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => {
                        if (!a.read) void markRead(a.id);
                        setPanelOpen(false);
                      }}
                      className={`w-full flex items-start gap-3 p-3 text-left border-b border-[#E8D9C3]/50 transition-colors hover:bg-[#FBF2E4] ${
                        a.read ? 'bg-[#FAFAF9]/50 text-[#665045]' : 'bg-white text-[#35251D]'
                      }`}
                    >
                      <div className="p-1.5 rounded bg-[#E87516]/10 text-[#E87516] shrink-0">
                        <Bell className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold leading-tight truncate">{a.title}</p>
                        <p className="text-xs text-[#665045] mt-0.5 line-clamp-1">{a.message}</p>
                        <span className="text-[10px] uppercase tracking-wider text-[#9a836d] mt-1 block">
                          {new Date(a.createdAt).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      {!a.read && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#E87516] shrink-0" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="px-4 py-3 border-t border-[#E8D9C3]">
              <Link
                to={role === 'ADMIN' ? '/admin/notifications' : '/user/notifications'}
                className="w-full flex items-center justify-between px-3 py-2 text-sm text-[#E87516] hover:bg-[#FBF2E4] rounded-lg"
              >
                <span>View All Alerts</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
