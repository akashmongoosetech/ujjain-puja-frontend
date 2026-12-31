import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatGalleryApiError,
  generateGallerySlug,
  isTrustedEmbedUrl,
  isValidGallerySlug,
  parseVideoUrl,
  validateExternalHttpUrl,
  validateImageUrl,
} from './galleryHelpers.ts';

// Verify pure-JS backend module enforces identical URL-only & SSRF rules
import {
  parseVideoUrl as backendParseVideoUrl,
  validateExternalHttpUrl as backendValidateExternalHttpUrl,
  validateImageUrl as backendValidateImageUrl,
  validateOptionalThumbnailUrl as backendValidateOptionalThumbnailUrl,
} from '../../../ujjain-pooja-backend/src/utils/mediaUrl.js';

test('validateExternalHttpUrl allows valid http/https URLs and blocks unsafe/private URLs', () => {
  for (const good of [
    'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=1200',
    'http://cdn.ujjainpuja.org/temples/mahakal.webp',
  ]) {
    const fe = validateExternalHttpUrl(good);
    const be = backendValidateExternalHttpUrl(good);
    assert.equal(fe.valid, true, `frontend should allow ${good}`);
    assert.equal(be.valid, true, `backend should allow ${good}`);
  }

  for (const bad of [
    '',
    '   ',
    'javascript:alert(1)',
    'java\tscript:alert(1)',
    'vbscript:msgbox(1)',
    'data:image/svg+xml,<svg onload=alert(1)>',
    'file:///etc/passwd',
    'blob:https://example.com/1234',
    'ftp://example.com/photo.jpg',
    '//evil.com/image.jpg',
    'http://localhost:5000/secret.jpg',
    'http://127.0.0.1/internal.jpg',
    'http://0.0.0.0/img.jpg',
    'http://192.168.1.1/cam.jpg',
    'http://10.0.0.5/internal.png',
    'http://172.16.0.1/internal.png',
    'http://169.254.169.254/latest/meta-data/',
    'http://service.local/photo.jpg',
    'http://db.internal/photo.jpg',
    'not-a-url',
  ]) {
    assert.equal(validateExternalHttpUrl(bad).valid, false, `frontend should reject ${bad}`);
    assert.equal(backendValidateExternalHttpUrl(bad).valid, false, `backend should reject ${bad}`);
  }
});

test('validateImageUrl accepts image URLs and rejects video watch pages and video files', () => {
  const validImg = 'https://images.unsplash.com/photo-1609766857041-ed402ea8069a';
  assert.equal(validateImageUrl(validImg).valid, true);
  assert.equal(backendValidateImageUrl(validImg).valid, true);

  for (const videoLink of [
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    'https://youtu.be/dQw4w9WgXcQ',
    'https://vimeo.com/12345678',
    'https://player.vimeo.com/video/12345678',
    'https://cdn.example.com/ritual/aarti.mp4',
    'https://cdn.example.com/ritual/havan.webm',
    'https://cdn.example.com/ritual/ghat.ogg',
  ]) {
    assert.equal(validateImageUrl(videoLink).valid, false, `frontend should reject ${videoLink} as image`);
    assert.equal(backendValidateImageUrl(videoLink).valid, false, `backend should reject ${videoLink} as image`);
  }

  // Optional thumbnail accepts empty or valid image URL, rejects bad URLs
  assert.equal(backendValidateOptionalThumbnailUrl('').valid, true);
  assert.equal(backendValidateOptionalThumbnailUrl(validImg).valid, true);
  assert.equal(backendValidateOptionalThumbnailUrl('javascript:alert(1)').valid, false);
});

