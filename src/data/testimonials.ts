import type { Testimonial } from '../types';

/**
 * Testimonials are fetched from the backend API.
 * When no testimonials are available, an empty state is shown.
 */
export const TESTIMONIALS: Testimonial[] = [];

/**
 * Fetches testimonials from the backend.
 * Replace this with a useEffect or componentDidMount call
 * that calls the /testimonials API endpoint when ready.
 */
export async function fetchTestimonials(): Promise<Testimonial[]> {
  // TODO: Implement API call when backend endpoint is available
  // const res = await fetch('/api/v1/testimonials');
  // const data = await res.json();
  // return data;
  return [];
}