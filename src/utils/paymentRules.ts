import type { BookingWorkflowStatus, DemoPaymentStatus, ManagedBooking } from '../auth/authTypes';
import type { PujaMode } from '../types';
import type { PaymentChoice } from '../types/payment';

export const CONFIRMED_OR_LATER_STATUSES: BookingWorkflowStatus[] = [
  'CONFIRMED',
  'PANDIT_ASSIGNED',
  'SCHEDULED',
  'IN_PROGRESS',
  'COMPLETED',
];

export function isCashMethod(method?: string): boolean {
  const upper = String(method || '').toUpperCase();
  return upper === 'CASH' || upper === 'CASH_AT_TEMPLE';
}

export function isPaidStatus(status?: string): boolean {
  return status === 'PAID' || status === 'DEMO_PAID';
}

export function getAllowedPaymentChoices(pujaMode: PujaMode | null | undefined): PaymentChoice[] {
  if (pujaMode === 'ONLINE') return ['CASHFREE'];
  if (pujaMode === 'OFFLINE') return ['CASHFREE', 'CASH'];
  return [];
}

export function evaluateFrontendPaymentRule(
  pujaMode: PujaMode | null | undefined,
  choice: PaymentChoice
): { ok: boolean; error?: string; initialStatus: BookingWorkflowStatus; initialPaymentStatus: DemoPaymentStatus } {
  if (pujaMode === 'ONLINE') {
    if (choice === 'CASH') {
      return {
        ok: false,
        error: 'Cash payment is not allowed for Online Puja. Please pay online via Cashfree.',
        initialStatus: 'PENDING_PAYMENT',
        initialPaymentStatus: 'PENDING',
      };
    }
    return {
      ok: true,
      initialStatus: 'PENDING_PAYMENT',
      initialPaymentStatus: 'PENDING',
    };
  }

  if (pujaMode === 'OFFLINE') {
    if (choice === 'CASH') {
      return {
        ok: true,
        initialStatus: 'PENDING',
        initialPaymentStatus: 'PAYMENT_DUE',
      };
    }
    return {
      ok: true,
      initialStatus: 'PENDING_PAYMENT',
      initialPaymentStatus: 'PENDING',
    };
  }

  return {
    ok: false,
    error: 'Please select Online Puja or Offline Puja first.',
    initialStatus: 'PENDING',
    initialPaymentStatus: 'PENDING',
  };
}

export function canConfirmBookingWithoutPaid(booking: Pick<ManagedBooking, 'pujaMode' | 'paymentStatus'>): boolean {
  if (booking.pujaMode === 'ONLINE') {
    return isPaidStatus(booking.paymentStatus);
  }
  return true;
}

export function canManualMarkPaidByAdmin(booking: {
  pujaMode?: PujaMode;
  paymentMethod?: string;
  paymentStatus?: string;
}): { ok: boolean; error?: string } {
  if (isPaidStatus(booking.paymentStatus)) {
    return { ok: false, error: 'Payment is already marked as paid.' };
  }
  if (booking.pujaMode === 'ONLINE') {
    return {
      ok: false,
      error: 'Online Puja payments must be verified directly with Cashfree and cannot be marked paid manually.',
    };
  }
  if (!isCashMethod(booking.paymentMethod)) {
    return {
      ok: false,
      error: 'Cashfree online payments cannot be manually marked as paid.',
    };
  }
  return { ok: true };
}

export function canShowRetryPayment(
  booking: Pick<ManagedBooking, 'pujaMode' | 'paymentMethod' | 'paymentStatus' | 'status'>
): boolean {
  if (isPaidStatus(booking.paymentStatus)) return false;
  if (['CANCELLED', 'REJECTED', 'COMPLETED'].includes(booking.status)) return false;
  if (booking.pujaMode === 'OFFLINE' && isCashMethod(booking.paymentMethod)) return false;
  return (
    booking.status === 'PENDING_PAYMENT' ||
    booking.paymentStatus === 'PENDING' ||
    booking.paymentStatus === 'FAILED' ||
    booking.paymentStatus === 'CANCELLED' ||
    booking.paymentStatus === 'DEMO_PENDING'
  );
}

export function normalizeDisplayPaymentStatus(status?: string): string {
  switch (status) {
    case 'PAID':
    case 'DEMO_PAID':
      return 'PAID';
    case 'PAYMENT_DUE':
      return 'PAYMENT_DUE';
    case 'FAILED':
      return 'FAILED';
    case 'CANCELLED':
      return 'CANCELLED';
    case 'REFUNDED':
    case 'DEMO_REFUNDED':
      return 'REFUNDED';
    default:
      return 'PENDING';
  }
}

export function formatPaymentMethodLabel(method?: string): string {
  switch (String(method || '').toUpperCase()) {
    case 'CASHFREE':
      return 'Cashfree (Online)';
    case 'CASH':
    case 'CASH_AT_TEMPLE':
      return 'Cash (Pay at Venue)';
    case 'UPI':
      return 'UPI';
    case 'CARD':
      return 'Card';
    case 'NET_BANKING':
      return 'Net Banking';
    default:
      return 'Unspecified';
  }
}
