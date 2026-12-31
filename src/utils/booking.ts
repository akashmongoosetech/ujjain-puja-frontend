import type { DemoBooking, TimeSlot } from '../types';

export interface PriceBreakdown {
  basePrice: number;
  convenienceFee: number;
  sampleTax: number;
  totalAmount: number;
}

export const SAMPLE_TAX_RATE = 0.05;
export const SAMPLE_ARRANGEMENT_FEE = 251;

export function calculatePriceBreakdown(
  basePrice: number,
  devoteeCount = 1,
  taxRate = SAMPLE_TAX_RATE,
  arrangementFee = SAMPLE_ARRANGEMENT_FEE
): PriceBreakdown {
  const safeBase = Math.max(0, Math.round(basePrice));
  // Additional group seating arrangement charge beyond 4 devotees (sample transparent rule)
  const extraDevotees = Math.max(0, devoteeCount - 4);
  const groupArrangement = extraDevotees * 200;
  const convenienceFee = safeBase > 0 ? arrangementFee + groupArrangement : 0;
  const sampleTax = Math.round((safeBase + convenienceFee) * taxRate);
  const totalAmount = safeBase + convenienceFee + sampleTax;

  return {
    basePrice: safeBase,
    convenienceFee,
    sampleTax,
    totalAmount,
  };
}

export function generateDemoBookingId(dateStr: string, seed?: number): string {
  const cleanDate = dateStr.replace(/[^0-9]/g, '').slice(2, 8) || '261224';
  const suffix =
    typeof seed === 'number'
      ? String(Math.abs(Math.floor(seed)) % 9000 + 1000)
      : String(Math.floor(1000 + Math.random() * 9000));
  return `UJP-${cleanDate}-${suffix}`;
}

export interface SlotAvailability {
  slot: TimeSlot;
  label: string;
  timeRange: string;
  available: boolean;
  note: string;
}

/**
 * Deterministic sample availability generator for frontend demo purposes.
 * Never claims real live temple slot synchronization.
 */
export function getSampleSlotAvailability(isoDate: string): SlotAvailability[] {
  const parsed = new Date(`${isoDate}T00:00:00`);
  const day = Number.isNaN(parsed.getTime()) ? 1 : parsed.getDate();
  const weekday = Number.isNaN(parsed.getTime()) ? 2 : parsed.getDay();

  // Example pattern: some afternoon slots marked full on busy Tuesdays/Saturdays for realistic UX
  const isBusyDay = weekday === 2 || weekday === 6;
  const afternoonAvailable = !(isBusyDay && day % 3 === 0);

  return [
    {
      slot: 'Morning',
      label: 'Morning Muhurat',
      timeRange: '6:30 AM – 10:30 AM',
      available: true,
      note: 'Preferred for Vedic Sankalp & Havan',
    },
    {
      slot: 'Afternoon',
      label: 'Abhijit / Midday',
      timeRange: '11:30 AM – 3:00 PM',
      available: afternoonAvailable,
      note: afternoonAvailable ? 'Sample availability open' : 'Sample slot fully booked',
    },
    {
      slot: 'Evening',
      label: 'Evening Sandhya',
      timeRange: '4:30 PM – 8:00 PM',
      available: true,
      note: 'Calm temple courtyard atmosphere',
    },
  ];
}

export function isDateSelectable(isoDate: string, todayIso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return false;
  return isoDate >= todayIso;
}

const BOOKINGS_STORAGE_KEY = 'ujjain_puja_demo_bookings_v1';

export function loadDemoBookings(): DemoBooking[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(BOOKINGS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as DemoBooking[]) : [];
  } catch {
    return [];
  }
}

export function saveDemoBookings(bookings: DemoBooking[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(bookings));
  } catch {
    // Ignore storage quota errors in restricted browsing contexts
  }
}

export function prependDemoBooking(
  existing: DemoBooking[],
  nextBooking: DemoBooking
): DemoBooking[] {
  return [nextBooking, ...existing.filter((b) => b.bookingId !== nextBooking.bookingId)];
}
