/**
 * Centralized frontend URL helpers.
 *
 * All frontend-generated absolute URLs (payment return URLs, email link
 * targets, SEO canonical URLs, etc.) must use frontendUrl from env.ts.
 * Components must never use window.location.origin or hardcoded domains for
 * cross-environment links.
 */

import { env } from './env';

/**
 * Frontend origin (e.g. http://localhost:3000 or
 * https://ujjayini-pooja.sosapient.in).
 */
export const FRONTEND_URL = env.frontendUrl;

/**
 * Canonical public site origin for SEO/meta tags.
 */
export const SITE_URL = env.siteUrl;

/**
 * Build a frontend page URL (e.g. '/book-puja?payment_order_id=xyz' ->
 * 'https://ujjayini-pooja.sosapient.in/book-puja?payment_order_id=xyz').
 */
export function buildFrontendUrl(path: string): string {
  return `${FRONTEND_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export default { FRONTEND_URL, SITE_URL, buildFrontendUrl };
