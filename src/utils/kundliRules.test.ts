import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_KUNDLI_PRICE_INR,
  formatBirthDateDisplay,
  formatBirthTimeDisplay,
  formatKundliAmount,
  formatKundliApiError,
  getKundliPaymentTone,
  getKundliStatusLabel,
  getKundliStatusTone,
  isSafeExternalDeliveryUrl,
  validateKundliBirthDate,
  validateKundliBirthTime,
} from './kundliRules.ts';
import {
  canRetryKundliPayment,
  canTransitionKundliStatus,
  formatUserSafeKundliRequest,
  generateKundliRequestCode,
  sanitizePlainText,
  validateBirthDate,
  validateBirthTime12Hour,
  validateDeliveryUrl,
} from '../../../ujjain-pooja-backend/src/services/kundliRules.js';

test('frontend & backend birth date validation prevents timezone shifts and invalid dates', () => {
  const fixedNow = new Date('2026-06-15T23:55:00Z');

  assert.equal(validateKundliBirthDate('1995-08-19', fixedNow).valid, true);
  assert.equal(validateBirthDate('1995-08-19', fixedNow).valid, true);
  assert.equal(validateBirthDate('1995-08-19', fixedNow).dateString, '1995-08-19');
  assert.equal(validateBirthDate('2026-06-15', fixedNow).valid, true);

  // Invalid calendar dates (e.g. Feb 30, Feb 29 on non-leap year)
  assert.equal(validateKundliBirthDate('2020-02-30', fixedNow).valid, false);
  assert.equal(validateBirthDate('2020-02-30', fixedNow).valid, false);
  assert.equal(validateKundliBirthDate('2023-02-29', fixedNow).valid, false);
  assert.equal(validateBirthDate('2024-02-29', fixedNow).valid, true);

  // Future dates and pre-1900 dates blocked
  assert.equal(validateKundliBirthDate('2026-06-16', fixedNow).valid, false);
  assert.equal(validateBirthDate('2026-06-16', fixedNow).valid, false);
  assert.equal(validateKundliBirthDate('1899-12-31', fixedNow).valid, false);
  assert.equal(validateBirthDate('1899-12-31', fixedNow).valid, false);

  // Display preserves literal YYYY-MM-DD without shifting day
  assert.equal(formatBirthDateDisplay('1995-01-01'), '1 Jan 1995');
  assert.equal(formatBirthDateDisplay('2000-12-31'), '31 Dec 2000');
});

test('12-hour birth time validation accepts HH:MM AM/PM and rejects 24-hour/invalid times', () => {
  assert.equal(validateKundliBirthTime('07:45', 'AM').valid, true);
  assert.equal(validateBirthTime12Hour('12:00', 'pm').valid, true);
  assert.equal(validateBirthTime12Hour('12:00', 'pm').birthTimePeriod, 'PM');
  assert.equal(validateKundliBirthTime('01:59', 'PM').valid, true);

  assert.equal(validateKundliBirthTime('00:30', 'AM').valid, false);
  assert.equal(validateBirthTime12Hour('13:15', 'PM').valid, false);
  assert.equal(validateKundliBirthTime('7:45', 'AM').valid, false);
  assert.equal(validateBirthTime12Hour('07:60', 'AM').valid, false);
  assert.equal(validateBirthTime12Hour('07:45', 'NOON').valid, false);

  assert.equal(formatBirthTimeDisplay('07:45', 'AM'), '07:45 AM');
});

test('delivery URL validation allows safe external HTTPS/HTTP and blocks unsafe/internal URLs', () => {
  assert.equal(validateDeliveryUrl('').valid, true);
  assert.equal(validateDeliveryUrl('https://cdn.example.com/kundli/report.pdf').valid, true);
  assert.equal(isSafeExternalDeliveryUrl('https://cdn.example.com/kundli/report.pdf'), true);

  assert.equal(validateDeliveryUrl('javascript:alert(1)').valid, false);
  assert.equal(validateDeliveryUrl('data:text/html,<script>alert(1)</script>').valid, false);
  assert.equal(validateDeliveryUrl('http://localhost:5000/report.pdf').valid, false);
  assert.equal(validateDeliveryUrl('http://127.0.0.1/report.pdf').valid, false);
  assert.equal(validateDeliveryUrl('http://192.168.1.10/report.pdf').valid, false);
  assert.equal(isSafeExternalDeliveryUrl('javascript:alert(1)'), false);
});

