import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {
  canConfirmBookingWithoutPaid,
  canManualMarkPaidByAdmin,
  canShowRetryPayment,
  evaluateFrontendPaymentRule,
  formatPaymentMethodLabel,
  getAllowedPaymentChoices,
  isCashMethod,
  isPaidStatus,
} from './paymentRules.ts';

// Pure JS backend payment modules tested directly against the real backend code
import {
  amountsMatch,
  canAdminMarkCashReceived,
  canRetryPaymentForBooking,
  canTransitionOnlineBookingToConfirmed,
  evaluateBookingPaymentPolicy,
  isValidReturnOrigin,
  normalizePaymentChoice,
} from '../../../ujjain-pooja-backend/src/services/paymentRules.js';
import {
  generateCashfreeOrderId,
  normalizeIndianPhone,
  resolvePaymentOutcomeFromCashfree,
  verifyCashfreeWebhookSignature,
} from '../../../ujjain-pooja-backend/src/services/paymentService.js';

describe('Frontend payment rules', () => {
  it('allows only Cashfree for Online Puja and both Cashfree & Cash for Offline Puja', () => {
    assert.deepEqual(getAllowedPaymentChoices('ONLINE'), ['CASHFREE']);
    assert.deepEqual(getAllowedPaymentChoices('OFFLINE'), ['CASHFREE', 'CASH']);
    assert.deepEqual(getAllowedPaymentChoices(null), []);
  });

  it('blocks Cash for Online Puja and sets safe initial statuses for all valid pairs', () => {
    const blocked = evaluateFrontendPaymentRule('ONLINE', 'CASH');
    assert.equal(blocked.ok, false);
    assert.match(blocked.error || '', /Cash payment is not allowed/i);

    const onlineCf = evaluateFrontendPaymentRule('ONLINE', 'CASHFREE');
    assert.equal(onlineCf.ok, true);
    assert.equal(onlineCf.initialStatus, 'PENDING_PAYMENT');
    assert.equal(onlineCf.initialPaymentStatus, 'PENDING');

    const offlineCash = evaluateFrontendPaymentRule('OFFLINE', 'CASH');
    assert.equal(offlineCash.ok, true);
    assert.equal(offlineCash.initialStatus, 'PENDING');
    assert.equal(offlineCash.initialPaymentStatus, 'PAYMENT_DUE');

    const offlineCf = evaluateFrontendPaymentRule('OFFLINE', 'CASHFREE');
    assert.equal(offlineCf.ok, true);
    assert.equal(offlineCf.initialStatus, 'PENDING_PAYMENT');
    assert.equal(offlineCf.initialPaymentStatus, 'PENDING');
  });

  it('prevents Online Puja confirmation before PAID and blocks manual Admin PAID override on Cashfree/Online', () => {
    assert.equal(canConfirmBookingWithoutPaid({ pujaMode: 'ONLINE', paymentStatus: 'PENDING' }), false);
    assert.equal(canConfirmBookingWithoutPaid({ pujaMode: 'ONLINE', paymentStatus: 'FAILED' }), false);
    assert.equal(canConfirmBookingWithoutPaid({ pujaMode: 'ONLINE', paymentStatus: 'PAID' }), true);
    assert.equal(canConfirmBookingWithoutPaid({ pujaMode: 'OFFLINE', paymentStatus: 'PAYMENT_DUE' }), true);

    assert.equal(
      canManualMarkPaidByAdmin({ pujaMode: 'ONLINE', paymentMethod: 'CASHFREE', paymentStatus: 'PENDING' }).ok,
      false
    );
    assert.equal(
      canManualMarkPaidByAdmin({ pujaMode: 'OFFLINE', paymentMethod: 'CASHFREE', paymentStatus: 'PENDING' }).ok,
      false
    );
    assert.equal(
      canManualMarkPaidByAdmin({ pujaMode: 'OFFLINE', paymentMethod: 'CASH', paymentStatus: 'PAYMENT_DUE' }).ok,
      true
    );
    assert.equal(
      canManualMarkPaidByAdmin({ pujaMode: 'OFFLINE', paymentMethod: 'CASH', paymentStatus: 'PAID' }).ok,
      false
    );
  });

  it('shows Retry/Pay Now only for eligible unpaid online bookings', () => {
    assert.equal(
      canShowRetryPayment({ pujaMode: 'ONLINE', paymentMethod: 'CASHFREE', paymentStatus: 'PENDING', status: 'PENDING_PAYMENT' }),
      true
    );
    assert.equal(
      canShowRetryPayment({ pujaMode: 'ONLINE', paymentMethod: 'CASHFREE', paymentStatus: 'FAILED', status: 'PENDING_PAYMENT' }),
      true
    );
    assert.equal(
      canShowRetryPayment({ pujaMode: 'ONLINE', paymentMethod: 'CASHFREE', paymentStatus: 'PAID', status: 'CONFIRMED' }),
      false
    );
    assert.equal(
      canShowRetryPayment({ pujaMode: 'OFFLINE', paymentMethod: 'CASH', paymentStatus: 'PAYMENT_DUE', status: 'PENDING' }),
      false
    );
    assert.equal(
      canShowRetryPayment({ pujaMode: 'ONLINE', paymentMethod: 'CASHFREE', paymentStatus: 'CANCELLED', status: 'CANCELLED' }),
      false
    );
  });

  it('formats labels and normalizes cash/paid checks', () => {
    assert.equal(isCashMethod('CASH'), true);
    assert.equal(isCashMethod('CASH_AT_TEMPLE'), true);
    assert.equal(isCashMethod('CASHFREE'), false);
    assert.equal(isPaidStatus('PAID'), true);
    assert.equal(isPaidStatus('DEMO_PAID'), true);
    assert.equal(isPaidStatus('PAYMENT_DUE'), false);
    assert.equal(formatPaymentMethodLabel('CASHFREE'), 'Cashfree (Online)');
    assert.equal(formatPaymentMethodLabel('CASH'), 'Cash (Pay at Venue)');
  });
});

