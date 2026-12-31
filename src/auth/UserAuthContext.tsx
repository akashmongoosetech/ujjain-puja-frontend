import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { AuthSession, SafeUser } from './authTypes';
import type { RegisterUserPayload } from './authService';
import { ApiClientError, clearStoredAuthToken, isBackendApiEnabled, setStoredAuthToken } from '../services/apiClient';
import { connectSocket, disconnectSocket } from '../services/socketClient';
import { authApi, userApi } from '../services/poojanApi';

/**
 * Backend-only auth (dummy-data removal): the httpOnly-cookie JWT issued by
 * the backend is the sole authority. When no backend API base URL is
 * configured every auth operation fails explicitly — there is no local
 * demo-account fallback.
 */

interface ServerUser {
  id?: string;
  _id?: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  mobile?: string;
  address?: string;
  avatarUrl?: string;
  role?: string;
  status?: string;
  isEmailVerified?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

function mapServerUser(raw: ServerUser): SafeUser {
  return {
    id: String(raw.id || raw._id || ''),
    username: raw.username || '',
    firstName: raw.firstName || '',
    lastName: raw.lastName || '',
    email: raw.email || '',
    mobile: raw.mobile || '',
    address: raw.address || '',
    avatarUrl: raw.avatarUrl || undefined,
    role: 'USER',
    status: raw.status === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE',
    isEmailVerified: Boolean(raw.isEmailVerified),
    createdAt: raw.createdAt || '',
    updatedAt: raw.updatedAt || raw.createdAt || '',
  };
}

function apiError(err: unknown): { message: string; code?: string; details?: unknown } {
  if (err instanceof ApiClientError) return { message: err.message, code: err.code, details: err.details };
  if (err instanceof Error) return { message: err.message };
  return { message: 'Something went wrong. Please try again.' };
}

const NOT_CONFIGURED = 'Backend API is not configured. Set VITE_API_BASE_URL to the API base URL (e.g. /api/v1).';

export interface SignupPayload extends RegisterUserPayload {
  avatarFile?: File;
}

interface UserAuthContextValue {
  user: SafeUser | null;
  session: AuthSession | null;
  isAuthenticated: boolean;
  authLoading: boolean;
  backendEnabled: boolean;
  login: (
    identifier: string,
    password: string,
    rememberMe: boolean
  ) => Promise<{ ok: boolean; error?: string; code?: 'EMAIL_NOT_VERIFIED' | 'INACTIVE' | 'INVALID'; email?: string }>;
  signup: (payload: SignupPayload) => Promise<{ ok: boolean; error?: string; email?: string }>;
  verifyEmailOtpCode: (email: string, otp: string) => Promise<{ ok: boolean; error?: string; locked?: boolean }>;
  resendEmailOtp: (email: string) => Promise<{ ok: boolean; error?: string; retryAfterSec?: number }>;
  logout: () => Promise<void>;
  updateProfile: (patch: {
    firstName: string;
    lastName: string;
    email: string;
    mobile: string;
    address: string;
    avatarFile?: File;
  }) => Promise<{ ok: boolean; error?: string }>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<{ ok: boolean; error?: string }>;
}

const UserAuthContext = createContext<UserAuthContextValue | null>(null);

function synthSession(user: SafeUser, rememberMe: boolean): AuthSession {
  const now = Date.now();
  return {
    token: 'cookie-session',
    accountId: user.id,
    role: 'USER',
    rememberMe,
    issuedAt: now,
    expiresAt: now + (rememberMe ? 30 : 7) * 24 * 60 * 60 * 1000,
  };
}

export function UserAuthProvider({ children }: { children: React.ReactNode }) {
  const backendEnabled = isBackendApiEnabled();
  const [serverUser, setServerUser] = useState<SafeUser | null>(null);
  const [serverSession, setServerSession] = useState<AuthSession | null>(null);
  const [authLoading, setAuthLoading] = useState(backendEnabled);

  useEffect(() => {
    if (!backendEnabled) {
      setAuthLoading(false);
      return;
    }
    let alive = true;
    authApi
      .me('USER')
      .then((res) => {
        if (alive && res.data?.role === 'USER') {
          const mapped = mapServerUser(res.data.account as ServerUser);
          setServerUser(mapped);
          setServerSession(synthSession(mapped, false));
        }
      })
      .catch(() => {
        if (alive) {
          setServerUser(null);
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

  const user = useMemo<SafeUser | null>(() => serverUser, [serverUser]);

  const login = useCallback(
    async (identifier: string, password: string, rememberMe: boolean) => {
      if (!backendEnabled) return { ok: false as const, error: NOT_CONFIGURED, code: 'INVALID' as const };
      try {
        const res = await authApi.loginUser(identifier, password, rememberMe);
        const mapped = mapServerUser(res.data.user as ServerUser);
        setServerUser(mapped);
        setServerSession(synthSession(mapped, rememberMe));
        setStoredAuthToken('USER', res.data.token, rememberMe);
        connectSocket(res.data.token);
        return { ok: true as const };
      } catch (err) {
        const { message, code } = apiError(err);
        if (code === 'EMAIL_NOT_VERIFIED') {
          return {
            ok: false as const,
            error: message,
            code: 'EMAIL_NOT_VERIFIED' as const,
            email: identifier.includes('@') ? identifier.trim().toLowerCase() : undefined,
          };
        }
        if (code === 'ACCOUNT_INACTIVE') {
          return { ok: false as const, error: message, code: 'INACTIVE' as const };
        }
        return { ok: false as const, error: message, code: 'INVALID' as const };
      }
    },
    [backendEnabled]
  );

  const signup = useCallback(
    async (payload: SignupPayload) => {
      if (!backendEnabled) return { ok: false as const, error: NOT_CONFIGURED };
      if (!payload.avatarFile) {
        return { ok: false as const, error: 'Profile picture is required (JPG, JPEG, PNG, or WEBP, max 2 MB).' };
      }
      try {
        const form = new FormData();
        form.append('firstName', payload.firstName);
        form.append('lastName', payload.lastName);
        form.append('username', payload.username || '');
        form.append('email', payload.email);
        form.append('address', payload.address);
        form.append('password', payload.password);
        form.append('avatar', payload.avatarFile);
        const res = await authApi.register(form);
        return { ok: true as const, email: res.data.email };
      } catch (err) {
        return { ok: false as const, error: apiError(err).message };
      }
    },
    [backendEnabled]
  );

  const verifyEmailOtpCode = useCallback(
    async (email: string, otp: string) => {
      if (!backendEnabled) return { ok: false as const, error: NOT_CONFIGURED };
      try {
        await authApi.verifyEmail(email, otp);
        return { ok: true as const };
      } catch (err) {
        const { message, code } = apiError(err);
        return { ok: false as const, error: message, locked: code === 'OTP_LOCKED' };
      }
    },
    [backendEnabled]
  );

  const resendEmailOtp = useCallback(
    async (email: string) => {
      if (!backendEnabled) return { ok: false as const, error: NOT_CONFIGURED };
      try {
        const res = await authApi.resendOtp(email);
        return { ok: true as const, retryAfterSec: res.data.retryAfterSec };
      } catch (err) {
        const { message, details } = apiError(err);
        const retryAfterSec =
          details && typeof details === 'object' && 'retryAfterSec' in (details as Record<string, unknown>)
            ? Number((details as Record<string, unknown>).retryAfterSec)
            : undefined;
        return { ok: false as const, error: message, retryAfterSec };
      }
    },
    [backendEnabled]
  );

  const logout = useCallback(async () => {
    if (backendEnabled) {
      try {
        await authApi.logout();
      } catch {
        // Cookie may already be expired; local state is cleared regardless.
      }
    }
    clearStoredAuthToken('USER');
    disconnectSocket();
    setServerUser(null);
    setServerSession(null);
  }, [backendEnabled]);

  const updateProfile = useCallback(
    async (patch: {
      firstName: string;
      lastName: string;
      email: string;
      mobile: string;
      address: string;
      avatarFile?: File;
    }) => {
      if (!backendEnabled) return { ok: false as const, error: NOT_CONFIGURED };
      try {
        const form = new FormData();
        form.append('firstName', patch.firstName.trim());
        form.append('lastName', patch.lastName.trim());
        form.append('email', patch.email.trim().toLowerCase());
        form.append('mobile', patch.mobile.trim());
        form.append('address', patch.address.trim());
        if (patch.avatarFile) form.append('avatar', patch.avatarFile);
        const res = await userApi.updateProfile(form);
        setServerUser(mapServerUser(res.data as ServerUser));
        return { ok: true as const };
      } catch (err) {
        return { ok: false as const, error: apiError(err).message };
      }
    },
    [backendEnabled]
  );

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      if (!backendEnabled) return { ok: false as const, error: NOT_CONFIGURED };
      try {
        await userApi.changePassword(currentPassword, newPassword);
        return { ok: true as const };
      } catch (err) {
        return { ok: false as const, error: apiError(err).message };
      }
    },
    [backendEnabled]
  );

  const session = user ? serverSession : null;

  return (
    <UserAuthContext.Provider
      value={{
        user,
        session,
        isAuthenticated: Boolean(user),
        authLoading,
        backendEnabled,
        login,
        signup,
        verifyEmailOtpCode,
        resendEmailOtp,
        logout,
        updateProfile,
        changePassword,
      }}
    >
      {children}
    </UserAuthContext.Provider>
  );
}

export function useUserAuth(): UserAuthContextValue {
  const ctx = useContext(UserAuthContext);
  if (!ctx) throw new Error('useUserAuth must be used inside UserAuthProvider');
  return ctx;
}
