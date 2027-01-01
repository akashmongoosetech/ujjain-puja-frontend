import type { EntitySeoFields } from './seo';

export type PujaCategorySlug = string;

export interface PujaPackage {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  pandits: string;
  duration: string;
  samagriIncluded: boolean;
  includes: string[];
  recommended?: boolean;
}

export interface PujaFaq {
  question: string;
  answer: string;
}

export interface PujaReview {
  id: string;
  name: string;
  city: string;
  rating: number;
  comment: string;
  date: string;
}

export type PujaMode = 'ONLINE' | 'OFFLINE';

export type OnlinePujaStatus = 'NOT_STARTED' | 'LINK_SHARED' | 'LIVE' | 'COMPLETED';

export type OfflineAttendanceStatus = 'EXPECTED' | 'CHECKED_IN' | 'ABSENT' | 'COMPLETED';

export type PaymentMethod =
  | 'CASHFREE'
  | 'CASH'
  | 'UPI'
  | 'CARD'
  | 'NET_BANKING'
  | 'CASH_AT_TEMPLE'
  | 'DEMO_UNSPECIFIED';

export interface PujaModeConfig {
  onlineEnabled: boolean;
  offlineEnabled: boolean;
  onlinePrice: number;
  offlinePrice: number;
  onlineCapacity: number;
  offlineCapacity: number;
  offlineLocation: string;
  onlineInstructions: string;
  availableTimeSlots: TimeSlot[];
}

export interface Puja {
  id: string;
  slug: string;
  name: string;
  sanskritName: string;
  category: PujaCategorySlug;
  categoryId?: string;
  shortDescription: string;
  intro: string;
  image: string;
  imageAlt: string;
  imagePosition?: string;
  startingPrice: number;
  duration: string;
  popularity: number;
  featured?: boolean;
  location: string;
  recommendedDays: string;
  muhuratNote: string;
  about: string[];
  significance: string;
  whyPerformed: string[];
  whoShouldConsider: string[];
  traditionalBenefits: string[];
  vidhiSteps: { title: string; detail: string }[];
  samagri: string[];
  includedInBooking: string[];
  packages: PujaPackage[];
  faqs: PujaFaq[];
  reviews: PujaReview[];
  relatedSlugs: string[];
  modeConfig?: PujaModeConfig;
  seo?: EntitySeoFields;
  isActive?: boolean;
}

export interface PujaCategory {
  id?: string;
  slug: PujaCategorySlug;
  name: string;
  sanskritName: string;
  shortDescription: string;
  overview: string;
  image: string;
  imageAlt: string;
    iconKey: string;
    keyDeities: string;
    isActive?: boolean;
}

export interface Testimonial {
  id: string;
  name: string;
  city: string;
  state: string;
  pujaPerformed: string;
  rating: number;
  date: string;
  quote: string;
}

export interface FaqItem {
  id: string;
  category:
    | 'General Questions'
    | 'Puja Information'
    | 'Booking'
    | 'Payment'
    | 'Cancellation'
    | 'Accommodation and Travel';
  question: string;
  answer: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  author: string;
  authorRole: string;
  publishedDate: string;
  readTime: string;
  image: string;
  imageAlt: string;
  content: { heading: string; paragraphs: string[]; bullets?: string[] }[];
  relatedPujaSlugs: string[];
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'Temples' | 'Rituals' | 'Sacred Ghats' | 'Puja Samagri' | 'Video Previews';
  location: string;
  description: string;
  image: string;
  imageAlt: string;
  isVideoPreview?: boolean;
  videoDuration?: string;
}

export interface SacredPlace {
  name: string;
  sanskritName: string;
  subtitle: string;
  description: string;
  image: string;
  imageAlt: string;
  distance: string;
}

export type TimeSlot = 'Morning' | 'Afternoon' | 'Evening';

export interface DevoteeDetails {
  fullName: string;
  mobile: string;
  whatsapp: string;
  email: string;
  gender: string;
  gotra: string;
  city: string;
  state: string;
  country: string;
}

export interface PujaPreferences {
  devoteeCount: number;
  priestPreference: 'No Preference' | 'Hindi Speaking Pandit' | 'Sanskrit Scholar' | 'Regional Language Pandit';
  locationPreference: 'Temple Courtyard (Ujjain)' | 'Shipra Ghat Pavilion' | 'Dedicated Puja Hall' | 'Online Sankalp Participation';
  specialRequirements: string;
  additionalInstructions: string;
}

export interface DemoBooking {
  bookingId: string;
  createdAt: string;
  pujaSlug: string;
  pujaName: string;
  packageId: string;
  packageName: string;
  basePrice: number;
  sampleTax: number;
  convenienceFee: number;
  totalAmount: number;
  date: string;
  timeSlot: TimeSlot;
  devotee: DevoteeDetails;
  preferences: PujaPreferences;
  status:
    | 'Demo Request Confirmed'
    | 'Payment Verified & Confirmed'
    | 'Pending Review (Cash Due)'
    | 'Awaiting Cashfree Payment';
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'error';
  title: string;
  description?: string;
}

// Donation types
export type {
  DonationPaymentStatus,
  DonationReceiptStatus,
  DonationEmailStatus,
  DonationCategory,
  DonationDonor,
  DonationCategorySnapshot,
  DonationCreateInput,
  DonationRecord,
  DonationAuditEvent,
  DonationPaymentResult,
  DonationStats,
  AdminDonationListItem,
  DonationAmountOption,
  PREDEFINED_DONATION_AMOUNTS,
} from './donation';
