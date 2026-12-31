import type { ManagedBooking, UserRole } from '../auth/authTypes';
import type { Puja, PujaMode, PujaModeConfig, PujaPackage, TimeSlot } from '../types';

export const DEFAULT_ONLINE_INSTRUCTIONS =
  'Join the private video session 10 minutes before the confirmed Muhurat with a clean diya, flowers, and your Gotra & Sankalp details ready.';

export function getDefaultModeConfig(puja: Pick<Puja, 'startingPrice' | 'location' | 'slug'>): PujaModeConfig {
  const baseOffline = Math.max(1100, Math.round(puja.startingPrice / 100) * 100);
  const baseOnline = Math.max(900, Math.round((baseOffline * 0.78) / 100) * 100);

  // Realistic initial configuration examples matching all 3 availability states
  const isOnlineOnly = puja.slug === 'ganesh-puja';
  const isOfflineOnly = puja.slug === 'bhat-puja';

  return {
    onlineEnabled: !isOfflineOnly,
    offlineEnabled: !isOnlineOnly,
    onlinePrice: baseOnline,
    offlinePrice: baseOffline,
    onlineCapacity: 15,
    offlineCapacity: 6,
    offlineLocation: puja.location || 'Dedicated Puja Pavilion, Ujjain, MP',
    onlineInstructions: DEFAULT_ONLINE_INSTRUCTIONS,
    availableTimeSlots: ['Morning', 'Afternoon', 'Evening'],
  };
}

export function getEffectiveModeConfig(puja: Puja): PujaModeConfig {
  if (!puja.modeConfig) return getDefaultModeConfig(puja);
  return {
    ...getDefaultModeConfig(puja),
    ...puja.modeConfig,
    availableTimeSlots:
      puja.modeConfig.availableTimeSlots && puja.modeConfig.availableTimeSlots.length > 0
        ? puja.modeConfig.availableTimeSlots
        : ['Morning', 'Afternoon', 'Evening'],
  };
}

export function getAvailableModes(puja: Puja): PujaMode[] {
  const cfg = getEffectiveModeConfig(puja);
  const modes: PujaMode[] = [];
  if (cfg.onlineEnabled) modes.push('ONLINE');
  if (cfg.offlineEnabled) modes.push('OFFLINE');
  return modes;
}

export function isModeAvailableForPuja(puja: Puja, mode: PujaMode): boolean {
  const cfg = getEffectiveModeConfig(puja);
  return mode === 'ONLINE' ? cfg.onlineEnabled : cfg.offlineEnabled;
}

export function getModeLabel(mode?: PujaMode): 'Online Puja' | 'Offline Puja' | 'Legacy Booking' {
  if (mode === 'ONLINE') return 'Online Puja';
  if (mode === 'OFFLINE') return 'Offline Puja';
  return 'Legacy Booking';
}

/**
 * Computes authoritative package price for the chosen participation mode.
 * Base package ("essential" / lowest package) uses explicit onlinePrice/offlinePrice;
 * higher packages scale proportionally so Online and Offline stay consistently priced.
 */
export function getModePackagePrice(puja: Puja, pkg: PujaPackage, mode: PujaMode): number {
  const cfg = getEffectiveModeConfig(puja);
  const modeBase = mode === 'ONLINE' ? cfg.onlinePrice : cfg.offlinePrice;
  const baseline = Math.max(1, puja.startingPrice);
  const ratio = pkg.price / baseline;
  return Math.max(500, Math.round((modeBase * ratio) / 10) * 10);
}

export function countModeBookingsForDate(
  bookings: Pick<ManagedBooking, 'pujaId' | 'pujaMode' | 'preferredDate' | 'confirmedDate' | 'status'>[],
  pujaId: string,
  mode: PujaMode,
  date: string
): number {
  return bookings.filter((b) => {
    if (b.pujaId !== pujaId) return false;
    if (b.status === 'CANCELLED' || b.status === 'REJECTED') return false;
    const effectiveDate = b.confirmedDate ?? b.preferredDate;
    const effectiveMode = b.pujaMode ?? 'OFFLINE';
    return effectiveDate === date && effectiveMode === mode;
  }).length;
}

