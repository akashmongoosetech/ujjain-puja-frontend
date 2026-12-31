import { useCallback, useEffect, useState } from 'react';
import { useUserAuth } from '../auth/UserAuthContext';
import { useAdminAuth } from '../auth/AdminAuthContext';
import { notificationApi } from '../services/poojanApi';
import {
  connectSocket,
  disconnectSocket,
  getSocket,
  onNotificationNew,
  onUnreadCount,
  onNotificationRead,
  onAllNotificationsRead,
} from '../services/socketClient';
import type { AppNotification } from '../auth/authTypes';

interface UseNotificationsReturn {
  notifications: AppNotification[];
  unreadCount: number;
  isLoading: boolean;
  markRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
  refresh: () => Promise<void>;
  isConnected: boolean;
}

export function useNotifications(): UseNotificationsReturn {
  const { user, isAuthenticated: isUserAuth } = useUserAuth();
  const { admin, isAuthenticated: isAdminAuth } = useAdminAuth();

  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const role = isAdminAuth ? ('ADMIN' as const) : isUserAuth ? ('USER' as const) : null;
  const recipientId = role === 'ADMIN' ? admin?.id ?? 'ALL_ADMINS' : user?.id ?? 'ALL_ADMINS';
  const isAuthenticated = Boolean(isAdminAuth || isUserAuth);

  const fetchNotifications = useCallback(async () => {
    if (!role || !isAuthenticated) return;
    try {
      setIsLoading(true);
      const [listRes, countRes] = await Promise.all([
        notificationApi.list(role),
        notificationApi.getUnreadCount(role),
      ]);
      setNotifications((listRes.data || []).map((n: any) => ({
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
      setUnreadCount(countRes.data?.count ?? 0);
    } catch {
      // Silent failure; notifications are not critical
    } finally {
      setIsLoading(false);
    }
  }, [role, isAuthenticated]);

  const markRead = useCallback(async (id: string) => {
    if (!role) return;
    try {
      await notificationApi.markRead(id, role);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch {
      // Silent failure
    }
  }, [role]);

  const markAllRead = useCallback(async (): Promise<void> => {
    if (!role) return;
    try {
      await notificationApi.markAllRead(role);
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch {
      // Silent failure
    }
  }, [role]);

  const refresh = useCallback(async () => {
    await fetchNotifications();
  }, [fetchNotifications]);

  // Socket.IO real-time integration
  useEffect(() => {
    if (!isAuthenticated || !role) return;

    // Get token from auth context - we need to access it
    // The socket connection is handled externally via initSocket
    const unsubNew = onNotificationNew((notification: any) => {
      setNotifications((prev) => {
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
        ];
      });
      setUnreadCount((prev) => prev + 1);
    });

    const unsubCount = onUnreadCount((data) => {
      setUnreadCount(data.count);
    });

    const unsubRead = onNotificationRead((data) => {
      setNotifications((prev) =>
        prev.map((n) => (n.id === data.id ? { ...n, read: true } : n))
      );
    });

    const unsubAllRead = onAllNotificationsRead(() => {
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    });

    return () => {
      unsubNew();
      unsubCount();
      unsubRead();
      unsubAllRead();
    };
  }, [isAuthenticated, role]);

  // Initial fetch
  useEffect(() => {
    void fetchNotifications();
  }, [fetchNotifications]);

  return {
    notifications,
    unreadCount,
    isLoading,
    markRead,
    markAllRead,
    refresh,
    isConnected: Boolean(getSocket()?.connected),
  };
}