describe('Backend payment rules (pure JS)', () => {
  it('enforces Online+Cash rejection and normalizes legacy method aliases', () => {
    assert.equal(normalizePaymentChoice('CASH_AT_TEMPLE'), 'CASH');
    assert.equal(normalizePaymentChoice('UPI'), 'CASHFREE');
    assert.equal(evaluateBookingPaymentPolicy('ONLINE', 'CASH').ok, false);
    assert.equal(evaluateBookingPaymentPolicy('ONLINE', 'CASH_AT_TEMPLE').ok, false);
    assert.equal(evaluateBookingPaymentPolicy('OFFLINE', 'CASH').initialPaymentStatus, 'PAYMENT_DUE');
    assert.equal(evaluateBookingPaymentPolicy('OFFLINE', 'CASHFREE').initialBookingStatus, 'PENDING_PAYMENT');
    assert.equal(evaluateBookingPaymentPolicy('ONLINE', 'CASHFREE').requiresOnlineCheckout, true);
  });

  it('enforces confirmation, cash receipt, retry, amount matching, and return origin validation', () => {
    assert.equal(canTransitionOnlineBookingToConfirmed({ pujaMode: 'ONLINE', paymentStatus: 'PENDING' }), false);
    assert.equal(canTransitionOnlineBookingToConfirmed({ pujaMode: 'ONLINE', paymentStatus: 'PAID' }), true);

    assert.equal(
      canAdminMarkCashReceived(
        { pujaMode: 'ONLINE', gateway: 'cashfree', status: 'PENDING' },
        { pujaMode: 'ONLINE' }
      ).ok,
      false
    );
    assert.equal(
      canAdminMarkCashReceived(
        { pujaMode: 'OFFLINE', gateway: 'cashfree', status: 'PENDING' },
        { pujaMode: 'OFFLINE' }
      ).ok,
      false
    );
    assert.equal(
      canAdminMarkCashReceived(
        { pujaMode: 'OFFLINE', gateway: 'cash', status: 'PAYMENT_DUE' },
        { pujaMode: 'OFFLINE' }
      ).ok,
      true
    );

    assert.equal(canRetryPaymentForBooking({ status: 'PENDING_PAYMENT', paymentStatus: 'FAILED', paymentMethod: 'CASHFREE' }).ok, true);
    assert.equal(canRetryPaymentForBooking({ status: 'CONFIRMED', paymentStatus: 'PAID', paymentMethod: 'CASHFREE' }).ok, false);
    assert.equal(canRetryPaymentForBooking({ status: 'PENDING', paymentStatus: 'PAYMENT_DUE', paymentMethod: 'CASH', pujaMode: 'OFFLINE' }).ok, false);

    assert.equal(amountsMatch(2500, 2500.0), true);
    assert.equal(amountsMatch(2500, 2499.99), false);

    assert.equal(isValidReturnOrigin('http://localhost:3000/book-puja', ['http://localhost:3000']), true);
    assert.equal(isValidReturnOrigin('https://evil.example.com/phish', ['http://localhost:3000']), false);
  });
});

