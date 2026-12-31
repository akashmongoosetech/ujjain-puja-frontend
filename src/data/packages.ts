import type { PujaPackage } from '../types';

/**
 * Puja packages are configured by the admin backend.
 * Previously featured packages served as sample data;
 * they are now managed through the /api/v1/settings endpoint
 * and fetched per-puja from the backend.
 */
export const FEATURED_PACKAGES: PujaPackage[] = [];

/**
 * Builds standard puja package tiers from a base price.
 * Admin-configured packages from the backend take precedence,
 * but this helper ensures newly created pujas always have
 * bookable package tiers so the public booking flow never
 * shows "No Package".
 */
export function buildStandardPackages(
  basePrice: number,
  baseDuration: string,
  customHighlights?: string[]
): PujaPackage[] {
  const base = Math.max(500, Math.round(basePrice));
  const highlights = customHighlights && customHighlights.length > 0
    ? customHighlights
    : ['Experienced Vedic Pandit', 'Traditional Puja Samagri', 'Coordinator Support'];

  return [
    {
      id: 'essential',
      name: 'Essential Package',
      subtitle: 'Standard Vedic arrangement',
      price: base,
      pandits: '1 Vedic Pandit',
      duration: baseDuration,
      samagriIncluded: true,
      includes: highlights.slice(0, 3),
      recommended: true,
    },
    {
      id: 'standard',
      name: 'Standard Package',
      subtitle: 'Enhanced arrangement with extended vidhi',
      price: Math.round(base * 1.4),
      pandits: '2 Vedic Pandits',
      duration: baseDuration,
      samagriIncluded: true,
      includes: ['Senior Vedic Pandit', 'Premium Puja Samagri', 'Dedicated Coordinator', 'Prasad & Tokri'],
      recommended: false,
    },
    {
      id: 'premium',
      name: 'Premium Package',
      subtitle: 'Elite arrangement with priority seating',
      price: Math.round(base * 2.0),
      pandits: '3+ Vedic Pandits',
      duration: baseDuration,
      samagriIncluded: true,
      includes: ['Chief Pandit (Acharya)', 'Deluxe Puja Samagri', 'Personal Coordinator', 'Priority Temple Seating', 'Prasad & Tokri', 'Certified Sankalp'],
      recommended: false,
    },
  ];
}