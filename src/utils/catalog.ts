import type { Puja, PujaCategorySlug } from '../types';

export type PriceBand = 'all' | 'under-4000' | '4000-8000' | 'above-8000';
export type SortOption = 'popular' | 'price-asc' | 'price-desc' | 'name-asc';

export interface PujaFilterCriteria {
  query?: string;
  category?: PujaCategorySlug | 'all';
  priceBand?: PriceBand;
  featuredOnly?: boolean;
  sort?: SortOption;
}

export function filterAndSortPujas(
  pujas: Puja[],
  criteria: PujaFilterCriteria
): Puja[] {
  const query = (criteria.query ?? '').trim().toLowerCase();
  const category = criteria.category ?? 'all';
  const priceBand = criteria.priceBand ?? 'all';
  const sort = criteria.sort ?? 'popular';

  const filtered = pujas.filter((puja) => {
    if (category !== 'all' && puja.category !== category) {
      return false;
    }
    if (criteria.featuredOnly && !puja.featured) {
      return false;
    }
    if (priceBand === 'under-4000' && puja.startingPrice >= 4000) {
      return false;
    }
    if (
      priceBand === '4000-8000' &&
      (puja.startingPrice < 4000 || puja.startingPrice > 8000)
    ) {
      return false;
    }
    if (priceBand === 'above-8000' && puja.startingPrice <= 8000) {
      return false;
    }
    if (query) {
      const haystack = `${puja.name} ${puja.sanskritName} ${puja.shortDescription} ${puja.category}`.toLowerCase();
      return haystack.includes(query);
    }
    return true;
  });

  const sorted = [...filtered];
  switch (sort) {
    case 'price-asc':
      sorted.sort((a, b) => a.startingPrice - b.startingPrice);
      break;
    case 'price-desc':
      sorted.sort((a, b) => b.startingPrice - a.startingPrice);
      break;
    case 'name-asc':
      sorted.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case 'popular':
    default:
      sorted.sort((a, b) => b.popularity - a.popularity);
      break;
  }

  return sorted;
}

export function getRelatedPujas(pujas: Puja[], current: Puja, limit = 3): Puja[] {
  const direct = current.relatedSlugs
    .map((slug) => pujas.find((p) => p.slug === slug))
    .filter((p): p is Puja => Boolean(p));

  if (direct.length >= limit) {
    return direct.slice(0, limit);
  }

  const sameCategory = pujas.filter(
    (p) =>
      p.slug !== current.slug &&
      p.category === current.category &&
      !direct.some((d) => d.slug === p.slug)
  );

  return [...direct, ...sameCategory].slice(0, limit);
}
