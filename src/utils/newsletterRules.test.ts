import test from 'node:test';
import assert from 'node:assert/strict';
import {
  NEWSLETTER_MESSAGES,
  formatNewsletterSubscribeError,
  isValidUnsubscribeToken,
  normalizeNewsletterEmail,
  validateNewsletterEmailInput,
} from './newsletterRules';
import * as backendRules from '../../../ujjain-pooja-backend/src/services/newsletterRules.js';

test('normalizes and validates newsletter email addresses on both frontend and backend', () => {
  assert.equal(normalizeNewsletterEmail('  Devotee.UJJAIN@Example.COM '), 'devotee.ujjain@example.com');
  assert.equal(
    backendRules.normalizeNewsletterEmail('  Devotee.UJJAIN@Example.COM '),
    'devotee.ujjain@example.com'
  );

  assert.equal(validateNewsletterEmailInput('').error, NEWSLETTER_MESSAGES.EMPTY_EMAIL);
  assert.equal(validateNewsletterEmailInput('   ').error, NEWSLETTER_MESSAGES.EMPTY_EMAIL);
  assert.equal(validateNewsletterEmailInput('invalid-email').error, NEWSLETTER_MESSAGES.INVALID_EMAIL);
  assert.equal(validateNewsletterEmailInput('bad..dot@example.com').valid, false);
  assert.equal(validateNewsletterEmailInput('a@b').valid, false);

  const ok = validateNewsletterEmailInput('User+Test@Sub.Example.in');
  assert.equal(ok.valid, true);
  assert.equal(ok.normalized, 'user+test@sub.example.in');
  assert.equal(backendRules.isValidNewsletterEmail('User+Test@Sub.Example.in'), true);
  assert.equal(backendRules.isValidNewsletterEmail('not@@example.com'), false);
});

test('maps duplicate, validation, rate-limit, and server errors to exact required copy', () => {
  const dup = formatNewsletterSubscribeError({
    status: 409,
    message: 'duplicate',
    code: 'EMAIL_ALREADY_EXISTS',
  });
  assert.equal(dup.message, 'This email address already exists in our subscriber list.');

  const dupKey = formatNewsletterSubscribeError({
    status: 409,
    message: 'E11000',
    code: 'DUPLICATE_KEY',
  });
  assert.equal(dupKey.message, 'This email address already exists in our subscriber list.');

  const serverDown = formatNewsletterSubscribeError({
    status: 500,
    message: 'Boom',
    code: 'INTERNAL_ERROR',
  });
  assert.equal(serverDown.message, 'Something went wrong. Please try again later.');

  const disabled = formatNewsletterSubscribeError({
    status: 0,
    message: 'VITE_API_BASE_URL is not configured.',
    code: 'API_DISABLED',
  });
  assert.equal(disabled.message, 'Something went wrong. Please try again later.');

  const rateLimited = formatNewsletterSubscribeError({
    status: 429,
    message: 'Slow down',
    code: 'RATE_LIMITED',
  });
  assert.match(rateLimited.message, /too many/i);
});

test('generates cryptographically random unsubscribe tokens and hashes deterministically', () => {
  const t1 = backendRules.generateUnsubscribeToken();
  const t2 = backendRules.generateUnsubscribeToken();
  assert.notEqual(t1, t2);
  assert.equal(isValidUnsubscribeToken(t1), true);
  assert.equal(isValidUnsubscribeToken('507f1f77bcf86cd799439011'), false);
  assert.equal(
    backendRules.hashUnsubscribeToken(t1),
    backendRules.hashUnsubscribeToken(t1.toUpperCase().toLowerCase())
  );
  assert.notEqual(backendRules.hashUnsubscribeToken(t1), t1);
});

test('escapes CSV formula payloads and formats admin subscriber payloads cleanly', () => {
  const csv = backendRules.buildSubscribersCsv([
    {
      email: '=CMD|calc@evil.com',
      status: 'ACTIVE',
      source: 'FOOTER',
      subscribedAt: '2026-12-29T10:00:00.000Z',
    },
    {
      email: 'devotee@example.com',
      status: 'UNSUBSCRIBED',
      source: 'FOOTER',
      subscribedAt: '2026-12-20T10:00:00.000Z',
      unsubscribedAt: '2026-12-25T10:00:00.000Z',
    },
  ]);

  assert.match(csv, /"'=CMD\|calc@evil\.com"/);
  assert.match(csv, /"devotee@example\.com","UNSUBSCRIBED","FOOTER"/);

  const safe = backendRules.formatAdminSubscriber({
    _id: '507f1f77bcf86cd799439011',
    email: 'devotee@example.com',
    status: 'ACTIVE',
    source: 'FOOTER',
    unsubscribeTokenHash: 'SECRET_HASH_MUST_NOT_LEAK',
  });
  assert.ok(safe);
  assert.equal(safe.id, '507f1f77bcf86cd799439011');
  assert.equal('unsubscribeTokenHash' in safe, false);
  assert.equal(backendRules.isDuplicateKeyError({ code: 11000 }), true);
  assert.equal(backendRules.isDuplicateKeyError({ code: 500 }), false);
});
