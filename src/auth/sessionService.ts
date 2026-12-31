import type { AuthSession, UserRole } from './authTypes';

const USER_SESSION_KEY = 'ujjain_puja_user_session_v1';
const ADMIN_SESSION_KEY = 'ujjain_puja_admin_session_v1';

const SHORT_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours
const REMEMBER_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function getStorageKey(role: UserRole): string {
  return role === 'ADMIN' ? ADMIN_SESSION_KEY : USER_SESSION_KEY;
}

export function createDemoSession(
  accountId: string,
  role: UserRole,
  rememberMe: boolean,
  now = Date.now()
): AuthSession {
  const ttl = rememberMe ? REMEMBER_TTL_MS : SHORT_TTL_MS;
  const randomPart = Math.random().toString(36).slice(2, 12);
  return {
    token: `demo_${role.toLowerCase()}_${now.toString(36)}_${randomPart}`,
    accountId,
    role,
    rememberMe,
    issuedAt: now,
    expiresAt: now + ttl,
  };
}

export function isSessionValid(
  session: AuthSession | null | undefined,
  expectedRole: UserRole,
  now = Date.now()
): boolean {
  if (!session) return false;
  if (session.role !== expectedRole) return false;
  if (!session.accountId || !session.token) return false;
  if (typeof session.expiresAt !== 'number' || session.expiresAt <= now) return false;
  return true;
}

export function saveSession(session: AuthSession): void {
  if (typeof window === 'undefined') return;
  try {
    const key = getStorageKey(session.role);
    window.localStorage.setItem(key, JSON.stringify(session));
  } catch {
    // Ignore storage errors
  }
}

export function loadSession(role: UserRole): AuthSession | null {
  if (typeof window === 'undefined') return null;
  const key = getStorageKey(role);
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (!isSessionValid(parsed, role)) {
      window.localStorage.removeItem(key);
      return null;
    }
    return parsed;
  } catch {
    window.localStorage.removeItem(key);
    return null;
  }
}

export function clearSession(role: UserRole): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(getStorageKey(role));
  } catch {
    // Ignore storage errors
  }
}
