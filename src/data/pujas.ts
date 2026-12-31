import type { Puja, PujaCategorySlug } from '../types';

/**
 * Pujas are fetched from the backend API.
 * When no pujas are available, an empty state is shown.
 */
export const ALL_PUJAS: Puja[] = [];

export const POPULAR_PUJAS: Puja[] = [];

/**
 * Gets a puja by slug from the backend.
 * Returns undefined when not found (show empty state).
 */
export function getPujaBySlug(slug: string): Puja | undefined {
  // TODO: Implement API call when backend endpoint is available
  // const res = await fetch(`/api/pujas/${slug}`);
  // const data = await res.json();
  // return data;
  return undefined;
}

/**
 * Gets pujas filtered by category from the backend.
 */
export function getPujasByCategory(category: PujaCategorySlug): Puja[] {
  // TODO: Implement API call when backend endpoint is available
  // const res = await fetch(`/api/pujas?category=${category}`);
  // const data = await res.json();
  // return data;
  return [];
}

/**
 * Fetches all pujas from the backend and populates the data store.
 * Call this when the app initializes (inside auth providers).
 */
export async function loadPujasFromApi(): Promise<Puja[]> {
  // TODO: Implement API call
  // const res = await fetch('/api/pujas', { credentials: 'include' });
  // const data = await res.json();
  // return data;
  return [];
}