import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canViewMeetingLink,
  getAvailableModes,
  getModePackagePrice,
  getRemainingModeCapacity,
  isSafeMeetingLink,
  resolveBookingMode,
  validateBookingModeSelection,
} from './pujaMode';
import type { Puja } from '../types';
import type { ManagedBooking } from '../auth/authTypes';

const BASE_PUJA: Puja = {
  id: 'puja-test',
  slug: 'test-puja',
  name: 'Test Puja',
  sanskritName: 'परीक्षण पूजा',
  category: 'shiva-pujas',
  shortDescription: 'Test',
  intro: 'Test',
  image: '/test.jpg',
  imageAlt: 'Test',
  startingPrice: 4000,
  duration: '2 Hours',
  popularity: 80,
  location: 'Main Temple, Ujjain',
  recommendedDays: 'Mondays',
  muhuratNote: 'Morning',
  about: [],
  significance: '',
  whyPerformed: [],
  whoShouldConsider: [],
  traditionalBenefits: [],
  vidhiSteps: [],
  samagri: [],
  includedInBooking: [],
  packages: [
    { id: 'essential', name: 'Essential', subtitle: '', price: 4000, pandits: '1', duration: '2h', samagriIncluded: true, includes: [] },
    { id: 'sampurna', name: 'Sampurna', subtitle: '', price: 6000, pandits: '2', duration: '3h', samagriIncluded: true, includes: [] },
  ],
  faqs: [],
  reviews: [],
  relatedSlugs: [],
  modeConfig: {
    onlineEnabled: true,
    offlineEnabled: true,
    onlinePrice: 3000,
    offlinePrice: 4000,
    onlineCapacity: 2,
    offlineCapacity: 1,
    offlineLocation: 'Mangalnath Pavilion, Ujjain',
    onlineInstructions: 'Join 10 mins early.',
    availableTimeSlots: ['Morning', 'Evening'],
  },
};

test('getAvailableModes supports both, online-only, offline-only, and neither', () => {
  assert.deepEqual(getAvailableModes(BASE_PUJA), ['ONLINE', 'OFFLINE']);

  const onlineOnly: Puja = { ...BASE_PUJA, modeConfig: { ...BASE_PUJA.modeConfig!, offlineEnabled: false } };
  assert.deepEqual(getAvailableModes(onlineOnly), ['ONLINE']);

  const offlineOnly: Puja = { ...BASE_PUJA, modeConfig: { ...BASE_PUJA.modeConfig!, onlineEnabled: false } };
  assert.deepEqual(getAvailableModes(offlineOnly), ['OFFLINE']);

  const neither: Puja = {
    ...BASE_PUJA,
    modeConfig: { ...BASE_PUJA.modeConfig!, onlineEnabled: false, offlineEnabled: false },
  };
  assert.deepEqual(getAvailableModes(neither), []);
});

test('validateBookingModeSelection rejects disabled mode, neither enabled, and missing mode', () => {
  const onlineOnly: Puja = { ...BASE_PUJA, modeConfig: { ...BASE_PUJA.modeConfig!, offlineEnabled: false } };
  assert.equal(
    validateBookingModeSelection({
      puja: onlineOnly,
      mode: 'OFFLINE',
      date: '2026-12-30',
      timeSlot: 'Morning',
      attendeeCount: 2,
      bookings: [],
    }).ok,
    false
  );

  const neither: Puja = {
    ...BASE_PUJA,
    modeConfig: { ...BASE_PUJA.modeConfig!, onlineEnabled: false, offlineEnabled: false },
  };
  assert.equal(
    validateBookingModeSelection({
      puja: neither,
      mode: 'ONLINE',
      date: '2026-12-30',
      timeSlot: 'Morning',
      attendeeCount: 1,
      bookings: [],
    }).ok,
    false
  );

  assert.equal(
    validateBookingModeSelection({
      puja: BASE_PUJA,
      mode: null,
      date: '2026-12-30',
      timeSlot: 'Morning',
      attendeeCount: 1,
      bookings: [],
    }).ok,
    false
  );
});

test('getModePackagePrice computes distinct mode pricing scaled by package tier', () => {
  assert.equal(getModePackagePrice(BASE_PUJA, BASE_PUJA.packages[0], 'ONLINE'), 3000);
  assert.equal(getModePackagePrice(BASE_PUJA, BASE_PUJA.packages[0], 'OFFLINE'), 4000);
  assert.equal(getModePackagePrice(BASE_PUJA, BASE_PUJA.packages[1], 'ONLINE'), 4500);
  assert.equal(getModePackagePrice(BASE_PUJA, BASE_PUJA.packages[1], 'OFFLINE'), 6000);
});

test('capacity enforcement ignores cancelled/rejected and blocks full mode on same date', () => {
  const existing: Pick<ManagedBooking, 'pujaId' | 'pujaMode' | 'preferredDate' | 'confirmedDate' | 'status'>[] = [
    { pujaId: 'puja-test', pujaMode: 'OFFLINE', preferredDate: '2026-12-30', status: 'CONFIRMED' },
    { pujaId: 'puja-test', pujaMode: 'ONLINE', preferredDate: '2026-12-30', status: 'CANCELLED' },
  ];
  assert.equal(getRemainingModeCapacity(BASE_PUJA, existing, 'OFFLINE', '2026-12-30'), 0);
  assert.equal(getRemainingModeCapacity(BASE_PUJA, existing, 'ONLINE', '2026-12-30'), 2);
  assert.equal(
    validateBookingModeSelection({
      puja: BASE_PUJA,
      mode: 'OFFLINE',
      date: '2026-12-30',
      timeSlot: 'Morning',
      attendeeCount: 2,
      bookings: existing,
    }).ok,
    false
  );
});

test('isSafeMeetingLink allows only https (or empty) and blocks javascript/data schemes', () => {
  assert.equal(isSafeMeetingLink(''), true);
  assert.equal(isSafeMeetingLink('https://meet.google.com/abc-defg-hij'), true);
  assert.equal(isSafeMeetingLink('javascript:alert(1)'), false);
  assert.equal(isSafeMeetingLink('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeMeetingLink('http://insecure.example.com/room'), false);
});

test('canViewMeetingLink protects meeting URL until authorized and restricts ownership', () => {
  const pendingOnline = {
    userId: 'USR-1001',
    pujaMode: 'ONLINE' as const,
    status: 'PENDING' as const,
    onlineDetails: { meetingLink: 'https://meet.google.com/xyz-1234', onlineStatus: 'LINK_SHARED' as const },
  };
  const confirmedOnline = { ...pendingOnline, status: 'CONFIRMED' as const };

  assert.equal(canViewMeetingLink('USER', 'USR-1001', pendingOnline), false);
  assert.equal(canViewMeetingLink('USER', 'USR-1001', confirmedOnline), true);
  assert.equal(canViewMeetingLink('USER', 'USR-9999', confirmedOnline), false);
  assert.equal(canViewMeetingLink('ADMIN', 'ADM-001', pendingOnline), true);
});

test('resolveBookingMode handles legacy bookings without pujaMode safely', () => {
  assert.equal(resolveBookingMode({}), null);
  assert.equal(resolveBookingMode({ pujaMode: 'ONLINE' }), 'ONLINE');
  assert.equal(resolveBookingMode({ pujaMode: 'OFFLINE' }), 'OFFLINE');
});
