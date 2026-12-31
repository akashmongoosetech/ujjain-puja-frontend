import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatPickupTime12h,
  formatTravelApiError,
  formatTravelDate,
  getTravelStatusLabel,
  getTravelStatusTone,
  isValidTravelEmail,
  normalizeIndianMobile,
  validateReturnDateString,
  validateRoutePair,
  validateTravelDateString,
} from './travelRules.ts';
import {
  canTransitionTravelStatus,
  escapeRegex,
  formatUserSafeCabBooking,
  formatUserSafeLocalTaxiBooking,
  generateTravelReference,
  isValidEmail,
  normalizeMobileNumber,
  sanitizePlainText,
  validatePickupTime,
  validateReturnDate,
  validateRouteCities,
  validateTravelDate,
} from '../../../ujjain-pooja-backend/src/services/travelBookingRules.js';

test('travel booking references follow TXI/CAB format and sanitize plain text', () => {
  const txRef = generateTravelReference('TXI', new Date('2026-04-01T00:00:00Z'));
  const cabRef = generateTravelReference('CAB', new Date('2026-04-01T00:00:00Z'));
  assert.match(txRef, /^TXI-2026-[A-F0-9]{6}$/);
  assert.match(cabRef, /^CAB-2026-[A-F0-9]{6}$/);
  assert.equal(sanitizePlainText('  <script>hi</script>\u0000 ', 50), 'scripthi/script');
  assert.equal(escapeRegex('a.b*c(d)'), 'a\\.b\\*c\\(d\\)');
});

test('mobile and email validators normalize Indian phone formats consistently', () => {
  assert.equal(normalizeIndianMobile('+91 98765 43210'), '9876543210');
  assert.equal(normalizeMobileNumber('919876543210'), '9876543210');
  assert.equal(normalizeIndianMobile('12345'), '');
  assert.equal(normalizeMobileNumber('5123456789'), '');
  assert.equal(isValidTravelEmail('devotee@example.com'), true);
  assert.equal(isValidEmail('bad-email'), false);
});

test('travel dates, pickup time, and return date rules prevent invalid and past dates', () => {
  const fixedNow = new Date('2026-06-15T10:00:00Z');
  assert.equal(validateTravelDate('2026-06-15', fixedNow).valid, true);
  assert.equal(validateTravelDateString('2026-06-20', fixedNow).valid, true);
  assert.equal(validateTravelDate('2026-06-14', fixedNow).valid, false);
  assert.equal(validateTravelDate('2026-02-30', fixedNow).valid, false);
  assert.equal(validateTravelDateString('2026-02-30', fixedNow).valid, false);

  assert.equal(validatePickupTime('08:30').valid, true);
  assert.equal(validatePickupTime('23:59').valid, true);
  assert.equal(validatePickupTime('24:00').valid, false);
  assert.equal(formatPickupTime12h('00:15'), '12:15 AM');
  assert.equal(formatPickupTime12h('14:05'), '02:05 PM');
  assert.equal(formatTravelDate('2026-08-09'), '9 Aug 2026');

  // Return date validation
  assert.equal(validateReturnDate(false, '2026-06-20', '', fixedNow).valid, true);
  assert.equal(validateReturnDate(true, '2026-06-20', '2026-06-19', fixedNow).valid, false);
  assert.equal(validateReturnDateString(true, '2026-06-20', '2026-06-20', fixedNow).valid, true);
  assert.equal(validateReturnDate(true, '2026-06-20', '2026-06-22', fixedNow).valid, true);
});

test('long-distance route validation rejects identical cities and allows custom hubs', () => {
  assert.equal(validateRouteCities('Ujjain', 'Indore').valid, true);
  assert.equal(validateRouteCities('Indore', 'Omkareshwar').valid, true);
  assert.equal(validateRouteCities('Nalkheda', 'Indore').valid, true);
  assert.equal(validateRoutePair('ujjain', 'Ujjain').valid, false);
  assert.equal(validateRouteCities('Ujjain', '  UJJAIN ').valid, false);
  assert.equal(validateRouteCities('U', 'Indore').valid, false);
});

