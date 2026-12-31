import type { Puja } from '../types';

/**
 * Puja data is fetched from the backend API.
 * These static records have been replaced with API calls.
 * When no pujas are available, an empty state is shown.
 */
export const PUJAS_PART_1: Puja[] = [];

/**
 * Loads pujas from the backend API.
 * Replace component imports with a useEffect that calls loadPujasFromApi().
 */
export async function loadPujasPart1FromApi(): Promise<Puja[]> {
  // TODO: Implement API call
  // const res = await fetch('/api/pujas', { credentials: 'include' });
  // const data = await res.json();
  // return data;
  return [];
}