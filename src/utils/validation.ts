import type { ManagedBooking } from '../auth/authTypes';

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
export const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

export interface ImageValidationResult {
  valid: boolean;
  error?: string;
}

export function validateProfileImage(file: { type: string; size: number }): ImageValidationResult {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type.toLowerCase())) {
    return {
      valid: false,
      error: 'Please upload a JPG, JPEG, PNG, or WEBP image.',
    };
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return {
      valid: false,
      error: 'Image size must be 2 MB or smaller.',
    };
  }
  return { valid: true };
}

export function normalizeIdentifier(value: string): string {
  return value.trim().toLowerCase();
}

export function normalizeMobile(value: string): string {
  return value.replace(/\D/g, '').slice(-10);
}

/** Ensures dynamic image URLs or links only allow safe schemes (relative, http, https, or validated data:image/). */
export function isSafeImageSrc(src?: string): boolean {
  if (!src) return false;
  if (src.startsWith('/')) return true;
  if (src.startsWith('https://') || src.startsWith('http://')) return true;
  if (/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(src)) return true;
  return false;
}

/**
 * Checks if assigning panditId to booking on confirmedDate + confirmedTime conflicts with another active booking.
 */
export function hasPanditScheduleConflict(
  bookings: ManagedBooking[],
  panditId: string,
  confirmedDate: string,
  confirmedTime: string,
  excludeBookingId: string
): ManagedBooking | undefined {
  if (!panditId || !confirmedDate || !confirmedTime) return undefined;
  const normalizedTime = confirmedTime.trim().toLowerCase();
  return bookings.find(
    (b) =>
      b.bookingId !== excludeBookingId &&
      b.assignedPanditId === panditId &&
      b.confirmedDate === confirmedDate &&
      (b.confirmedTime ?? '').trim().toLowerCase() === normalizedTime &&
      !['CANCELLED', 'REJECTED', 'COMPLETED'].includes(b.status)
  );
}

export function slugifyText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function isValidSlug(value: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value.trim());
}

export function validateUsername(value: string): { valid: boolean; error?: string } {
  const clean = value.trim();
  if (!/^[a-zA-Z0-9_]{3,24}$/.test(clean)) {
    return {
      valid: false,
      error: 'Username must be 3–24 characters using letters, numbers, or underscores only.',
    };
  }
  return { valid: true };
}

export function validatePasswordStrength(password: string): { valid: boolean; error?: string } {
  if (password.length < 8) {
    return { valid: false, error: 'Password must be at least 8 characters long.' };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, error: 'Password must contain at least one uppercase letter.' };
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, error: 'Password must contain at least one lowercase letter.' };
  }
  if (!/\d/.test(password)) {
    return { valid: false, error: 'Password must contain at least one number.' };
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return { valid: false, error: 'Password must contain at least one special character.' };
  }
  return { valid: true };
}

