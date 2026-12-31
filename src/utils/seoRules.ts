import type { PageSeoOverride, SeoSettings } from '../types/seo';

export const DEFAULT_PUBLIC_SITE_URL = 'https://ujjayini-pooja.sosapient.in';

export interface KeywordMappingEntry {
  path: string;
  pageName: string;
  intent: 'Transactional' | 'Commercial' | 'Informational' | 'Navigational';
  primaryKeyword: string;
  secondaryKeywords: string[];
}

/**
 * Organized keyword strategy mapped 1:1 to unique routes to prevent cannibalization.
 * Note: Search volume, difficulty, and ranking predictions are intentionally omitted
 * because live keyword tool data is not connected.
 */
export const SEO_KEYWORD_MAP: KeywordMappingEntry[] = [
  {
    path: '/',
    pageName: 'Homepage',
    intent: 'Navigational',
    primaryKeyword: 'Ujjain Puja services',
    secondaryKeywords: ['spiritual services Ujjain', 'puja kundli taxi Ujjain'],
  },
  {
    path: '/pujas',
    pageName: 'All Pujas Catalog',
    intent: 'Commercial',
    primaryKeyword: 'online and offline puja booking Ujjain',
    secondaryKeywords: ['traditional Vedic rituals Ujjain', 'Ujjain puja catalog'],
  },
  {
    path: '/puja-categories',
    pageName: 'Puja Categories',
    intent: 'Informational',
    primaryKeyword: 'types of pujas in Ujjain',
    secondaryKeywords: ['Dosh Nivaran puja list', 'Navgraha Shiva Pitru rituals'],
  },
  {
    path: '/kundli-making',
    pageName: 'Kundli Making Service',
    intent: 'Transactional',
    primaryKeyword: 'Janam Kundli making service',
    secondaryKeywords: ['Vedic birth chart request', 'personalized kundli preparation'],
  },
  {
    path: '/taxi-booking',
    pageName: 'Taxi & Cab Booking Hub',
    intent: 'Commercial',
    primaryKeyword: 'taxi and cab booking Ujjain',
    secondaryKeywords: ['local darshan taxi Ujjain', 'pilgrimage taxi service'],
  },
  {
    path: '/taxi-booking/ujjain-darshan',
    pageName: 'Ujjain Darshan Taxi',
    intent: 'Transactional',
    primaryKeyword: 'Ujjain darshan taxi booking',
    secondaryKeywords: ['Ujjain local sightseeing cab', 'Mahakal temple taxi'],
  },
  {
    path: '/taxi-booking/nalkheda-darshan',
    pageName: 'Nalkheda Darshan Taxi',
    intent: 'Transactional',
    primaryKeyword: 'Nalkheda darshan taxi',
    secondaryKeywords: ['Baglamukhi temple Nalkheda taxi', 'Ujjain to Nalkheda cab'],
  },
  {
    path: '/taxi-booking/omkareshwar-darshan',
    pageName: 'Omkareshwar Darshan Taxi',
    intent: 'Transactional',
    primaryKeyword: 'Omkareshwar darshan taxi',
    secondaryKeywords: ['Omkareshwar Jyotirlinga sightseeing cab', 'Ujjain to Omkareshwar taxi'],
  },
  {
    path: '/taxi-booking/indore-visiting',
    pageName: 'Indore Visiting Taxi',
    intent: 'Transactional',
    primaryKeyword: 'Indore visiting taxi service',
    secondaryKeywords: ['Indore local sightseeing taxi', 'Indore city travel cab'],
  },
  {
    path: '/cab-booking',
    pageName: 'Long-Distance Cab Booking',
    intent: 'Transactional',
    primaryKeyword: 'long distance cab booking Ujjain',
    secondaryKeywords: ['intercity outstation cab Indore Ujjain', 'one way cab booking'],
  },
  {
    path: '/blog',
    pageName: 'Blog & Spiritual Guides',
    intent: 'Informational',
    primaryKeyword: 'Ujjain spiritual and puja guides',
    secondaryKeywords: ['Vedic ritual articles', 'Ujjain pilgrimage guide'],
  },
  {
    path: '/testimonials',
    pageName: 'Testimonials',
    intent: 'Commercial',
    primaryKeyword: 'Ujjain Puja customer testimonials',
    secondaryKeywords: ['devotee reflections Ujjain Puja'],
  },
  {
    path: '/gallery',
    pageName: 'Sacred Gallery',
    intent: 'Informational',
    primaryKeyword: 'Ujjain temple and ritual gallery',
    secondaryKeywords: ['Shipra ghat photos', 'Vedic havan photos'],
  },
  {
    path: '/about',
    pageName: 'About Us',
    intent: 'Navigational',
    primaryKeyword: 'about Ujjain Puja',
    secondaryKeywords: ['Ujjain spiritual heritage platform'],
  },
  {
    path: '/contact',
    pageName: 'Contact Us',
    intent: 'Navigational',
    primaryKeyword: 'contact Ujjain Puja',
    secondaryKeywords: ['puja enquiry Ujjain', 'pilgrimage coordination'],
  },
  {
    path: '/faqs',
    pageName: 'FAQs',
    intent: 'Informational',
    primaryKeyword: 'Ujjain puja booking FAQs',
    secondaryKeywords: ['samagri questions', 'taxi booking rules'],
  },
];

