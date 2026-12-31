import { SITE_CONFIG } from '../data/images';
import { buildWhatsAppLink } from './format';
import type {
  CabPreference,
  LocalTaxiServiceType,
  TravelBookingStatus,
} from '../types/travel';

export const TRAVEL_ALLOWED_TRANSITIONS: Record<TravelBookingStatus, TravelBookingStatus[]> = {
  PENDING: ['CONTACTED', 'CONFIRMED', 'CANCELLED'],
  CONTACTED: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['COMPLETED', 'CANCELLED'],
  COMPLETED: [],
  CANCELLED: [],
};

export const LOCAL_TAXI_SERVICE_LABELS: Record<LocalTaxiServiceType, string> = {
  UJJAIN_DARSHAN: 'Ujjain Darshan Taxi',
  NALKHEDA_DARSHAN: 'Nalkheda Darshan Taxi',
  OMKARESHWAR_DARSHAN: 'Omkareshwar Darshan Taxi',
  INDORE_VISITING: 'Indore Visiting Taxi',
};

export const CAB_PREFERENCE_LABELS: Record<CabPreference, string> = {
  ANY: 'No Preference (Best Available)',
  HATCHBACK: 'Hatchback (Compact)',
  SEDAN: 'Sedan (Comfortable 4-Seater)',
  SUV: 'SUV / MUV (Family 6–7 Seater)',
  TEMPO_TRAVELLER: 'Tempo Traveller (Group)',
};

export function normalizeIndianMobile(raw: string): string {
  const digits = String(raw ?? '').replace(/[^\d]/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 10 && /^[6-9]/.test(digits)) return digits;
  return '';
}

export function isValidTravelEmail(raw: string): boolean {
  const s = String(raw ?? '').trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) && s.length <= 180;
}

export function getTodayDateString(nowDate = new Date()): string {
  const y = nowDate.getFullYear();
  const m = String(nowDate.getMonth() + 1).padStart(2, '0');
  const d = String(nowDate.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function validateTravelDateString(
  rawDateStr: string,
  nowDate = new Date()
): { valid: boolean; reason?: string } {
  const str = String(rawDateStr ?? '').trim();
  const match = str.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return { valid: false, reason: 'Select a valid travel date.' };

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utc = new Date(Date.UTC(year, month - 1, day));
  if (
    utc.getUTCFullYear() !== year ||
    utc.getUTCMonth() !== month - 1 ||
    utc.getUTCDate() !== day
  ) {
    return { valid: false, reason: 'Enter a valid calendar date.' };
  }

  if (str < getTodayDateString(nowDate)) {
    return { valid: false, reason: 'Travel date cannot be in the past.' };
  }
  return { valid: true };
}

export function validateRoutePair(
  pickupCity: string,
  dropCity: string
): { valid: boolean; reason?: string } {
  const from = String(pickupCity ?? '').trim();
  const to = String(dropCity ?? '').trim();
  if (from.length < 2) return { valid: false, reason: 'Select or enter a pickup city.' };
  if (to.length < 2) return { valid: false, reason: 'Select or enter a drop city.' };
  if (from.toLowerCase() === to.toLowerCase()) {
    return {
      valid: false,
      reason: 'Pickup and drop locations cannot be the same for a long-distance cab.',
    };
  }
  return { valid: true };
}

export function validateReturnDateString(
  returnRequired: boolean,
  journeyDate: string,
  returnDate: string,
  nowDate = new Date()
): { valid: boolean; reason?: string } {
  if (!returnRequired) return { valid: true };
  const check = validateTravelDateString(returnDate, nowDate);
  if (!check.valid) return { valid: false, reason: 'Select a valid return date.' };
  if (journeyDate && returnDate < journeyDate) {
    return { valid: false, reason: 'Return date cannot be earlier than the journey date.' };
  }
  return { valid: true };
}

export function formatTravelDate(dateStr?: string): string {
  if (!dateStr) return '—';
  const m = String(dateStr).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return dateStr;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const idx = Number(m[2]) - 1;
  if (idx < 0 || idx > 11) return dateStr;
  return `${Number(m[3])} ${months[idx]} ${m[1]}`;
}

export function formatPickupTime12h(time24?: string): string {
  if (!time24) return '—';
  const m = String(time24).match(/^([01]\d|2[0-3]):([0-5]\d)$/);
  if (!m) return time24;
  const hourNum = Number(m[1]);
  const period = hourNum >= 12 ? 'PM' : 'AM';
  const h12 = hourNum % 12 === 0 ? 12 : hourNum % 12;
  return `${String(h12).padStart(2, '0')}:${m[2]} ${period}`;
}

export function formatTravelDateTime(iso?: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getTravelStatusLabel(status: TravelBookingStatus): string {
  switch (status) {
    case 'PENDING':
      return 'Pending';
    case 'CONTACTED':
      return 'Contacted';
    case 'CONFIRMED':
      return 'Confirmed';
    case 'COMPLETED':
      return 'Completed';
    case 'CANCELLED':
      return 'Cancelled';
    default:
      return status;
  }
}

export function getTravelStatusTone(status: TravelBookingStatus): string {
  switch (status) {
    case 'CONFIRMED':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'COMPLETED':
      return 'bg-teal-50 text-teal-800 border-teal-200';
    case 'CONTACTED':
      return 'bg-sky-50 text-sky-900 border-sky-200';
    case 'PENDING':
      return 'bg-amber-50 text-amber-900 border-amber-200';
    case 'CANCELLED':
      return 'bg-rose-50 text-rose-800 border-rose-200';
    default:
      return 'bg-stone-50 text-stone-700 border-stone-200';
  }
}

export function buildTravelWhatsAppUrl(summary: string): string {
  // WhatsApp number is now managed by backend admin settings.
  // Fallback to empty string if not configured.
  const whatsappNumber = (SITE_CONFIG.whatsappNumber || '').trim();
  return whatsappNumber ? buildWhatsAppLink(summary, whatsappNumber) : 'Contact admin directly';
}

export function formatTravelApiError(err: unknown, fallback: string): string {
  if (err instanceof Error) {
    if (/failed to fetch|networkerror|load failed/i.test(err.message)) {
      return 'Unable to reach the backend API server. Please ensure the Express server and MongoDB are running and try again.';
    }
    if (err.message.trim()) return err.message;
  }
  return fallback;
}
