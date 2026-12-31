import type {
  HomepageConfig,
  HomepageIconKey,
  HomepageServiceKey,
  PublicLocalTaxiServiceMeta,
  PublicLongDistanceCabServiceMeta,
  SubmitTestimonialInput,
} from '../types/homepage';

export const ALLOWED_HOMEPAGE_ICON_KEYS: HomepageIconKey[] = [
  'shield-check',
  'users',
  'scroll-text',
  'calendar-check',
  'heart-handshake',
  'compass',
  'car',
  'route',
  'phone-call',
  'clock',
  'map-pin',
  'flame',
  'book-open',
  'check-circle',
];

export const ALLOWED_SERVICE_ORDER_KEYS: HomepageServiceKey[] = ['puja', 'kundli', 'taxi', 'cab'];

export const SERVICE_ORDER_LABELS: Record<HomepageServiceKey, string> = {
  puja: 'Puja Services',
  kundli: 'Kundli Making',
  taxi: 'Local Taxi Booking',
  cab: 'Long-Distance Cab Booking',
};

/**
 * Pure URL validator allowing safe relative paths (/...), optional #anchor, and http(s) URLs.
 * Blocks javascript:, data:, vbscript:, file:, and protocol-relative // URLs.
 */
export function isSafeHomepageUrl(
  value: string | null | undefined,
  options: { allowEmpty?: boolean; allowHash?: boolean } = {}
): boolean {
  const { allowEmpty = true, allowHash = false } = options;
  if (value === null || value === undefined) return allowEmpty;
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return allowEmpty;
  if (trimmed.length > 1000) return false;
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) return false;

  if (allowHash && trimmed.startsWith('#')) {
    return /^#[a-zA-Z][a-zA-Z0-9_-]*$/.test(trimmed);
  }
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeDisplayUrl(
  value: string | null | undefined,
  fallback = '',
  allowHash = false
): string {
  if (isSafeHomepageUrl(value, { allowEmpty: false, allowHash })) {
    return (value || '').trim();
  }
  return fallback;
}

export function clampRating(rating: number | undefined | null): number {
  const n = Number(rating);
  if (!Number.isFinite(n)) return 5;
  return Math.max(1, Math.min(5, Math.round(n)));
}

export function formatHomepageDate(iso: string | null | undefined): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function normalizeServiceOrder(input: readonly string[] | undefined): HomepageServiceKey[] {
  const seen = new Set<HomepageServiceKey>();
  const ordered: HomepageServiceKey[] = [];
  if (Array.isArray(input)) {
    for (const raw of input) {
      const k = String(raw || '').toLowerCase() as HomepageServiceKey;
      if (ALLOWED_SERVICE_ORDER_KEYS.includes(k) && !seen.has(k)) {
        seen.add(k);
        ordered.push(k);
      }
    }
  }
  for (const key of ALLOWED_SERVICE_ORDER_KEYS) {
    if (!seen.has(key)) ordered.push(key);
  }
  return ordered;
}

