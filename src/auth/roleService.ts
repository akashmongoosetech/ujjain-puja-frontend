import type { UserRole } from './authTypes';

export const ROLES: Record<UserRole, UserRole> = {
  USER: 'USER',
  ADMIN: 'ADMIN',
};

export function isAdminRole(role?: UserRole | null): boolean {
  return role === 'ADMIN';
}

export function isUserRole(role?: UserRole | null): boolean {
  return role === 'USER';
}

/** Public registration is locked to USER role regardless of any client input. */
export function enforcePublicSignupRole(): 'USER' {
  return 'USER';
}