test('status transitions follow PENDING -> CONTACTED -> CONFIRMED -> COMPLETED and allow cancellation', () => {
  assert.equal(canTransitionTravelStatus('PENDING', 'CONTACTED').ok, true);
  assert.equal(canTransitionTravelStatus('PENDING', 'CONFIRMED').ok, true);
  assert.equal(canTransitionTravelStatus('PENDING', 'CANCELLED').ok, true);
  assert.equal(canTransitionTravelStatus('CONTACTED', 'CONFIRMED').ok, true);
  assert.equal(canTransitionTravelStatus('CONFIRMED', 'COMPLETED').ok, true);

  // Blocked backwards or invalid jumps
  assert.equal(canTransitionTravelStatus('PENDING', 'COMPLETED').ok, false);
  assert.equal(canTransitionTravelStatus('CONFIRMED', 'PENDING').ok, false);
  assert.equal(canTransitionTravelStatus('COMPLETED', 'CANCELLED').ok, false);
  assert.equal(canTransitionTravelStatus('CANCELLED', 'CONFIRMED').ok, false);
  assert.equal(canTransitionTravelStatus('PENDING', 'PAID').ok, false);
});

test('user-safe serializers strip private adminNotes and internal statusHistory', () => {
  const taxiDoc = {
    _id: '507f1f77bcf86cd799439012',
    bookingReference: 'TXI-2026-AAA111',
    serviceType: 'UJJAIN_DARSHAN',
    fullName: 'Meera Joshi',
    mobileNumber: '9876543210',
    email: 'meera@example.com',
    pickupLocation: 'Ujjain Station',
    destination: 'Ujjain Temple Circuit',
    travelDate: '2026-07-01',
    pickupTime: '07:00',
    passengerCount: 4,
    numberOfDays: 1,
    preferredContactMethod: 'CALL',
    bookingStatus: 'CONFIRMED',
    adminNotes: 'Assigned driver Ramesh - internal phone',
    statusHistory: [{ oldStatus: 'PENDING', newStatus: 'CONFIRMED', changedBy: 'admin-id', note: 'Private note' }],
  };

  const safeTaxi = formatUserSafeLocalTaxiBooking(taxiDoc) as Record<string, unknown>;
  assert.equal('adminNotes' in safeTaxi, false);
  assert.equal('statusHistory' in safeTaxi, false);
  assert.equal('userId' in safeTaxi, false);
  assert.equal(safeTaxi.bookingReference, 'TXI-2026-AAA111');

  const cabDoc = {
    _id: '507f1f77bcf86cd799439013',
    bookingReference: 'CAB-2026-BBB222',
    fullName: 'Rohan Verma',
    mobileNumber: '9876543210',
    email: 'rohan@example.com',
    pickupCity: 'Indore',
    dropCity: 'Omkareshwar',
    pickupAddress: 'Indore Airport Terminal',
    dropAddress: 'Mamleshwar Ghat Parking',
    journeyDate: '2026-07-05',
    pickupTime: '06:30',
    returnJourneyRequired: false,
    returnDate: '2026-07-06',
    passengerCount: 3,
    cabPreference: 'SUV',
    bookingStatus: 'PENDING',
    adminNotes: 'Internal quoted margin note',
    statusHistory: [{ oldStatus: '', newStatus: 'PENDING', note: 'Internal' }],
  };

  const safeCab = formatUserSafeCabBooking(cabDoc) as Record<string, unknown>;
  assert.equal('adminNotes' in safeCab, false);
  assert.equal('statusHistory' in safeCab, false);
  assert.equal(safeCab.returnDate, '');
  assert.equal(safeCab.bookingReference, 'CAB-2026-BBB222');

  assert.equal(getTravelStatusLabel('CONTACTED'), 'Contacted');
  assert.ok(getTravelStatusTone('CONFIRMED').includes('emerald'));
  assert.match(formatTravelApiError(new TypeError('Failed to fetch'), 'Err'), /Unable to reach the backend/);
});
