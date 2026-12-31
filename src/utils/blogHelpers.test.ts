import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateBlogSlug,
  isSafeHttpOrRelativeUrl,
  isValidBlogSlug,
  parseCommaSeparatedList,
  resolveBlogSeo,
  sanitizeRichHtml,
} from './blogHelpers.ts';

// Verify pure-JS backend modules match identical security & SEO guarantees
import {
  isSafeUrl as backendIsSafeUrl,
  normalizeCommaList as backendNormalizeCommaList,
  sanitizeRichHtml as backendSanitizeRichHtml,
} from '../../../ujjain-pooja-backend/src/utils/htmlSanitizer.js';
import {
  formatPublicComment as backendFormatPublicComment,
  resolveBlogSeo as backendResolveBlogSeo,
  resolvePublishedAt as backendResolvePublishedAt,
  sanitizeBlogPayload as backendSanitizeBlogPayload,
} from '../../../ujjain-pooja-backend/src/services/blogService.js';

test('generateBlogSlug & isValidBlogSlug produce clean unique URL slugs', () => {
  assert.equal(
    generateBlogSlug('Complete Guide to Puja Booking in Ujjain!'),
    'complete-guide-to-puja-booking-in-ujjain'
  );
  assert.equal(generateBlogSlug('  ---Hello   World---  '), 'hello-world');
  assert.equal(isValidBlogSlug('complete-guide-2026'), true);
  assert.equal(isValidBlogSlug('Invalid Slug!'), false);
  assert.equal(isValidBlogSlug('-leading-hyphen'), false);
});

test('parseCommaSeparatedList & backend normalizeCommaList trim, dedupe, and drop empties', () => {
  const input = ' Puja, Spirituality , , Hindu Rituals, puja,  Ujjain , SPIRITUALITY ';
  const expected = ['Puja', 'Spirituality', 'Hindu Rituals', 'Ujjain'];
  assert.deepEqual(parseCommaSeparatedList(input), expected);
  assert.deepEqual(backendNormalizeCommaList(input), expected);
  assert.deepEqual(backendNormalizeCommaList(['  A ', 'a', '', 'B']), ['A', 'B']);
});

test('URL safety rejects javascript:, vbscript:, data:, and protocol-relative URLs', () => {
  for (const bad of [
    'javascript:alert(1)',
    'java\tscript:alert(1)',
    'JAVASCRIPT:void(0)',
    'vbscript:msgbox(1)',
    'data:text/html,<script>alert(1)</script>',
    '//evil.com/steal.js',
  ]) {
    assert.equal(isSafeHttpOrRelativeUrl(bad), false, `frontend should reject ${bad}`);
    assert.equal(backendIsSafeUrl(bad), false, `backend should reject ${bad}`);
  }
  for (const good of ['https://ujjayini-pooja.sosapient.in/img.jpg', 'http://example.com/a', '/assets/pic.png']) {
    assert.equal(isSafeHttpOrRelativeUrl(good), true, `frontend should allow ${good}`);
    assert.equal(backendIsSafeUrl(good), true, `backend should allow ${good}`);
  }
});

