import type { PujaCategory } from '../types';

/**
 * Puja categories are fetched from the backend API.
 * When no categories are available, an empty state is shown.
 */
export const PUJA_CATEGORIES: PujaCategory[] = [];

/**
 * Gets a category by slug from the backend.
 * Returns undefined when not found (show empty state).
 */
export function getCategoryBySlug(slug: string): PujaCategory | undefined {
  // TODO: Implement API call when backend endpoint is available
  // const res = await fetch(`/api/categories/${slug}`);
  // const data = await res.json();
  // return data;
  return undefined;
}

/**
 * Loads categories from the backend API.
 * Call this when the app initializes (inside auth providers).
 */
export async function loadCategoriesFromApi(): Promise<PujaCategory[]> {
  // TODO: Implement API call
  // const res = await fetch('/api/categories', { credentials: 'include' });
  // const data = await res.json();
  // return data;
  return [];
}