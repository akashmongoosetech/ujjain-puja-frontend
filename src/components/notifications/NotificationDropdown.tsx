import { Bell, X, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useCallback, useEffect, useState } from 'react';
import type { AppNotification } from '../../auth/authTypes';
import { notificationApi } from '../../services/poojanApi';
import { NotificationItem } from './NotificationItem';

interface NotificationDropdownProps {
  notifications: AppNotification[];
  unreadCount: number;
  isLoading: boolean;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onOpenChange: (open: boolean) => void;
  role: 'USER' | 'ADMIN';
  recipientId: string;
}

export function NotificationDropdown({
  notifications,
  unreadCount,
  isLoading,
  onMarkRead,
  onMarkAllRead,
  onOpenChange,
  role,
  recipientId,
}: NotificationDropdownProps) {
  const [open, setOpen] = useState(false);

  const handleMarkAllRead = async () => {
    onMarkAllRead();
    setOpen(false);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label="Notifications"
        className="relative p-2 rounded-lg text-[#35251D] hover:bg-[#FBF2E4] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E87516] border border-transparent hover:border-[#E8D9C3]"
      >
        <Bell className="w-5 h-5 shrink-0" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-[#E87516] rounded-full border-2 border-[#FFF9F0]" />
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute right-0 mt-2 w-80 bg-white border border-[#E8D9C3] rounded-lg shadow-xl z-50"
          >
            <div className="px-4 py-3 border-b border-[#E8D9C3] flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#35251D]">Notifications</h3>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="text-xs text-[#E87516] hover:text-[#701F27] font-medium"
                >
                  Mark all as read
                </button>
              )}
            </div>

            <div className="max-h-[400px] overflow-y-auto">
              {isLoading ? (
                <div className="p-4 text-center text-[#665045] text-sm">Loading...</div>
              ) : notifications.length === 0 ? (
                <div className="p-6 text-center">
                  <Bell className="w-8 h-8 text-[#9a836d] mx-auto mb-2" />
                  <p className="text-sm text-[#665045]">No notifications yet.</p>
                </div>
              ) : (
                <div className="divide-y divide-[#E8D9C3]">
                  {notifications.map((n) => (
                    <NotificationItem
                      key={n.id}
                      notification={n}
                      onMarkRead={onMarkRead}
                      onClick={() => {
                        setOpen(false);
                        onOpenChange(false);
                      }}
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="px-4 py-3 border-t border-[#E8D9C3]">
              <Link
                to={role === 'ADMIN' ? '/admin/notifications' : '/user/notifications'}
                className="w-full flex items-center justify-between px-3 py-2 text-sm text-[#E87516] hover:bg-[#FBF2E4] rounded-lg"
              >
                <span>View all notifications</span>
                <ChevronRight className="w-3 h-3" />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