test('sanitizeRichHtml strips XSS payloads while preserving valid formatting & safe links', () => {
  const dirty = `
    <h2>Guide Heading</h2>
    <p onclick="alert(1)" style="color:red">Hello <strong>world</strong> &amp; <em>friends</em>.</p>
    <script>alert('xss')</script>
    <iframe src="https://evil.com"></iframe>
    <svg onload="alert(1)"><circle/></svg>
    <a href="javascript:alert(1)">Bad Link</a>
    <a href="https://ujjayini-pooja.sosapient.in" target="_blank" onclick="evil()">Good Link</a>
    <img src="https://ujjayini-pooja.sosapient.in/temple.jpg" alt="Temple" onerror="alert(1)" />
    <img src="data:image/svg+xml,<svg onload=alert(1)>" alt="Bad Img" />
    <ul><li>Item 1</li><li>Item 2</li></ul>
    <table><thead><tr><th onclick="x()">Col</th></tr></thead><tbody><tr><td>Val</td></tr></tbody></table>
  `;

  for (const sanitize of [sanitizeRichHtml, backendSanitizeRichHtml]) {
    const clean = sanitize(dirty);
    assert.ok(clean.includes('<h2>Guide Heading</h2>'));
    assert.ok(clean.includes('<strong>world</strong>'));
    assert.ok(clean.includes('<em>friends</em>'));
    assert.ok(clean.includes('<ul><li>Item 1</li><li>Item 2</li></ul>'));
    assert.ok(clean.includes('<table><thead><tr><th>Col</th></tr></thead><tbody><tr><td>Val</td></tr></tbody></table>'));
    assert.ok(clean.includes('<a href="https://ujjayini-pooja.sosapient.in" target="_blank" rel="noopener noreferrer">Good Link</a>'));
    assert.ok(clean.includes('<img src="https://ujjayini-pooja.sosapient.in/temple.jpg" alt="Temple" loading="lazy" />'));

    // Strictly absent XSS vectors
    assert.equal(/<script/i.test(clean), false);
    assert.equal(/<iframe/i.test(clean), false);
    assert.equal(/<svg/i.test(clean), false);
    assert.equal(/onclick/i.test(clean), false);
    assert.equal(/onerror/i.test(clean), false);
    assert.equal(/onload/i.test(clean), false);
    assert.equal(/javascript:/i.test(clean), false);
    assert.equal(/data:image/i.test(clean), false);
    assert.equal(/style=/i.test(clean), false);
  }
});

test('resolveBlogSeo applies every exact fallback rule and prefers explicit SEO fields', () => {
  const baseBlog = {
    title: 'Mahakal Lok Pilgrimage Guide',
    slug: 'mahakal-lok-pilgrimage-guide',
    excerpt: 'Everything to know before visiting Ujjain.',
    featuredImage: 'https://ujjayini-pooja.sosapient.in/mahakal.jpg',
    seo: {
      metaTitle: '',
      metaDescription: '',
      canonicalUrl: '',
      ogTitle: '',
      ogDescription: '',
      ogImageUrl: '',
      twitterTitle: '',
      twitterDescription: '',
      twitterImageUrl: '',
      keywords: ['Ujjain', 'Mahakal', 'ujjain'],
    },
  };

  for (const resolve of [resolveBlogSeo, backendResolveBlogSeo]) {
    const r = resolve(baseBlog, 'https://ujjayini-pooja.sosapient.in');
    assert.equal(r.metaTitle, 'Mahakal Lok Pilgrimage Guide');
    assert.equal(r.metaDescription, 'Everything to know before visiting Ujjain.');
    assert.equal(r.canonicalUrl, 'https://ujjayini-pooja.sosapient.in/blog/mahakal-lok-pilgrimage-guide');
    assert.equal(r.ogTitle, 'Mahakal Lok Pilgrimage Guide');
    assert.equal(r.ogDescription, 'Everything to know before visiting Ujjain.');
    assert.equal(r.ogImageUrl, 'https://ujjayini-pooja.sosapient.in/mahakal.jpg');
    assert.equal(r.twitterTitle, 'Mahakal Lok Pilgrimage Guide');
    assert.equal(r.twitterDescription, 'Everything to know before visiting Ujjain.');
    assert.equal(r.twitterImageUrl, 'https://ujjayini-pooja.sosapient.in/mahakal.jpg');
    assert.deepEqual(r.keywords, ['Ujjain', 'Mahakal']);

    const custom = resolve(
      {
        ...baseBlog,
        seo: {
          metaTitle: 'Custom Meta Title',
          metaDescription: 'Custom Meta Desc',
          canonicalUrl: 'https://sosapient.in/blog/custom-path',
          ogTitle: 'Custom OG',
          ogDescription: '',
          ogImageUrl: 'https://ujjayini-pooja.sosapient.in/og.jpg',
          twitterTitle: '',
          twitterDescription: 'Custom TW Desc',
          twitterImageUrl: '',
          keywords: ['Puja', 'Online Puja'],
        },
      },
      'https://ujjayini-pooja.sosapient.in'
    );
    assert.equal(custom.metaTitle, 'Custom Meta Title');
    assert.equal(custom.metaDescription, 'Custom Meta Desc');
    assert.equal(custom.canonicalUrl, 'https://sosapient.in/blog/custom-path');
    assert.equal(custom.ogTitle, 'Custom OG');
    assert.equal(custom.ogDescription, 'Custom Meta Desc');
    assert.equal(custom.ogImageUrl, 'https://ujjayini-pooja.sosapient.in/og.jpg');
    assert.equal(custom.twitterTitle, 'Custom Meta Title');
    assert.equal(custom.twitterDescription, 'Custom TW Desc');
    assert.equal(custom.twitterImageUrl, 'https://ujjayini-pooja.sosapient.in/og.jpg');
  }
});

