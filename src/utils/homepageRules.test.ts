import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_HOMEPAGE_CONFIG,
  clampRating,
  formatHomepageError,
  getInitials,
  isSafeHomepageUrl,
  moveArrayItem,
  normalizeServiceOrder,
  sanitizeDisplayUrl,
  validateHomepageConfigForAdmin,
  validateTestimonialSubmission,
} from './homepageRules';
import {
  formatPublicBlogSummary,
  formatPublicPujaSummary,
  formatPublicTestimonial,
  isSafeUrl,
  mergeHomepageSettings,
  normalizeFeaturedKeys,
} from '../../../ujjain-pooja-backend/src/services/homepageRules.js';

test('isSafeHomepageUrl blocks unsafe schemes and protocol-relative URLs', () => {
  assert.equal(isSafeHomepageUrl('/pujas'), true);
  assert.equal(isSafeHomepageUrl('https://example.com/image.jpg'), true);
  assert.equal(isSafeHomepageUrl('#our-services', { allowHash: true }), true);
  assert.equal(isSafeHomepageUrl('#our-services', { allowHash: false }), false);
  assert.equal(isSafeHomepageUrl('javascript:alert(1)', { allowHash: true }), false);
  assert.equal(isSafeHomepageUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeHomepageUrl('//evil.example.com/x.js'), false);
  assert.equal(sanitizeDisplayUrl('javascript:alert(1)', '/safe'), '/safe');
});

test('backend isSafeUrl matches strict URL allowlist', () => {
  assert.equal(isSafeUrl('/assets/taxi/taxi-hero-ujjain.jpg'), true);
  assert.equal(isSafeUrl('https://cdn.example.org/photo.webp'), true);
  assert.equal(isSafeUrl('#our-services', { allowHash: true }), true);
  assert.equal(isSafeUrl('vbscript:msgbox(1)'), false);
  assert.equal(isSafeUrl('file:///etc/passwd'), false);
  assert.equal(isSafeUrl('//attacker.test'), false);
});

test('normalizeServiceOrder preserves distinct valid services and appends missing ones', () => {
  assert.deepEqual(normalizeServiceOrder(['cab', 'puja', 'cab', 'unknown']), [
    'cab',
    'puja',
    'kundli',
    'taxi',
  ]);
});

test('moveArrayItem reorders cleanly without mutating source', () => {
  const src = ['puja', 'kundli', 'taxi', 'cab'];
  const moved = moveArrayItem(src, 3, 1);
  assert.deepEqual(moved, ['puja', 'cab', 'kundli', 'taxi']);
  assert.deepEqual(src, ['puja', 'kundli', 'taxi', 'cab']);
});

test('normalizeFeaturedKeys accepts only allowed built-in keys and puja slugs', () => {
  assert.deepEqual(
    normalizeFeaturedKeys([
      'service:taxi',
      'puja:mangal-dosh-puja',
      'service:taxi',
      'puja:INVALID SLUG!',
      'service:admin',
      'service:cab',
    ]),
    ['service:taxi', 'puja:mangal-dosh-puja', 'service:cab']
  );
});

test('public serializers exclude private and internal fields', () => {
  const testimonial = formatPublicTestimonial({
    _id: 't1',
    name: 'Devotee',
    city: 'Ujjain',
    rating: 9,
    content: 'Calm and respectful ritual arrangement.',
    email: 'private@example.com',
    adminNote: 'Internal note',
    userId: 'u-secret',
    profileImageUrl: 'javascript:alert(1)',
    status: 'APPROVED',
  });
  assert.ok(testimonial);
  assert.equal(testimonial.rating, 5);
  assert.equal(testimonial.profileImageUrl, '');
  assert.equal('email' in testimonial, false);
  assert.equal('adminNote' in testimonial, false);
  assert.equal('userId' in testimonial, false);

  const blog = formatPublicBlogSummary({
    _id: 'b1',
    slug: 'ujjain-guide',
    title: 'Ujjain Guide',
    excerpt: 'Overview',
    featuredImage: '/assets/img.jpg',
    createdBy: 'admin-id',
  });
  assert.ok(blog);
  assert.equal('createdBy' in blog, false);

  const puja = formatPublicPujaSummary({
    _id: 'p1',
    slug: 'rudrabhishek',
    name: 'Rudrabhishek',
    startingPrice: 2100,
    internalNotes: 'secret',
  });
  assert.ok(puja);
  assert.equal('internalNotes' in puja, false);
});

test('mergeHomepageSettings falls back safely on bad URLs and out-of-range limits', () => {
  const merged = mergeHomepageSettings({
    hero: {
      heading: 'Custom Heading',
      backgroundImage: 'javascript:alert(1)',
      primaryCtaLink: '//evil.com',
    },
    services: {
      pujaLimit: 99,
      displayOrder: ['taxi', 'cab'],
    },
    blogs: {
      count: 0,
      mode: 'INVALID',
    },
    testimonials: {
      count: 50,
      displayStyle: 'BAD',
    },
  });

  assert.equal(merged.hero.heading, 'Custom Heading');
  assert.ok(merged.hero.backgroundImage.startsWith('/'));
  assert.equal(merged.hero.primaryCtaLink, '#our-services');
  assert.equal(merged.services.pujaLimit, 8);
  assert.deepEqual(merged.services.displayOrder, ['taxi', 'cab', 'puja', 'kundli']);
  assert.equal(merged.blogs.count, 1);
  assert.equal(merged.blogs.mode, 'LATEST');
  assert.equal(merged.testimonials.count, 12);
  assert.equal(merged.testimonials.displayStyle, 'CAROUSEL');
});

test('validateTestimonialSubmission rejects short content, bad email, and unsafe image URLs', () => {
  const errors = validateTestimonialSubmission({
    name: 'A',
    rating: 6,
    content: 'Too short',
    email: 'not-an-email',
    profileImageUrl: 'javascript:alert(1)',
  });
  assert.ok(errors.name);
  assert.ok(errors.rating);
  assert.ok(errors.content);
  assert.ok(errors.email);
  assert.ok(errors.profileImageUrl);

  const validErrors = validateTestimonialSubmission({
    name: 'Aarav Mehta',
    rating: 5,
    content: 'Very peaceful ritual guidance and timely support throughout.',
    email: 'aarav@example.com',
  });
  assert.deepEqual(validErrors, {});
});

test('validateHomepageConfigForAdmin flags invalid hero config and passes default config', () => {
  assert.deepEqual(validateHomepageConfigForAdmin(DEFAULT_HOMEPAGE_CONFIG), []);
  const bad = {
    ...DEFAULT_HOMEPAGE_CONFIG,
    hero: { ...DEFAULT_HOMEPAGE_CONFIG.hero, heading: '', primaryCtaLink: 'javascript:void(0)' },
  };
  assert.ok(validateHomepageConfigForAdmin(bad).length >= 2);
});

test('clampRating, getInitials, and formatHomepageError handle edge cases', () => {
  assert.equal(clampRating(0), 1);
  assert.equal(clampRating(5.8), 5);
  assert.equal(getInitials('Rohan Sharma'), 'RS');
  assert.equal(getInitials('Aditi'), 'AD');
  assert.match(formatHomepageError({ code: 'API_DISABLED' }), /not connected/i);
  assert.equal(formatHomepageError({ message: 'Server unavailable' }), 'Server unavailable');
});