export function moveArrayItem<T>(list: T[], fromIndex: number, toIndex: number): T[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= list.length ||
    toIndex >= list.length ||
    fromIndex === toIndex
  ) {
    return list;
  }
  const next = [...list];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function getInitials(name: string | undefined | null): string {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'D';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function validateTestimonialSubmission(
  input: SubmitTestimonialInput
): Record<string, string> {
  const errors: Record<string, string> = {};
  const name = String(input.name || '').trim();
  const content = String(input.content || '').trim();
  const email = String(input.email || '').trim();
  const rating = Number(input.rating);

  if (name.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  } else if (name.length > 100) {
    errors.name = 'Name must be 100 characters or fewer.';
  }

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.rating = 'Please select a star rating from 1 to 5.';
  }

  if (content.length < 15) {
    errors.content = 'Please share at least 15 characters about your experience.';
  } else if (content.length > 1000) {
    errors.content = 'Feedback must be 1000 characters or fewer.';
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (input.profileImageUrl && !isSafeHomepageUrl(input.profileImageUrl, { allowEmpty: true })) {
    errors.profileImageUrl = 'Image URL must start with https://, http://, or /.';
  }

  return errors;
}

export const DEFAULT_LOCAL_TAXI_CARD_META: PublicLocalTaxiServiceMeta = {
  key: 'taxi',
  title: 'Local Taxi Booking',
  shortDescription:
    'Dedicated local sightseeing taxis for sacred temples, river ghats, and nearby heritage visits with direct coordinator confirmation.',
  image: '/assets/taxi/taxi-hero-ujjain.jpg',
  imageAlt: 'Local sightseeing taxi in Ujjain near carved temple architecture',
  route: '/taxi-booking',
  ctaText: 'Explore Taxi Services',
  paymentNote: 'No advance online payment required',
  highlights: [
    { label: 'Ujjain Darshan', route: '/taxi-booking/ujjain-darshan' },
    { label: 'Nalkheda Darshan', route: '/taxi-booking/nalkheda-darshan' },
    { label: 'Omkareshwar Darshan', route: '/taxi-booking/omkareshwar-darshan' },
    { label: 'Indore Visiting', route: '/taxi-booking/indore-visiting' },
  ],
};

export const DEFAULT_LONG_DISTANCE_CAB_CARD_META: PublicLongDistanceCabServiceMeta = {
  key: 'cab',
  title: 'Long-Distance Cab Booking',
  shortDescription:
    'Point-to-point intercity cab requests between Ujjain, Indore, Nalkheda, Omkareshwar, and custom destinations with optional return travel.',
  image: '/assets/taxi/cab-highway-hero.jpg',
  imageAlt: 'Comfortable intercity highway cab traveling between Madhya Pradesh cities',
  route: '/cab-booking',
  ctaText: 'Book a Cab',
  paymentNote: 'No advance online payment required',
  popularRoutes: [
    { from: 'Ujjain', to: 'Indore', label: 'Ujjain ↔ Indore' },
    { from: 'Ujjain', to: 'Nalkheda', label: 'Ujjain → Nalkheda' },
    { from: 'Ujjain', to: 'Omkareshwar', label: 'Ujjain → Omkareshwar' },
  ],
};

/**
 * Default structural homepage copy (NO fabricated database records for pujas, blogs, or testimonials).
 */
export const DEFAULT_HOMEPAGE_CONFIG: HomepageConfig = {
  hero: {
    enabled: true,
    eyebrow: 'Ujjain, Madhya Pradesh',
    heading: 'Discover Spiritual Experiences & Travel Services with Poojan',
    subheading: 'Authentic Vedic Rituals, Janam Kundli & Dedicated Pilgrimage Travel',
    description:
      'Book traditional pujas, request personalized Vedic Kundli preparation, arrange local temple sightseeing taxis, or plan long-distance intercity cabs from one trusted platform.',
    backgroundImage: '/src/assets/images/hero_mahakaleshwar_ujjain_1798135644428.jpg',
    primaryCtaText: 'Explore Our Services',
    primaryCtaLink: '#our-services',
    secondaryCtaText: 'Contact Us',
    secondaryCtaLink: '/contact',
  },
  featuredServices: {
    enabled: true,
    heading: 'Featured Services',
    description:
      'Quick access to key offerings across traditional rituals, astrology services, and regional pilgrimage travel.',
    maxItems: 4,
    selectedItems: [],
  },
  services: {
    enabled: true,
    heading: 'Our Services',
    description:
      'Explore four dedicated service modules — from Vedic rituals and Janam Kundli to separate local taxi and intercity cab requests.',
    pujaLimit: 4,
    showKundli: true,
    showLocalTaxi: true,
    showLongDistanceCab: true,
    displayOrder: ['puja', 'kundli', 'taxi', 'cab'],
  },
  blogs: {
    enabled: true,
    heading: 'Latest Blogs & Articles',
    description:
      'Thoughtful guides on Ujjain temple traditions, ritual significance, and respectful pilgrimage planning.',
    count: 3,
    mode: 'LATEST',
  },
  testimonials: {
    enabled: true,
    heading: 'What Our Customers Say',
    description:
      'Reflections shared by devotees and visiting families and approved by our editorial team.',
    count: 6,
    displayStyle: 'CAROUSEL',
  },
  whyChooseUs: {
    enabled: true,
    heading: 'Why Choose Poojan',
    description:
      'Practical care, clear communication, and respect for traditional practices across every service.',
    items: [
      {
        id: 'experienced-pandits',
        icon: 'users',
        title: 'Traditionally Trained Pandits',
        description:
          'Rituals are guided by local Vedic acharyas familiar with Ujjain temple customs and scripture-based sequences.',
        order: 1,
      },
      {
        id: 'authentic-vidhi',
        icon: 'scroll-text',
        title: 'Authentic Vedic Procedures',
        description:
          'Every ceremony follows traditional Sankalp, invocation, chanting, and concluding steps explained clearly for families.',
        order: 2,
      },
      {
        id: 'transparent-pricing',
        icon: 'shield-check',
        title: 'Transparent Service Details',
        description:
          'Puja and Kundli pricing is clearly listed upfront, while Taxi and Cab requests require no advance online payment.',
        order: 3,
      },
      {
        id: 'dedicated-travel',
        icon: 'route',
        title: 'Separate Taxi & Cab Planning',
        description:
          'Local darshan sightseeing and long-distance intercity cabs use dedicated booking forms for clearer coordination.',
        order: 4,
      },
      {
        id: 'personalized-support',
        icon: 'phone-call',
        title: 'Direct Coordinator Support',
        description:
          'Helpful phone and WhatsApp guidance for scheduling, arrival tips, senior seating, and ritual preparations.',
        order: 5,
      },
    ],
  },
  howItWorks: {
    enabled: true,
    heading: 'How It Works',
    description:
      'Five straightforward steps aligned with our Puja, Kundli, Local Taxi, and Long-Distance Cab booking flows.',
    steps: [
      {
        id: 'step-1',
        stepNumber: 1,
        title: 'Choose Your Service',
        description:
          'Explore Puja rituals, Kundli Making, Local Sightseeing Taxi, or Long-Distance Cab Booking based on your plan.',
        order: 1,
      },
      {
        id: 'step-2',
        stepNumber: 2,
        title: 'Review Details & Preferences',
        description:
          'Check inclusions, travel routes, or required birth details before opening the dedicated booking form.',
        order: 2,
      },
      {
        id: 'step-3',
        stepNumber: 3,
        title: 'Sign In & Submit Request',
        description:
          'Enter your schedule, pickup point, or sankalp details securely from your devotee account.',
        order: 3,
      },
      {
        id: 'step-4',
        stepNumber: 4,
        title: 'Confirm & Complete Accordingly',
        description:
          'Puja and Kundli orders support secure online checkout where enabled. Taxi and Cab requests are confirmed directly with our team with no advance online payment.',
        order: 4,
      },
      {
        id: 'step-5',
        stepNumber: 5,
        title: 'Track Updates in Your Dashboard',
        description:
          'View booking references, status changes, and coordinator contact details anytime inside your account.',
        order: 5,
      },
    ],
  },
};

export function validateHomepageConfigForAdmin(config: HomepageConfig): string[] {
  const errors: string[] = [];
  if (!config.hero.heading.trim()) errors.push('Hero heading is required.');
  if (!isSafeHomepageUrl(config.hero.backgroundImage, { allowEmpty: false })) {
    errors.push('Hero background image URL must be a valid relative path or http(s) URL.');
  }
  if (!isSafeHomepageUrl(config.hero.primaryCtaLink, { allowEmpty: false, allowHash: true })) {
    errors.push('Primary CTA link must be a relative path, #anchor, or http(s) URL.');
  }
  if (!isSafeHomepageUrl(config.hero.secondaryCtaLink, { allowEmpty: false, allowHash: true })) {
    errors.push('Secondary CTA link must be a relative path, #anchor, or http(s) URL.');
  }
  if (config.services.pujaLimit < 1 || config.services.pujaLimit > 8) {
    errors.push('Puja card count must be between 1 and 8.');
  }
  if (config.blogs.count < 1 || config.blogs.count > 6) {
    errors.push('Blog count must be between 1 and 6.');
  }
  if (config.testimonials.count < 1 || config.testimonials.count > 12) {
    errors.push('Testimonial count must be between 1 and 12.');
  }
  for (const [idx, item] of config.whyChooseUs.items.entries()) {
    if (!item.title.trim() || !item.description.trim()) {
      errors.push(`Why Choose item #${idx + 1} requires both a title and description.`);
    }
  }
  for (const [idx, step] of config.howItWorks.steps.entries()) {
    if (!step.title.trim() || !step.description.trim()) {
      errors.push(`How It Works step #${idx + 1} requires both a title and description.`);
    }
  }
  return errors;
}

/**
 * Formats an error thrown by API calls without importing apiClient.ts (safe for Node unit tests).
 */
export function formatHomepageError(err: unknown): string {
  if (err && typeof err === 'object') {
    const record = err as { status?: number; code?: string; message?: string };
    if (record.code === 'API_DISABLED') {
      return 'Live backend database is not connected in this preview environment.';
    }
    if (typeof record.message === 'string' && record.message.trim()) {
      return record.message.trim();
    }
  }
  return 'Unable to load live data right now. Please try again shortly.';
}