export function getRemainingModeCapacity(
  puja: Puja,
  bookings: Pick<ManagedBooking, 'pujaId' | 'pujaMode' | 'preferredDate' | 'confirmedDate' | 'status'>[],
  mode: PujaMode,
  date: string
): number {
  const cfg = getEffectiveModeConfig(puja);
  const max = mode === 'ONLINE' ? cfg.onlineCapacity : cfg.offlineCapacity;
  const used = countModeBookingsForDate(bookings, puja.id, mode, date);
  return Math.max(0, max - used);
}

export interface ValidateBookingModeResult {
  ok: boolean;
  error?: string;
}

export function validateBookingModeSelection(params: {
  puja: Puja;
  mode: PujaMode | null | undefined;
  date: string;
  timeSlot: TimeSlot;
  attendeeCount: number;
  bookings: Pick<ManagedBooking, 'pujaId' | 'pujaMode' | 'preferredDate' | 'confirmedDate' | 'status'>[];
}): ValidateBookingModeResult {
  const { puja, mode, date, timeSlot, attendeeCount, bookings } = params;
  const available = getAvailableModes(puja);

  if (available.length === 0) {
    return {
      ok: false,
      error: 'Bookings are currently closed for this puja because neither Online nor Offline mode is enabled.',
    };
  }
  if (!mode) {
    return { ok: false, error: 'Please select whether you want Online Puja or Offline Puja.' };
  }
  if (!isModeAvailableForPuja(puja, mode)) {
    return {
      ok: false,
      error: `${getModeLabel(mode)} is currently not enabled for ${puja.name}.`,
    };
  }
  const cfg = getEffectiveModeConfig(puja);
  if (!cfg.availableTimeSlots.includes(timeSlot)) {
    return {
      ok: false,
      error: `The ${timeSlot} slot is not available for ${puja.name}.`,
    };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return { ok: false, error: 'Please pick a valid preferred date.' };
  }
  if (mode === 'OFFLINE' && (attendeeCount < 1 || attendeeCount > 25)) {
    return { ok: false, error: 'Offline attendee count must be between 1 and 25.' };
  }
  const remaining = getRemainingModeCapacity(puja, bookings, mode, date);
  if (remaining <= 0) {
    return {
      ok: false,
      error: `${getModeLabel(mode)} capacity is full on ${date}. Please choose another date or mode.`,
    };
  }
  return { ok: true };
}

/** Handles legacy bookings created before pujaMode existed without mutating persisted data. */
export function resolveBookingMode(booking: Pick<ManagedBooking, 'pujaMode'>): PujaMode | null {
  return booking.pujaMode === 'ONLINE' || booking.pujaMode === 'OFFLINE' ? booking.pujaMode : null;
}

/** Allows only valid https:// (or localhost http://) meeting links. */
export function isSafeMeetingLink(raw?: string): boolean {
  if (!raw || !raw.trim()) return true; // empty is allowed when not yet shared
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'https:' || (parsed.protocol === 'http:' && parsed.hostname === 'localhost');
  } catch {
    return false;
  }
}

const MEETING_AUTHORIZED_STATUSES = [
  'CONFIRMED',
  'PANDIT_ASSIGNED',
  'SCHEDULED',
  'IN_PROGRESS',
  'COMPLETED',
];

/**
 * Ensures online meeting links are ONLY visible to ADMIN or the booking owner
 * AFTER the booking has been confirmed/authorized.
 */
export function canViewMeetingLink(
  role: UserRole | null | undefined,
  actorId: string | null | undefined,
  booking: Pick<ManagedBooking, 'userId' | 'pujaMode' | 'status' | 'onlineDetails'>
): boolean {
  if (!role || !actorId) return false;
  if (booking.pujaMode !== 'ONLINE') return false;
  if (role === 'ADMIN') return Boolean(booking.onlineDetails?.meetingLink);
  if (role === 'USER' && booking.userId !== actorId) return false;
  return (
    MEETING_AUTHORIZED_STATUSES.includes(booking.status) &&
    Boolean(booking.onlineDetails?.meetingLink)
  );
}
