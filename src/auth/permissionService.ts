import type { ManagedBooking, UserRole } from './authTypes';

export type Permission =
  | 'booking:create'
  | 'booking:read_own'
  | 'booking:cancel_own'
  | 'profile:edit_own'
  | 'admin:dashboard'
  | 'admin:users_manage'
  | 'admin:bookings_manage'
  | 'admin:pandits_manage'
  | 'admin:pujas_manage'
  | 'admin:reports_view'
  | 'admin:settings_manage';

const ROLE_PERMISSIONS: Record<UserRole, readonly Permission[]> = {
  USER: [
    'booking:create',
    'booking:read_own',
    'booking:cancel_own',
    'profile:edit_own',
  ],
  ADMIN: [
    'admin:dashboard',
    'admin:users_manage',
    'admin:bookings_manage',
    'admin:pandits_manage',
    'admin:pujas_manage',
    'admin:reports_view',
    'admin:settings_manage',
  ],
};

export function hasPermission(role: UserRole | null | undefined, permission: Permission): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role].includes(permission);
}

export function canViewBooking(
  role: UserRole | null | undefined,
  actorId: string | null | undefined,
  booking: Pick<ManagedBooking, 'userId'>
): boolean {
  if (!role || !actorId) return false;
  if (role === 'ADMIN') return true;
  return role === 'USER' && booking.userId === actorId;
}

export function canCancelOwnBooking(
  role: UserRole | null | undefined,
  actorId: string | null | undefined,
  booking: Pick<ManagedBooking, 'userId' | 'status'>
): boolean {
  if (role !== 'USER' || !actorId || booking.userId !== actorId) return false;
  return ['PENDING', 'UNDER_REVIEW', 'CONFIRMED', 'PANDIT_ASSIGNED', 'SCHEDULED'].includes(
    booking.status
  );
}

/** Strips admin-only internalNotes before returning a booking object to USER-facing views. */
export function sanitizeBookingForUser(booking: ManagedBooking): Omit<ManagedBooking, 'internalNotes'> {
  const { internalNotes: _redacted, ...publicFields } = booking;
  return publicFields;
}