export const DEFAULT_STATIC_PAGE_OVERRIDES: Pick<PageSeoOverride, 'path' | 'label' | 'schemaType'>[] = [
  { path: '/', label: 'Homepage', schemaType: 'WebPage' },
  { path: '/pujas', label: 'All Pujas Catalog', schemaType: 'CollectionPage' },
  { path: '/puja-categories', label: 'Puja Categories', schemaType: 'CollectionPage' },
  { path: '/kundli-making', label: 'Kundli Making Service', schemaType: 'Service' },
  { path: '/taxi-booking', label: 'Taxi & Cab Booking Hub', schemaType: 'Service' },
  { path: '/taxi-booking/ujjain-darshan', label: 'Ujjain Darshan Taxi', schemaType: 'Service' },
  { path: '/taxi-booking/nalkheda-darshan', label: 'Nalkheda Darshan Taxi', schemaType: 'Service' },
  { path: '/taxi-booking/omkareshwar-darshan', label: 'Omkareshwar Darshan Taxi', schemaType: 'Service' },
  { path: '/taxi-booking/indore-visiting', label: 'Indore Visiting Taxi', schemaType: 'Service' },
  { path: '/cab-booking', label: 'Long-Distance Cab Booking', schemaType: 'Service' },
  { path: '/blog', label: 'Blog & Spiritual Guides', schemaType: 'CollectionPage' },
  { path: '/testimonials', label: 'Customer Testimonials', schemaType: 'CollectionPage' },
  { path: '/gallery', label: 'Sacred Gallery', schemaType: 'CollectionPage' },
  { path: '/about', label: 'About Us', schemaType: 'AboutPage' },
  { path: '/contact', label: 'Contact Us', schemaType: 'ContactPage' },
  { path: '/faqs', label: 'Frequently Asked Questions', schemaType: 'FAQPage' },
];

export function safeJsonLdStringify(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function normalizeRoutePath(rawPath = '/'): string {
  const trimmed = String(rawPath || '/').trim();
  if (!trimmed) return '/';
  const withoutHash = trimmed.split('#')[0] || '/';
  const withoutQuery = withoutHash.split('?')[0] || '/';
  const withLeadingSlash = withoutQuery.startsWith('/') ? withoutQuery : `/${withoutQuery}`;
  const collapsed = withLeadingSlash.replace(/\/{2,}/g, '/');
  if (collapsed.length > 1 && collapsed.endsWith('/')) {
    return collapsed.slice(0, -1);
  }
  return collapsed;
}

export function normalizeCanonicalUrl(
  rawUrl: string | undefined,
  origin = DEFAULT_PUBLIC_SITE_URL,
  fallbackPath = '/'
): string {
  const cleanOrigin = String(origin || DEFAULT_PUBLIC_SITE_URL).trim().replace(/\/+$/, '');
  const candidate = String(rawUrl || '').trim();
  const safePath = normalizeRoutePath(fallbackPath);

  if (!candidate) {
    return safePath === '/' ? `${cleanOrigin}/` : `${cleanOrigin}${safePath}`;
  }

  if (candidate.startsWith('/')) {
    const p = normalizeRoutePath(candidate);
    return p === '/' ? `${cleanOrigin}/` : `${cleanOrigin}${p}`;
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return safePath === '/' ? `${cleanOrigin}/` : `${cleanOrigin}${safePath}`;
    }
    const cleanPath = normalizeRoutePath(parsed.pathname || '/');
    return cleanPath === '/' ? `${parsed.origin}/` : `${parsed.origin}${cleanPath}`;
  } catch {
    return safePath === '/' ? `${cleanOrigin}/` : `${cleanOrigin}${safePath}`;
  }
}

export function resolveAbsoluteAssetUrl(url: string | undefined, origin = DEFAULT_PUBLIC_SITE_URL): string {
  const clean = String(url || '').trim();
  if (!clean) return '';
  if (clean.startsWith('https://') || clean.startsWith('http://')) return clean;
  if (clean.startsWith('//')) return '';
  const cleanOrigin = String(origin || DEFAULT_PUBLIC_SITE_URL).trim().replace(/\/+$/, '');
  return `${cleanOrigin}${clean.startsWith('/') ? '' : '/'}${clean}`;
}

export function formatRobotsMeta(noIndex = false, noFollow = false): string {
  return `${noIndex ? 'noindex' : 'index'}, ${noFollow ? 'nofollow' : 'follow'}`;
}

