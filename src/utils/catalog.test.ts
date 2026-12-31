import test from 'node:test';
import assert from 'node:assert/strict';
import { filterAndSortPujas, getRelatedPujas } from './catalog';
import type { Puja } from '../types';

const samplePujas: Puja[] = [
  {
    id: '1',
    slug: 'mangal-dosh-puja',
    name: 'Mangal Dosh Puja',
    sanskritName: 'मंगल दोष पूजा',
    category: 'dosh-nivaran-pujas',
    shortDescription: 'Traditional Mars pacification ritual at Mangalnath.',
    intro: '',
    image: '',
    imageAlt: '',
    startingPrice: 3100,
    duration: '2–3 Hours',
    popularity: 98,
    featured: true,
    location: 'Ujjain',
    recommendedDays: 'Tuesday',
    muhuratNote: '',
    about: [],
    significance: '',
    whyPerformed: [],
    whoShouldConsider: [],
    traditionalBenefits: [],
    vidhiSteps: [],
    samagri: [],
    includedInBooking: [],
    packages: [],
    faqs: [],
    reviews: [],
    relatedSlugs: ['bhat-puja'],
  },
  {
    id: '2',
    slug: 'bhat-puja',
    name: 'Bhat Puja',
    sanskritName: 'भात पूजा',
    category: 'dosh-nivaran-pujas',
    shortDescription: 'Sacred rice offering ritual associated with Ujjain.',
    intro: '',
    image: '',
    imageAlt: '',
    startingPrice: 5100,
    duration: '2.5 Hours',
    popularity: 94,
    featured: true,
    location: 'Ujjain',
    recommendedDays: 'Tuesday',
    muhuratNote: '',
    about: [],
    significance: '',
    whyPerformed: [],
    whoShouldConsider: [],
    traditionalBenefits: [],
    vidhiSteps: [],
    samagri: [],
    includedInBooking: [],
    packages: [],
    faqs: [],
    reviews: [],
    relatedSlugs: ['mangal-dosh-puja'],
  },
  {
    id: '3',
    slug: 'rudrabhishek-puja',
    name: 'Rudrabhishek Puja',
    sanskritName: 'रुद्राभिषेक पूजा',
    category: 'shiva-pujas',
    shortDescription: 'Sacred abhishek offered to Lord Shiva.',
    intro: '',
    image: '',
    imageAlt: '',
    startingPrice: 9500,
    duration: '2 Hours',
    popularity: 96,
    featured: false,
    location: 'Ujjain',
    recommendedDays: 'Monday',
    muhuratNote: '',
    about: [],
    significance: '',
    whyPerformed: [],
    whoShouldConsider: [],
    traditionalBenefits: [],
    vidhiSteps: [],
    samagri: [],
    includedInBooking: [],
    packages: [],
    faqs: [],
    reviews: [],
    relatedSlugs: [],
  },
];

test('filterAndSortPujas filters by search query and category', () => {
  const byQuery = filterAndSortPujas(samplePujas, { query: 'mangalnath' });
  assert.equal(byQuery.length, 1);
  assert.equal(byQuery[0].slug, 'mangal-dosh-puja');

  const byCat = filterAndSortPujas(samplePujas, { category: 'shiva-pujas' });
  assert.equal(byCat.length, 1);
  assert.equal(byCat[0].slug, 'rudrabhishek-puja');
});

test('filterAndSortPujas respects price bands and sorting', () => {
  const mid = filterAndSortPujas(samplePujas, { priceBand: '4000-8000' });
  assert.equal(mid.length, 1);
  assert.equal(mid[0].slug, 'bhat-puja');

  const highToLow = filterAndSortPujas(samplePujas, { sort: 'price-desc' });
  assert.deepEqual(
    highToLow.map((p) => p.slug),
    ['rudrabhishek-puja', 'bhat-puja', 'mangal-dosh-puja']
  );

  const popular = filterAndSortPujas(samplePujas, { sort: 'popular' });
  assert.deepEqual(
    popular.map((p) => p.slug),
    ['mangal-dosh-puja', 'rudrabhishek-puja', 'bhat-puja']
  );
});

test('getRelatedPujas prioritizes explicit relatedSlugs and fills from same category', () => {
  const related = getRelatedPujas(samplePujas, samplePujas[0], 2);
  assert.equal(related.length, 1);
  assert.equal(related[0].slug, 'bhat-puja');
});