test('parseVideoUrl normalizes YouTube formats to youtube-nocookie embed + auto thumbnail', () => {
  const videoId = 'dQw4w9WgXcQ';
  const expectedEmbed = `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`;
  const expectedThumb = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;

  for (const ytUrl of [
    `https://www.youtube.com/watch?v=${videoId}`,
    `https://m.youtube.com/watch?v=${videoId}&t=12s`,
    `https://youtu.be/${videoId}`,
    `https://www.youtube.com/shorts/${videoId}`,
    `https://www.youtube.com/embed/${videoId}`,
    `https://www.youtube.com/live/${videoId}`,
    `https://www.youtube-nocookie.com/embed/${videoId}`,
  ]) {
    for (const parser of [parseVideoUrl, backendParseVideoUrl]) {
      const res = parser(ytUrl);
      assert.equal(res.supported, true, `should support ${ytUrl}`);
      assert.equal(res.provider, 'YOUTUBE');
      assert.equal(res.embedUrl, expectedEmbed);
      assert.equal(res.autoThumbnailUrl, expectedThumb);
    }
  }

  // Malformed YouTube ID rejected
  assert.equal(parseVideoUrl('https://www.youtube.com/watch?v=short').supported, false);
  assert.equal(backendParseVideoUrl('https://www.youtube.com/watch?v=short').supported, false);
});

test('parseVideoUrl supports Vimeo and direct HTML5 videos and rejects unsupported domains', () => {
  for (const vimeoUrl of [
    'https://vimeo.com/123456789',
    'https://player.vimeo.com/video/123456789',
  ]) {
    for (const parser of [parseVideoUrl, backendParseVideoUrl]) {
      const res = parser(vimeoUrl);
      assert.equal(res.supported, true);
      assert.equal(res.provider, 'VIMEO');
      assert.equal(res.embedUrl, 'https://player.vimeo.com/video/123456789');
    }
  }

  for (const directUrl of [
    'https://cdn.example.com/media/aarti.mp4',
    'https://cdn.example.com/media/aarti.webm?token=abc',
    'https://cdn.example.com/media/aarti.ogg',
  ]) {
    for (const parser of [parseVideoUrl, backendParseVideoUrl]) {
      const res = parser(directUrl);
      assert.equal(res.supported, true);
      assert.equal(res.provider, 'DIRECT');
      assert.equal(res.embedUrl, directUrl);
    }
  }

  for (const unsupported of [
    'https://example.com/watch/12345',
    'https://evil.com/embed/abc',
    'http://127.0.0.1/video.mp4',
    'javascript:alert(1)',
  ]) {
    assert.equal(parseVideoUrl(unsupported).supported, false);
    assert.equal(backendParseVideoUrl(unsupported).supported, false);
  }
});

test('isTrustedEmbedUrl allowlists only https youtube-nocookie and player.vimeo.com', () => {
  assert.equal(isTrustedEmbedUrl('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ'), true);
  assert.equal(isTrustedEmbedUrl('https://player.vimeo.com/video/123456789'), true);

  for (const untrusted of [
    '',
    undefined,
    'http://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
    'https://www.youtube.com/embed/dQw4w9WgXcQ',
    'https://evil.com/embed/123',
    'https://player.vimeo.com.evil.com/video/123',
    'javascript:alert(1)',
  ]) {
    assert.equal(isTrustedEmbedUrl(untrusted), false, `should reject embed ${String(untrusted)}`);
  }
});

test('generateGallerySlug & isValidGallerySlug produce clean URL-safe slugs', () => {
  assert.equal(generateGallerySlug('Sacred Ghats & Aarti!'), 'sacred-ghats-aarti');
  assert.equal(generateGallerySlug('  --Mahakal   Temples--  '), 'mahakal-temples');
  assert.equal(isValidGallerySlug('puja-samagri-2026'), true);
  assert.equal(isValidGallerySlug('Bad Slug!'), false);
  assert.equal(isValidGallerySlug('-bad'), false);
});

test('formatGalleryApiError converts low-level network errors into user-friendly copy', () => {
  assert.match(
    formatGalleryApiError(new TypeError('Failed to fetch'), 'Fallback'),
    /backend API server/i
  );
  assert.equal(
    formatGalleryApiError(new Error('Category name already exists.'), 'Fallback'),
    'Category name already exists.'
  );
  assert.equal(formatGalleryApiError(null, 'Fallback message'), 'Fallback message');
});
