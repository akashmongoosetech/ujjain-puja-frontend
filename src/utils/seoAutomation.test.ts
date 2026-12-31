import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeAeoReadiness,
  analyzeGeoReadiness,
  calculateNextRetryDelayMs,
  classifyPageType,
  computeAuditSeverity,
  inferInternalSeoStatus,
  validateSafePublicUrl,
} from '../../../ujjain-pooja-backend/src/services/aeoGeoRules.js';
import {
  getProvidersStatus,
  requestGscDirectIndexing,
  submitUrlToBing,
} from '../../../ujjain-pooja-backend/src/services/indexingProvidersService.js';

test('validateSafePublicUrl permits public https URLs and blocks SSRF targets', () => {
  assert.equal(validateSafePublicUrl('https://ujjayini-pooja.sosapient.in/pujas').valid, true);
  assert.equal(validateSafePublicUrl('http://localhost:3000/api').valid, false);
  assert.equal(validateSafePublicUrl('http://127.0.0.1/admin').valid, false);
  assert.equal(validateSafePublicUrl('http://169.254.169.254/latest/meta-data').valid, false);
  assert.equal(validateSafePublicUrl('http://10.0.0.5/internal').valid, false);
  assert.equal(validateSafePublicUrl('http://192.168.1.10/router').valid, false);
  assert.equal(validateSafePublicUrl('http://[::1]/secret').valid, false);
  assert.equal(validateSafePublicUrl('file:///etc/passwd').valid, false);
  assert.equal(validateSafePublicUrl('https://user:pass@ujjayini-pooja.sosapient.in/').valid, false);
  assert.equal(
    validateSafePublicUrl('https://evil.example/page', { allowedOrigins: ['https://ujjayini-pooja.sosapient.in'] }).valid,
    false
  );
  assert.equal(
    validateSafePublicUrl('https://ujjayini-pooja.sosapient.in/pujas/rudrabhishek', {
      allowedOrigins: ['https://ujjayini-pooja.sosapient.in'],
      requireHttps: true,
    }).valid,
    true
  );
});

test('classifyPageType categorizes static, puja, category, blog, service, and legal routes', () => {
  assert.equal(classifyPageType('/pujas/mahamrityunjaya-jaap'), 'PUJA');
  assert.equal(classifyPageType('/puja-categories/dosh-nivaran'), 'CATEGORY');
  assert.equal(classifyPageType('/blog/mahakal-lok-guide'), 'BLOG');
  assert.equal(classifyPageType('/kundli-making'), 'SERVICE');
  assert.equal(classifyPageType('/taxi-booking/ujjain-darshan'), 'SERVICE');
  assert.equal(classifyPageType('/privacy-policy'), 'LEGAL');
  assert.equal(classifyPageType('/about'), 'STATIC');
});

test('analyzeAeoReadiness scores factually and never fabricates missing FAQs', () => {
  const emptyResult = analyzeAeoReadiness({ title: '', description: '', content: '' });
  assert.ok(emptyResult.score < 30);
  assert.ok(emptyResult.recommendations.length >= 4);

  const richResult = analyzeAeoReadiness({
    title: 'Rudrabhishek Puja in Ujjain – Vidhi & Booking',
    description:
      'Learn about Rudrabhishek Puja vidhi, samagri, duration, and online or temple booking options in Ujjain with experienced Vedic pandits.',
    content: 'Rudrabhishek Puja is a traditional Vedic ritual dedicated to Lord Shiva performed in Ujjain.',
    headings: ['Ritual Overview', 'Samagri Details'],
    faqs: [{ question: 'How long is the ritual?', answer: 'Approximately 2 hours.' }],
    hasCanonical: true,
    schemaTypes: ['Service'],
    hasInternalLinks: true,
  });
  assert.equal(richResult.score, 100);
  assert.equal(richResult.signals.faqCount, 1);
});

