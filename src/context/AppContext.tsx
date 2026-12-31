import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { DemoBooking, ToastMessage } from '../types';
import { loadDemoBookings, prependDemoBooking, saveDemoBookings } from '../utils/booking';

interface AppContextValue {
  bookings: DemoBooking[];
  addBooking: (booking: DemoBooking) => void;
  clearBookings: () => void;
  toasts: ToastMessage[];
  showToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [bookings, setBookings] = useState<DemoBooking[]>(() => loadDemoBookings());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    saveDemoBookings(bookings);
  }, [bookings]);

  const addBooking = useCallback((booking: DemoBooking) => {
    setBookings((prev) => prependDemoBooking(prev, booking));
  }, []);

  const clearBookings = useCallback(() => {
    setBookings([]);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  return (
    <AppContext.Provider
      value={{
        bookings,
        addBooking,
        clearBookings,
        toasts,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppContext must be used inside AppProvider');
  }
  return ctx;
}
