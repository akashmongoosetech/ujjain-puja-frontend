import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculatePriceBreakdown,
  generateDemoBookingId,
  getSampleSlotAvailability,
  isDateSelectable,
  prependDemoBooking,
} from './booking';
import type { DemoBooking } from '../types';

test('calculatePriceBreakdown computes tax and group arrangement fee correctly', () => {
  const smallGroup = calculatePriceBreakdown(5100, 2, 0.05, 251);
  assert.equal(smallGroup.basePrice, 5100);
  assert.equal(smallGroup.convenienceFee, 251);
  assert.equal(smallGroup.sampleTax, Math.round((5100 + 251) * 0.05));
  assert.equal(smallGroup.totalAmount, 5100 + 251 + smallGroup.sampleTax);

  const largerGroup = calculatePriceBreakdown(5100, 6, 0.05, 251);
  assert.equal(largerGroup.convenienceFee, 251 + 2 * 200);
});

test('calculatePriceBreakdown handles zero base price safely', () => {
  const result = calculatePriceBreakdown(0, 1);
  assert.equal(result.convenienceFee, 0);
  assert.equal(result.sampleTax, 0);
  assert.equal(result.totalAmount, 0);
});

test('generateDemoBookingId produces deterministic format with UJP prefix', () => {
  const id = generateDemoBookingId('2026-12-25', 42);
  assert.equal(id, 'UJP-261225-1042');
});

test('isDateSelectable rejects past dates and invalid formats', () => {
  assert.equal(isDateSelectable('2026-12-24', '2026-12-24'), true);
  assert.equal(isDateSelectable('2026-12-30', '2026-12-24'), true);
  assert.equal(isDateSelectable('2026-12-23', '2026-12-24'), false);
  assert.equal(isDateSelectable('invalid', '2026-12-24'), false);
});

test('getSampleSlotAvailability returns all three time periods', () => {
  const slots = getSampleSlotAvailability('2026-12-25');
  assert.equal(slots.length, 3);
  assert.deepEqual(
    slots.map((s) => s.slot),
    ['Morning', 'Afternoon', 'Evening']
  );
  assert.equal(slots[0].available, true);
});

test('prependDemoBooking puts latest booking first and deduplicates by bookingId', () => {
  const makeBooking = (id: string): DemoBooking => ({
    bookingId: id,
    createdAt: '2026-12-24T10:00:00Z',
    pujaSlug: 'mangal-dosh-puja',
    pujaName: 'Mangal Dosh Puja',
    packageId: 'standard',
    packageName: 'Standard Vedic',
    basePrice: 3500,
    sampleTax: 188,
    convenienceFee: 251,
    totalAmount: 3939,
    date: '2026-12-28',
    timeSlot: 'Morning',
    devotee: {
      fullName: 'Aarav Sharma',
      mobile: '9876543210',
      whatsapp: '9876543210',
      email: 'aarav@example.com',
      gender: 'Male',
      gotra: 'Bharadwaj',
      city: 'Indore',
      state: 'Madhya Pradesh',
      country: 'India',
    },
    preferences: {
      devoteeCount: 2,
      priestPreference: 'No Preference',
      locationPreference: 'Temple Courtyard (Ujjain)',
      specialRequirements: '',
      additionalInstructions: '',
    },
    status: 'Demo Request Confirmed',
  });

  const list = prependDemoBooking([makeBooking('UJP-1')], makeBooking('UJP-2'));
  assert.equal(list[0].bookingId, 'UJP-2');
  assert.equal(list.length, 2);

  const deduped = prependDemoBooking(list, makeBooking('UJP-1'));
  assert.equal(deduped[0].bookingId, 'UJP-1');
  assert.equal(deduped.length, 2);
});