test('backend resolvePublishedAt preserves original publish date when editing published post', () => {
  const originalDate = new Date('2025-04-10T08:00:00.000Z');
  assert.equal(backendResolvePublishedAt(null, 'DRAFT'), null);
  assert.ok(backendResolvePublishedAt(null, 'PUBLISHED') instanceof Date);
  assert.equal(
    backendResolvePublishedAt({ publishedAt: originalDate }, 'PUBLISHED'),
    originalDate
  );
  assert.equal(
    backendResolvePublishedAt({ publishedAt: originalDate }, 'UNPUBLISHED'),
    originalDate
  );
});

test('backend formatPublicComment strictly strips private user fields (email/mobile/password)', () => {
  const publicComment = backendFormatPublicComment({
    _id: 'c1',
    blogId: 'b1',
    comment: 'Very insightful guide!',
    createdAt: new Date('2026-01-01T00:00:00Z'),
    userId: {
      firstName: 'Aarav',
      lastName: 'Sharma',
      username: 'aarav_s',
      email: 'secret@example.com',
      mobile: '9999999999',
      passwordHash: 'hashed',
      avatarUrl: '',
    },
  });

  assert.equal(publicComment.commenterName, 'Aarav Sharma');
  assert.equal('email' in publicComment, false);
  assert.equal('commenterEmail' in publicComment, false);
  assert.equal('mobile' in publicComment, false);
  assert.equal('passwordHash' in publicComment, false);
  assert.equal(JSON.stringify(publicComment).includes('secret@example.com'), false);
});

test('backend sanitizeBlogPayload validates sections, preserves order, and sanitizes XSS', () => {
  const payload = backendSanitizeBlogPayload({
    title: 'Navgraha Shanti Guide',
    excerpt: 'Overview of planetary harmony.',
    content: '<p>Main</p><script>alert(1)</script>',
    sections: [
      { heading: 'Step One', content: '<p>First</p>', imageUrl: 'https://example.com/1.jpg', imageAltText: 'One' },
      { heading: 'Step Two', content: '<p>Second</p><img src="javascript:alert(1)" />' },
    ],
    tags: 'Navgraha, Ujjain, navgraha ,',
    isFeatured: true,
    status: 'PUBLISHED',
    seo: {
      keywords: 'Navgraha Puja,  Ujjain , navgraha puja',
    },
  });

  assert.equal(payload.slug, 'navgraha-shanti-guide');
  assert.equal(payload.content, '<p>Main</p>');
  assert.equal(payload.sections.length, 2);
  assert.equal(payload.sections[0].heading, 'Step One');
  assert.equal(payload.sections[1].heading, 'Step Two');
  assert.equal(/javascript:/i.test(payload.sections[1].content), false);
  assert.deepEqual(payload.tags, ['Navgraha', 'Ujjain']);
  assert.deepEqual(payload.seo.keywords, ['Navgraha Puja', 'Ujjain']);
  assert.equal(payload.isFeatured, true);
  assert.equal(payload.status, 'PUBLISHED');

  assert.throws(() =>
    backendSanitizeBlogPayload({
      title: 'Bad URL Blog',
      featuredImage: 'javascript:alert(1)',
    })
  );
  assert.throws(() =>
    backendSanitizeBlogPayload({
      title: 'Missing Section Heading',
      sections: [{ heading: '', content: '<p>Content without heading</p>' }],
    })
  );
});
