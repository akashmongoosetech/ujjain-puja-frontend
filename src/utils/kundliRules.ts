import type {
  BirthTimePeriod,
  KundliPaymentStatus,
  KundliRequestStatus,
} from '../types/kundli';

export const DEFAULT_KUNDLI_PRICE_INR = 500;

export const KUNDLI_ALLOWED_TRANSITIONS: Record<KundliRequestStatus, KundliRequestStatus[]> = {
  PENDING_PAYMENT: ['CANCELLED'],
  NEW: ['PROCESSING', 'CANCELLED'],
  PROCESSING: ['COMPLETED', 'CANCELLED'],
  COMPLETED: ['DELIVERED', 'CANCELLED'],
  DELIVERED: [],
  CANCELLED: [],
};

export function validateKundliBirthDate(
  rawDateStr: string,
  nowDate = new Date()
): { valid: boolean; reason?: string } {
  const str = String(rawDateStr ?? '').trim();
  const match = str.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return { valid: false, reason: 'Select a valid date of birth.' };

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (year < 1900) {
    return { valid: false, reason: 'Date of birth cannot be earlier than 1900.' };
  }
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return { valid: false, reason: 'Enter a valid calendar date of birth.' };
  }
  const utc = new Date(Date.UTC(year, month - 1, day));
  if (
    utc.getUTCFullYear() !== year ||
    utc.getUTCMonth() !== month - 1 ||
    utc.getUTCDate() !== day
  ) {
    return { valid: false, reason: 'Enter a valid calendar date of birth.' };
  }

  // UTC-based "today" to match backend validateBirthDate exactly (no local
  // timezone shift at day boundaries).
  const todayStr = `${nowDate.getUTCFullYear()}-${String(nowDate.getUTCMonth() + 1).padStart(2, '0')}-${String(nowDate.getUTCDate()).padStart(2, '0')}`;
  if (str > todayStr) {
    return { valid: false, reason: 'Date of birth cannot be in the future.' };
  }
  return { valid: true };
}

export function validateKundliBirthTime(
  rawTime: string,
  rawPeriod: string
): { valid: boolean; reason?: string } {
  const timeStr = String(rawTime ?? '').trim();
  const period = String(rawPeriod ?? '').trim().toUpperCase();
  if (!/^(0[1-9]|1[0-2]):[0-5]\d$/.test(timeStr)) {
    return { valid: false, reason: 'Enter a 12-hour time in HH:MM format (e.g., 07:45).' };
  }
  if (period !== 'AM' && period !== 'PM') {
    return { valid: false, reason: 'Select AM or PM.' };
  }
  return { valid: true };
}

export function formatBirthDateDisplay(dateStr: string | undefined): string {
  if (!dateStr) return '—';
  const m = String(dateStr).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return dateStr;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthIdx = Number(m[2]) - 1;
  if (monthIdx < 0 || monthIdx > 11) return dateStr;
  return `${Number(m[3])} ${months[monthIdx]} ${m[1]}`;
}

export function formatBirthTimeDisplay(
  timeStr: string | undefined,
  period: BirthTimePeriod | string | undefined
): string {
  if (!timeStr) return '—';
  return `${timeStr} ${period || ''}`.trim();
}

export function formatKundliDateTime(iso: string | null | undefined): string {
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

export function formatKundliAmount(amount: number | undefined): string {
  const num = Number(amount ?? DEFAULT_KUNDLI_PRICE_INR);
  if (!Number.isFinite(num)) return `₹${DEFAULT_KUNDLI_PRICE_INR}`;
  return `₹${num.toLocaleString('en-IN')}`;
}

export function isSafeExternalDeliveryUrl(rawUrl: string | undefined): boolean {
  const trimmed = String(rawUrl ?? '').trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getKundliStatusLabel(status: KundliRequestStatus): string {
  switch (status) {
    case 'PENDING_PAYMENT':
      return 'Pending Payment';
    case 'NEW':
      return 'New';
    case 'PROCESSING':
      return 'Processing';
    case 'COMPLETED':
      return 'Completed';
    case 'DELIVERED':
      return 'Delivered';
    case 'CANCELLED':
      return 'Cancelled';
    default:
      return status;
  }
}

export function getKundliStatusTone(status: KundliRequestStatus): string {
  switch (status) {
    case 'DELIVERED':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'COMPLETED':
      return 'bg-teal-50 text-teal-800 border-teal-200';
    case 'PROCESSING':
      return 'bg-amber-50 text-amber-900 border-amber-200';
    case 'NEW':
      return 'bg-sky-50 text-sky-900 border-sky-200';
    case 'PENDING_PAYMENT':
      return 'bg-orange-50 text-orange-900 border-orange-200';
    case 'CANCELLED':
      return 'bg-rose-50 text-rose-800 border-rose-200';
    default:
      return 'bg-stone-50 text-stone-700 border-stone-200';
  }
}

export function getKundliPaymentTone(status: KundliPaymentStatus): string {
  switch (status) {
    case 'PAID':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'PENDING':
      return 'bg-amber-50 text-amber-900 border-amber-200';
    case 'FAILED':
    case 'CANCELLED':
      return 'bg-rose-50 text-rose-800 border-rose-200';
    case 'REFUNDED':
      return 'bg-slate-50 text-slate-700 border-slate-200';
    default:
      return 'bg-stone-50 text-stone-700 border-stone-200';
  }
}

export function formatKundliApiError(err: unknown, fallback: string): string {
  if (err instanceof Error) {
    if (/failed to fetch|networkerror|load failed/i.test(err.message)) {
      return 'Unable to reach the backend API server. Please ensure the Express server and MongoDB are running and try again.';
    }
    if (err.message.trim()) return err.message;
  }
  return fallback;
}
