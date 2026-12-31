import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { AuthSession, SafeAdmin } from './authTypes';
import { ApiClientError, isBackendApiEnabled } from '../services/apiClient';
import { connectSocket, disconnectSocket } from '../services/socketClient';
import { authApi } from '../services/poojanApi';

/**
 * Backend-only admin auth (dummy-data removal): the httpOnly-cookie JWT
 * issued by POST /auth/admin/login is the sole authority. There is no
 * local demo-admin fallback.
 */

interface ServerAdmin {
  id?: string;
  _id?: string;
  username?: string;
  fullName?: string;
  email?: string;
  mobile?: string;
  title?: string;
  role?: string;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
}

function mapServerAdmin(raw: ServerAdmin): SafeAdmin {
  return {
    id: String(raw.id || raw._id || ''),
    username: raw.username || '',
    fullName: raw.fullName || '',
    email: raw.email || '',
    mobile: raw.mobile || '',
    title: raw.title || 'Platform Administrator',
    role: 'ADMIN',
    status: raw.status === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE',
    createdAt: raw.createdAt || '',
  };
}

interface AdminAuthContextValue {
  admin: SafeAdmin | null;
  session: AuthSession | null;
  isAuthenticated: boolean;
  authLoading: boolean;
  backendEnabled: boolean;
  login: (identifier: string, password: string, rememberMe: boolean) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

function synthSession(admin: SafeAdmin, rememberMe: boolean): AuthSession {
  const now = Date.now();
  return {
    token: 'cookie-session',
    accountId: admin.id,
    role: 'ADMIN',
    rememberMe,
    issuedAt: now,
    expiresAt: now + (rememberMe ? 30 : 7) * 24 * 60 * 60 * 1000,
  };
}

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const backendEnabled = isBackendApiEnabled();
  const [serverAdmin, setServerAdmin] = useState<SafeAdmin | null>(null);
  const [serverSession, setServerSession] = useState<AuthSession | null>(null);
  const [authLoading, setAuthLoading] = useState(backendEnabled);

  useEffect(() => {
    if (!backendEnabled) {
      setAuthLoading(false);
      return;
    }
    let alive = true;
    authApi
      .me('ADMIN')
      .then((res) => {
        if (alive && res.data?.role === 'ADMIN') {
          const mapped = mapServerAdmin(res.data.account as ServerAdmin);
          setServerAdmin(mapped);
          setServerSession(synthSession(mapped, false));
        }
      })
      .catch(() => {
        if (alive) {
          setServerAdmin(null);
          setServerSession(null);
        }
      })
      .finally(() => {
        if (alive) setAuthLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [backendEnabled]);

  const admin = useMemo<SafeAdmin | null>(() => serverAdmin, [serverAdmin]);

  const login = useCallback(
    async (identifier: string, password: string, rememberMe: boolean) => {
      if (!backendEnabled) {
        return {
          ok: false as const,
          error: 'Backend API is not configured. Set VITE_API_BASE_URL to the API base URL (e.g. /api/v1).',
        };
      }
      try {
        const res = await authApi.loginAdmin(identifier, password, rememberMe);
        const mapped = mapServerAdmin(res.data.admin as ServerAdmin);
        setServerAdmin(mapped);
        setServerSession(synthSession(mapped, rememberMe));
        connectSocket(res.data.token);
        return { ok: true as const };
      } catch (err) {
        const message =
          err instanceof ApiClientError ? err.message : 'Invalid administrator credentials.';
        return { ok: false as const, error: message };
      }
    },
    [backendEnabled]
  );

  const logout = useCallback(async () => {
    if (backendEnabled) {
      try {
        await authApi.logout();
      } catch {
        // Local state is cleared regardless.
      }
    }
    setServerAdmin(null);
    setServerSession(null);
    disconnectSocket();
  }, [backendEnabled]);

  const session = admin ? serverSession : null;

  return (
    <AdminAuthContext.Provider
      value={{
        admin,
        session,
        isAuthenticated: Boolean(admin),
        authLoading,
        backendEnabled,
        login,
        logout,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used inside AdminAuthProvider');
  return ctx;
}