describe('Backend Cashfree service helpers (pure JS)', () => {
  it('generates unique Cashfree-safe order IDs and normalizes Indian phone numbers', () => {
    const id1 = generateCashfreeOrderId('UJP-20261229-ABC123', 1);
    const id2 = generateCashfreeOrderId('UJP-20261229-ABC123', 2);
    assert.notEqual(id1, id2);
    assert.ok(id1.length <= 45);
    assert.match(id1, /^[A-Za-z0-9_-]+$/);

    assert.equal(normalizeIndianPhone('+91 98765-43210'), '9876543210');
    assert.equal(normalizeIndianPhone('09876543210'), '9876543210');
  });

  it('verifies valid Cashfree HMAC-SHA256 webhook signatures and rejects tampered/stale ones', () => {
    const secret = 'cf_test_webhook_secret_123';
    const rawBody = JSON.stringify({
      type: 'PAYMENT_SUCCESS_WEBHOOK',
      data: { order: { order_id: 'ORD_1', order_amount: 1500 } },
    });
    const ts = String(Date.now());
    const validSig = crypto.createHmac('sha256', secret).update(`${ts}${rawBody}`).digest('base64');

    assert.equal(
      verifyCashfreeWebhookSignature({
        rawBody,
        timestampHeader: ts,
        signatureHeader: validSig,
        secretOverride: secret,
      }).valid,
      true
    );
    // Tampered payload
    assert.equal(
      verifyCashfreeWebhookSignature({
        rawBody: rawBody + ' ',
        timestampHeader: ts,
        signatureHeader: validSig,
        secretOverride: secret,
      }).valid,
      false
    );
    // Stale timestamp (> 5 minutes old)
    const staleTs = String(Date.now() - 10 * 60 * 1000);
    const staleSig = crypto.createHmac('sha256', secret).update(`${staleTs}${rawBody}`).digest('base64');
    assert.equal(
      verifyCashfreeWebhookSignature({
        rawBody,
        timestampHeader: staleTs,
        signatureHeader: staleSig,
        secretOverride: secret,
      }).valid,
      false
    );
    // Missing signature
    assert.equal(
      verifyCashfreeWebhookSignature({
        rawBody,
        timestampHeader: ts,
        signatureHeader: '',
        secretOverride: secret,
      }).valid,
      false
    );
  });

  it('resolves Cashfree order & payments accurately and rejects amount mismatches', () => {
    const resolveOutcome = resolvePaymentOutcomeFromCashfree as (args: {
      cfOrder: Record<string, unknown>;
      cfPayments?: Record<string, unknown>[];
      expectedAmount: number;
      expectedCurrency?: string;
    }) => {
      status: string;
      reason: string;
      cfPayment: Record<string, unknown> | null;
      amountMismatch: boolean;
    };

    const paid = resolveOutcome({
      cfOrder: { order_status: 'PAID', order_amount: 2100, order_currency: 'INR', cf_order_id: 'cf_123' },
      cfPayments: [{ payment_status: 'SUCCESS', payment_amount: 2100, cf_payment_id: 'pay_99', bank_reference: 'UTR123', payment_group: 'upi' }],
      expectedAmount: 2100,
    });
    assert.equal(paid.status, 'PAID');
    assert.equal(paid.amountMismatch, false);
    assert.equal(paid.cfPayment?.cf_payment_id, 'pay_99');

    const mismatch = resolveOutcome({
      cfOrder: { order_status: 'PAID', order_amount: 100, order_currency: 'INR', cf_order_id: 'cf_123' },
      cfPayments: [{ payment_status: 'SUCCESS', payment_amount: 100, cf_payment_id: 'pay_99' }],
      expectedAmount: 2100,
    });
    assert.equal(mismatch.status, 'FAILED');
    assert.equal(mismatch.amountMismatch, true);

    const dropped = resolveOutcome({
      cfOrder: { order_status: 'EXPIRED', order_amount: 2100, order_currency: 'INR' },
      cfPayments: [{ payment_status: 'USER_DROPPED', payment_amount: 2100, payment_message: 'Cancelled by user' }],
      expectedAmount: 2100,
    });
    assert.equal(dropped.status, 'CANCELLED');

    const pending = resolveOutcome({
      cfOrder: { order_status: 'ACTIVE', order_amount: 2100, order_currency: 'INR' },
      cfPayments: [],
      expectedAmount: 2100,
    });
    assert.equal(pending.status, 'PENDING');
  });
});
