/**
 * Centralized API base URL and helpers.
 *
 * All frontend API calls must use apiClient() which resolves the base URL from
 * env.ts. Components must never construct backend URLs directly.
 */

import { env } from './env';

/**
 * Full API base URL (e.g. http://localhost:5000/api/v1).
 */
export const API_BASE_URL = env.apiUrl;

/**
 * Backend origin (e.g. http://localhost:5000).
 * Derived by stripping the /api/v1 suffix from API_BASE_URL.
 */
export const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/v\d+\/?$/i, '');

/**
 * Build a full API URL from a path (e.g. '/pujas' -> 'http://localhost:5000/api/v1/pujas').
 */
export function buildApiUrl(path: string): string {
  return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export default { API_BASE_URL, BACKEND_ORIGIN, buildApiUrl };
