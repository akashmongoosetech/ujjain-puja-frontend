export type HomepageServiceKey = 'puja' | 'kundli' | 'taxi' | 'cab';
export type HomepageBlogMode = 'LATEST' | 'FEATURED';
export type HomepageTestimonialStyle = 'CAROUSEL' | 'GRID';
export type TestimonialStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export type HomepageIconKey =
  | 'shield-check'
  | 'users'
  | 'scroll-text'
  | 'calendar-check'
  | 'heart-handshake'
  | 'compass'
  | 'car'
  | 'route'
  | 'phone-call'
  | 'clock'
  | 'map-pin'
  | 'flame'
  | 'book-open'
  | 'check-circle';

export interface HomepageWhyChooseItem {
  id: string;
  icon: HomepageIconKey;
  title: string;
  description: string;
  order: number;
}

export interface HomepageHowItWorksStep {
  id: string;
  stepNumber: number;
  title: string;
  description: string;
  order: number;
}

export interface HomepageConfig {
  hero: {
    enabled: boolean;
    eyebrow: string;
    heading: string;
    subheading: string;
    description: string;
    backgroundImage: string;
    primaryCtaText: string;
    primaryCtaLink: string;
    secondaryCtaText: string;
    secondaryCtaLink: string;
  };
  featuredServices: {
    enabled: boolean;
    heading: string;
    description: string;
    maxItems: number;
    selectedItems: string[];
  };
  services: {
    enabled: boolean;
    heading: string;
    description: string;
    pujaLimit: number;
    showKundli: boolean;
    showLocalTaxi: boolean;
    showLongDistanceCab: boolean;
    displayOrder: HomepageServiceKey[];
  };
  blogs: {
    enabled: boolean;
    heading: string;
    description: string;
    count: number;
    mode: HomepageBlogMode;
  };
  testimonials: {
    enabled: boolean;
    heading: string;
    description: string;
    count: number;
    displayStyle: HomepageTestimonialStyle;
  };
  whyChooseUs: {
    enabled: boolean;
    heading: string;
    description: string;
    items: HomepageWhyChooseItem[];
  };
  howItWorks: {
    enabled: boolean;
    heading: string;
    description: string;
    steps: HomepageHowItWorksStep[];
  };
  seo?: HomepageSeo;
  updatedAt?: string | null;
}

export interface PublicPujaSummary {
  id: string;
  slug: string;
  name: string;
  sanskritName: string;
  category: string;
  shortDescription: string;
  image: string;
  imageAlt: string;
  startingPrice: number;
  duration: string;
  featured: boolean;
  popularity: number;
}

export interface PublicKundliServiceMeta {
  enabled: boolean;
  title: string;
  shortDescription: string;
  priceInr: number;
  currency: 'INR';
  ctaText: string;
  image: string;
  imageAlt: string;
  route: string;
}

export interface PublicLocalTaxiServiceMeta {
  key: 'taxi';
  title: string;
  shortDescription: string;
  image: string;
  imageAlt: string;
  route: string;
  ctaText: string;
  paymentNote: string;
  highlights: { label: string; route: string }[];
}

export interface PublicLongDistanceCabServiceMeta {
  key: 'cab';
  title: string;
  shortDescription: string;
  image: string;
  imageAlt: string;
  route: string;
  ctaText: string;
  paymentNote: string;
  popularRoutes: { from: string; to: string; label: string }[];
}

export interface FeaturedServiceCard {
  key: string;
  kind: 'PUJA' | 'KUNDLI' | 'LOCAL_TAXI' | 'LONG_DISTANCE_CAB';
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  priceInr: number | null;
  route: string;
  ctaText: string;
}

export interface PublicBlogSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  featuredImage: string;
  featuredImageAltText: string;
  category: string;
  tags: string[];
  isFeatured: boolean;
  publishedAt: string | null;
}

export interface TestimonialSeo {
  metaTitle?: string;
  metaDescription?: string;
  focusKeyword?: string;
  secondaryKeywords?: string[];
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImageUrl?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImageUrl?: string;
  schemaType?: string;
  noIndex?: boolean;
  noFollow?: boolean;
}

export interface PublicTestimonialRecord {
  id: string;
  name: string;
  city: string;
  state: string;
  serviceUsed: string;
  rating: number;
  content: string;
  profileImageUrl: string;
  isFeatured: boolean;
  publishedAt: string | null;
  seo?: TestimonialSeo;
}

export interface AdminTestimonialRecord extends PublicTestimonialRecord {
  status: TestimonialStatus;
  displayOrder: number;
  email: string;
  adminNote: string;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface TestimonialSummaryCounts {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}

export interface HomepageSeo {
  metaTitle?: string;
  metaDescription?: string;
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImageUrl?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImageUrl?: string;
  focusKeyword?: string;
  secondaryKeywords?: string[];
  schemaType?: string;
  noIndex?: boolean;
  noFollow?: boolean;
}

export interface HomepagePayload {
  config: HomepageConfig;
  seo?: HomepageSeo;
  featuredServices: FeaturedServiceCard[];
  services: {
    pujas: PublicPujaSummary[];
    kundli: PublicKundliServiceMeta | null;
    localTaxi: PublicLocalTaxiServiceMeta | null;
    longDistanceCab: PublicLongDistanceCabServiceMeta | null;
  };
  blogs: PublicBlogSummary[];
  testimonials: PublicTestimonialRecord[];
}

export interface FeaturedOptionItem {
  key: string;
  label: string;
  type: 'service' | 'puja';
}

export interface SubmitTestimonialInput {
  name: string;
  city?: string;
  state?: string;
  serviceUsed?: string;
  rating: number;
  content: string;
  email?: string;
  profileImageUrl?: string;
}