export function evaluateMetaLength(value: string, min: number, max: number): 'empty' | 'short' | 'good' | 'long' {
  const len = String(value || '').trim().length;
  if (len === 0) return 'empty';
  if (len < min) return 'short';
  if (len > max) return 'long';
  return 'good';
}

export function buildOrganizationSchema(settings?: Partial<SeoSettings> | null, origin = DEFAULT_PUBLIC_SITE_URL) {
  const cleanOrigin = String(settings?.siteUrl || origin || DEFAULT_PUBLIC_SITE_URL).replace(/\/+$/, '');
  const hasVerifiedAddress = Boolean(settings?.verifiedStreetAddress?.trim());

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': hasVerifiedAddress ? 'LocalBusiness' : 'Organization',
    name: settings?.siteName || 'Ujjain Puja',
    url: `${cleanOrigin}/`,
    description:
      settings?.defaultDescription ||
      'Spiritual services and pilgrimage travel platform based in Ujjain, Madhya Pradesh, India offering Vedic puja booking, Janam Kundli making, local sightseeing taxi requests, and long-distance cab booking.',
    areaServed: settings?.serviceAreas?.length
      ? settings.serviceAreas
      : ['Ujjain', 'Indore', 'Nalkheda', 'Omkareshwar'],
  };

  if (hasVerifiedAddress) {
    schema.address = {
      '@type': 'PostalAddress',
      streetAddress: settings?.verifiedStreetAddress?.trim(),
      addressLocality: 'Ujjain',
      addressRegion: 'Madhya Pradesh',
      ...(settings?.verifiedPostalCode?.trim() ? { postalCode: settings.verifiedPostalCode.trim() } : {}),
      addressCountry: 'IN',
    };
  }
  if (settings?.contactPhone?.trim()) {
    schema.telephone = settings.contactPhone.trim();
  }
  if (settings?.contactEmail?.trim()) {
    schema.email = settings.contactEmail.trim();
  }
  return schema;
}

export function buildWebSiteSchema(siteName = 'Ujjain Puja', origin = DEFAULT_PUBLIC_SITE_URL) {
  const cleanOrigin = String(origin || DEFAULT_PUBLIC_SITE_URL).replace(/\/+$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteName,
    url: `${cleanOrigin}/`,
    inLanguage: 'en-IN',
  };
}

export function buildBreadcrumbSchema(
  items: { label: string; to?: string }[],
  origin = DEFAULT_PUBLIC_SITE_URL
) {
  const cleanOrigin = String(origin || DEFAULT_PUBLIC_SITE_URL).replace(/\/+$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => {
      const entry: Record<string, unknown> = {
        '@type': 'ListItem',
        position: idx + 1,
        name: item.label,
      };
      if (item.to) {
        entry.item = normalizeCanonicalUrl(item.to, cleanOrigin, item.to);
      }
      return entry;
    }),
  };
}

export function buildFaqSchema(faqs: { question: string; answer: string }[]) {
  const valid = faqs.filter((f) => f.question?.trim() && f.answer?.trim());
  if (valid.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: valid.map((f) => ({
      '@type': 'Question',
      name: f.question.trim(),
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.answer.trim(),
      },
    })),
  };
}

export function buildServiceSchema({
  name,
  description,
  serviceType,
  areaServed = ['Ujjain', 'Indore', 'Nalkheda', 'Omkareshwar'],
  price,
  priceCurrency = 'INR',
  url,
  providerName = 'Ujjain Puja',
}: {
  name: string;
  description: string;
  serviceType?: string;
  areaServed?: string | string[];
  price?: number;
  priceCurrency?: string;
  url?: string;
  providerName?: string;
}) {
  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name,
    description,
    areaServed,
    provider: { '@type': 'Organization', name: providerName },
  };
  if (serviceType) schema.serviceType = serviceType;
  if (url) schema.url = url;
  if (typeof price === 'number' && Number.isFinite(price) && price > 0) {
    schema.offers = {
      '@type': 'Offer',
      priceCurrency,
      price,
    };
  }
  return schema;
}

export function buildBlogPostingSchema({
  headline,
  description,
  canonicalUrl,
  imageUrl,
  authorName,
  datePublished,
  dateModified,
  keywords,
  publisherName = 'Ujjain Puja',
}: {
  headline: string;
  description: string;
  canonicalUrl: string;
  imageUrl?: string;
  authorName?: string;
  datePublished?: string | null;
  dateModified?: string | null;
  keywords?: string[];
  publisherName?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline,
    description,
    ...(imageUrl ? { image: [imageUrl] } : {}),
    ...(datePublished ? { datePublished } : {}),
    ...(dateModified ? { dateModified } : {}),
    author: {
      '@type': 'Organization',
      name: authorName?.trim() || `${publisherName} Editorial`,
    },
    publisher: {
      '@type': 'Organization',
      name: publisherName,
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl,
    },
    ...(keywords && keywords.length > 0 ? { keywords: keywords.join(', ') } : {}),
  };
}