test('analyzeGeoReadiness detects real configured service areas', () => {
  const result = analyzeGeoReadiness({
    title: 'Ujjain Darshan Taxi & Nalkheda Tour | Ujjain Puja',
    description:
      'Local sightseeing taxi requests covering Ujjain, Omkareshwar, Nalkheda, and Indore with coordinator confirmation and no advance online payment.',
    serviceAreas: ['Ujjain', 'Indore', 'Nalkheda', 'Omkareshwar'],
    brandName: 'Ujjain Puja',
    hasContact: true,
    hasOrgSchema: true,
  });
  assert.equal(result.score, 100);
  assert.deepEqual(result.detectedAreas, ['Ujjain', 'Indore', 'Nalkheda', 'Omkareshwar']);
});

test('inferInternalSeoStatus separates internal SEO health cleanly', () => {
  assert.equal(
    inferInternalSeoStatus({ metaTitle: 'x', metaDescription: 'y', noIndex: true }).seoStatus,
    'EXCLUDED'
  );
  assert.equal(
    inferInternalSeoStatus({ metaTitle: '', metaDescription: '', contentStatus: 'PUBLISHED' }).seoStatus,
    'MISSING_SEO'
  );
  assert.equal(
    inferInternalSeoStatus({
      metaTitle: 'Valid Concise Title | Ujjain Puja',
      metaDescription:
        'A concise, factual meta description explaining this page clearly for devotees visiting Ujjain Puja services.',
      canonicalUrl: 'https://ujjayini-pooja.sosapient.in/pujas',
      imageUrl: 'https://ujjayini-pooja.sosapient.in/img.jpg',
      imageAlt: '',
      contentStatus: 'PUBLISHED',
    }).seoStatus,
    'NEEDS_ATTENTION'
  );
  assert.equal(
    inferInternalSeoStatus({
      metaTitle: 'Valid Concise Title | Ujjain Puja',
      metaDescription:
        'A concise, factual meta description explaining this page clearly for devotees visiting Ujjain Puja services.',
      canonicalUrl: 'https://ujjayini-pooja.sosapient.in/pujas',
      imageUrl: 'https://ujjayini-pooja.sosapient.in/img.jpg',
      imageAlt: 'Sacred temple ritual setup in Ujjain',
      contentStatus: 'PUBLISHED',
    }).seoStatus,
    'OPTIMAL'
  );
});

test('calculateNextRetryDelayMs uses exponential backoff capped at 30 minutes', () => {
  assert.equal(calculateNextRetryDelayMs(1), 30000);
  assert.equal(calculateNextRetryDelayMs(2), 60000);
  assert.equal(calculateNextRetryDelayMs(3), 120000);
  assert.equal(calculateNextRetryDelayMs(20), 30 * 60 * 1000);
});

test('computeAuditSeverity assigns expected severity tiers', () => {
  assert.equal(computeAuditSeverity('MISSING_TITLE'), 'CRITICAL');
  assert.equal(computeAuditSeverity('UNPUBLISHED_IN_SITEMAP'), 'CRITICAL');
  assert.equal(computeAuditSeverity('DUPLICATE_TITLE'), 'HIGH');
  assert.equal(computeAuditSeverity('MISSING_ALT_TEXT'), 'MEDIUM');
  assert.equal(computeAuditSeverity('MISSING_SCHEMA'), 'LOW');
});

test('indexing providers report honest statuses and block Google Indexing API misuse', async () => {
  const providers = getProvidersStatus(null);
  const gscDirect = providers.find((p) => p.provider === 'GOOGLE_INDEXING_API');
  assert.equal(gscDirect?.status, 'UNSUPPORTED');

  const forced = requestGscDirectIndexing();
  assert.equal(forced.ok, false);
  assert.equal(forced.externalStatus, 'UNSUPPORTED');

  const bingRes = await submitUrlToBing({ settings: null, url: 'https://ujjayini-pooja.sosapient.in/pujas' });
  assert.equal(bingRes.ok, false);
  assert.equal(bingRes.externalStatus, 'NOT_CONNECTED');
});
