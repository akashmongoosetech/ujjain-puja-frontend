export class ApiClientError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, message: string, code = 'API_ERROR', details?: unknown) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

import { env } from '../config/env';

export const API_BASE_URL = env.apiUrl;

function isLocalBackendOnHostedOrigin(baseUrl: string): boolean {
  if (typeof window === 'undefined' || !baseUrl) return false;
  const host = window.location.hostname;
  const isLocalHost = host === 'localhost' || host === '127.0.0.1' || host === '::1';
  if (isLocalHost) return false;
  return /^https?:\/\/(localhost|127\.0\.0\.1|\[?::1\]?)(:\d+)?(\/|$)/i.test(baseUrl);
}

export function isBackendApiEnabled(): boolean {
  return API_BASE_URL.length > 0 && !isLocalBackendOnHostedOrigin(API_BASE_URL);
}

export function resolveUploadUrl(relativePath?: string): string {
  if (!relativePath) return '';
  if (/^(https?:|data:|\/src\/)/i.test(relativePath)) return relativePath;
  if (!API_BASE_URL) return relativePath;
  const origin = API_BASE_URL.replace(/\/api\/v\d+\/?$/i, '');
  return `${origin}${relativePath.startsWith('/') ? relativePath : `/${relativePath}`}`;
}

export function getStoredAuthToken(role: 'USER' | 'ADMIN' = 'USER'): string | null {
  if (typeof window === 'undefined') return null;
  const key = role === 'ADMIN' ? 'poojan_admin_jwt' : 'poojan_user_jwt';
  return window.localStorage.getItem(key) || window.sessionStorage.getItem(key);
}

export function setStoredAuthToken(role: 'USER' | 'ADMIN', token: string, rememberMe = false): void {
  if (typeof window === 'undefined') return;
  const key = role === 'ADMIN' ? 'poojan_admin_jwt' : 'poojan_user_jwt';
  window.localStorage.removeItem(key);
  window.sessionStorage.removeItem(key);
  (rememberMe ? window.localStorage : window.sessionStorage).setItem(key, token);
}

export function clearStoredAuthToken(role: 'USER' | 'ADMIN'): void {
  if (typeof window === 'undefined') return;
  const key = role === 'ADMIN' ? 'poojan_admin_jwt' : 'poojan_user_jwt';
  window.localStorage.removeItem(key);
  window.sessionStorage.removeItem(key);
}

interface RequestOptions extends RequestInit {
  role?: 'USER' | 'ADMIN';
  skipAuth?: boolean;
  onUnauthorized?: () => void;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  if (!isBackendApiEnabled()) {
    throw new ApiClientError(0, 'VITE_API_BASE_URL is not configured.', 'API_DISABLED');
  }

  const { role = 'USER', skipAuth = false, headers, body, onUnauthorized, ...rest } = options;
  const token = skipAuth ? null : getStoredAuthToken(role);
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

  const mergedHeaders: Record<string, string> = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(headers as Record<string, string> | undefined),
  };

  const response = await fetch(`${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`, {
    ...rest,
    headers: mergedHeaders,
    body,
    credentials: 'include',
  });

  const payload = await response.json().catch(() => ({}));

  if (response.status === 401) {
    if (!skipAuth) {
      clearStoredAuthToken(role);
      onUnauthorized?.();
    }
  }

  if (!response.ok) {
    throw new ApiClientError(
      response.status,
      payload?.message || `Request failed with status ${response.status}`,
      payload?.code || 'REQUEST_FAILED',
      payload?.details
    );
  }

  return payload as T;
}