test('status transition rules strictly enforce NEW -> PROCESSING -> COMPLETED -> DELIVERED and require payment', () => {
  // Unpaid requests cannot advance to fulfillment states
  for (const target of ['NEW', 'PROCESSING', 'COMPLETED', 'DELIVERED']) {
    const res = canTransitionKundliStatus('PENDING_PAYMENT', target, 'PENDING');
    assert.equal(res.ok, false);
    assert.equal(res.code, 'PAYMENT_REQUIRED');
  }
  // Unpaid request can be cancelled
  assert.equal(canTransitionKundliStatus('PENDING_PAYMENT', 'CANCELLED', 'FAILED').ok, true);

  // Paid linear progression
  assert.equal(canTransitionKundliStatus('NEW', 'PROCESSING', 'PAID').ok, true);
  assert.equal(canTransitionKundliStatus('PROCESSING', 'COMPLETED', 'PAID').ok, true);
  assert.equal(canTransitionKundliStatus('COMPLETED', 'DELIVERED', 'PAID').ok, true);

  // Skipping or reversing steps is rejected
  assert.equal(canTransitionKundliStatus('NEW', 'COMPLETED', 'PAID').ok, false);
  assert.equal(canTransitionKundliStatus('NEW', 'DELIVERED', 'PAID').ok, false);
  assert.equal(canTransitionKundliStatus('PROCESSING', 'NEW', 'PAID').ok, false);
  assert.equal(canTransitionKundliStatus('DELIVERED', 'COMPLETED', 'PAID').ok, false);
  assert.equal(canTransitionKundliStatus('CANCELLED', 'NEW', 'PAID').ok, false);
});

test('retry payment guard prevents duplicate payment on paid or cancelled requests', () => {
  assert.equal(canRetryKundliPayment(null).ok, false);
  assert.equal(canRetryKundliPayment({ paymentStatus: 'PAID', requestStatus: 'NEW' }).code, 'ALREADY_PAID');
  assert.equal(
    canRetryKundliPayment({ paymentStatus: 'FAILED', requestStatus: 'CANCELLED' }).code,
    'REQUEST_CANCELLED'
  );
  assert.equal(
    canRetryKundliPayment({ paymentStatus: 'FAILED', requestStatus: 'PENDING_PAYMENT' }).ok,
    true
  );
  assert.equal(
    canRetryKundliPayment({ paymentStatus: 'PENDING', requestStatus: 'PENDING_PAYMENT' }).ok,
    true
  );
});

test('formatUserSafeKundliRequest strips admin secrets and hides delivery until DELIVERED', () => {
  const baseDoc = {
    _id: '507f1f77bcf86cd799439011',
    requestId: 'KND-2026-AB12CD',
    firstName: 'Aarav',
    lastName: 'Sharma',
    dateOfBirth: '1994-05-12',
    birthTime: '06:30',
    birthTimePeriod: 'AM',
    placeOfBirth: 'Ujjain, MP',
    amount: 500,
    currency: 'INR',
    paymentStatus: 'PAID',
    requestStatus: 'COMPLETED',
    adminNotes: 'Private pandit remark',
    assignedAdmin: 'admin-123',
    webhookEvents: [{ eventKey: 'evt_1' }],
    paymentSessionId: 'secret_session',
    deliveryMessage: 'Draft message',
    deliveryUrl: 'https://cdn.example.com/draft.pdf',
    statusHistory: [{ oldStatus: 'NEW', newStatus: 'PROCESSING', updatedAt: '2026-06-01T00:00:00Z', note: 'Started' }],
  };

  const completedSafe = formatUserSafeKundliRequest(baseDoc) as Record<string, unknown>;
  assert.equal('adminNotes' in completedSafe, false);
  assert.equal('assignedAdmin' in completedSafe, false);
  assert.equal('webhookEvents' in completedSafe, false);
  assert.equal('paymentSessionId' in completedSafe, false);
  assert.equal(completedSafe.deliveryMessage, '');
  assert.equal(completedSafe.deliveryUrl, '');

  const deliveredSafe = formatUserSafeKundliRequest({
    ...baseDoc,
    requestStatus: 'DELIVERED',
    deliveryMessage: 'Your Janam Kundli is ready.',
    deliveryUrl: 'https://cdn.example.com/final.pdf',
  });
  assert.equal(deliveredSafe.deliveryMessage, 'Your Janam Kundli is ready.');
  assert.equal(deliveredSafe.deliveryUrl, 'https://cdn.example.com/final.pdf');
});

test('request code, sanitization, pricing, labels, and API error formatters work cleanly', () => {
  const code = generateKundliRequestCode(new Date('2026-03-01T00:00:00Z'));
  assert.match(code, /^KND-2026-[A-F0-9]{6}$/);

  assert.equal(sanitizePlainText('  Hello <script>world</script>\u0000  ', 50), 'Hello scriptworld/script');
  assert.equal(DEFAULT_KUNDLI_PRICE_INR, 500);
  assert.equal(formatKundliAmount(500), '₹500');
  assert.equal(getKundliStatusLabel('PENDING_PAYMENT'), 'Pending Payment');
  assert.ok(getKundliStatusTone('DELIVERED').includes('emerald'));
  assert.ok(getKundliPaymentTone('FAILED').includes('rose'));
  assert.match(
    formatKundliApiError(new TypeError('Failed to fetch'), 'Fallback'),
    /Unable to reach the backend API server/
  );
  assert.equal(formatKundliApiError(new Error('Custom error'), 'Fallback'), 'Custom error');
});
