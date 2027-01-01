import { io, type Socket } from 'socket.io-client';
import { env } from '../config/env';

let socket: Socket | null = null;
let token: string | null = null;

export function getSocket() {
  return socket;
}

export function connectSocket(authToken: string) {
  if (socket?.connected) {
    if (token === authToken) return socket;
    socket.disconnect();
    socket = null;
    token = null;
  }

  token = authToken;
  socket = io(`${env.socketUrl}/notifications`, {
    transports: ['websocket', 'polling'],
    auth: { token },
    withCredentials: true,
  });

  socket.on('connect', () => {
    console.log('[SOCKET] Connected to /notifications namespace');
  });

  socket.on('disconnect', () => {
    console.log('[SOCKET] Disconnected from /notifications namespace');
  });

  socket.on('connect_error', (err) => {
    console.error('[SOCKET] Connection error:', err.message);
  });

  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
  token = null;
}

/**
 * Subscribe to real-time notification events.
 * Returns an unsubscribe function.
 */
export function onNotificationNew(callback: (notification: any) => void) {
  if (!socket) return () => {};
  socket.on('notification:new', callback);
  return () => {
    if (socket) socket.off('notification:new', callback);
  };
}

export function onUnreadCount(callback: (data: { count: number }) => void) {
  if (!socket) return () => {};
  socket.on('notification:unread-count', callback);
  return () => {
    if (socket) socket.off('notification:unread-count', callback);
  };
}

export function onNotificationRead(callback: (data: { id: string }) => void) {
  if (!socket) return () => {};
  socket.on('notification:read', callback);
  return () => {
    if (socket) socket.off('notification:read', callback);
  };
}

export function onAllNotificationsRead(callback: () => void) {
  if (!socket) return () => {};
  socket.on('notification:all-read', callback);
  return () => {
    if (socket) socket.off('notification:all-read', callback);
  };
}

/**
 * Subscribe to real-time knowledge sync updates from admin dashboard.
 * Returns an unsubscribe function.
 */
export function onKnowledgeSyncUpdate(callback: (data: any) => void) {
  if (!socket) return () => {};
  socket.on('knowledge:sync_update', callback);
  return () => {
    if (socket) socket.off('knowledge:sync_update', callback);
  };
}

/**
 * Subscribe to real-time knowledge sync progress events.
 * Returns an unsubscribe function.
 */
export function onKnowledgeSyncProgress(callback: (data: any) => void) {
  if (!socket) return () => {};
  socket.on('knowledge:sync_progress', callback);
  return () => {
    if (socket) socket.off('knowledge:sync_progress', callback);
  };
}
