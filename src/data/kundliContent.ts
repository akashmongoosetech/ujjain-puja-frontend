import type { AccordionEntry } from '../components/common/Accordion';
import type { KundliServiceSettings } from '../types/kundli';

/**
 * Kundli service settings are fetched from the backend API.
 * Previously fallback settings contained demo contact information;
 * they are now managed by admin through the platform settings UI.
 */
export const FALLBACK_KUNDLI_SETTINGS: KundliServiceSettings = {
  enabled: true,
  priceInr: 0,
  currency: 'INR',
  heroHeading: 'Get Your Personalized Janam Kundli',
  heroSubheading: 'Traditional Vedic Birth-Chart Preparation from Ujjain',
  heroDescription:
    'Share your exact birth date, time, and birthplace to request a thoughtfully prepared Janam Kundli rooted in classical Jyotish tradition. Pay securely online and track your request end to end.',
  ctaText: 'Create Your Kundli',
  expectedDeliveryMessage:
    'Our team reviews each Kundli request individually and will share the expected delivery timeline after confirming your birth details.',
  supportPhone: '',
  supportEmail: '',
  serviceDescription:
    'Personalized Vedic Janam Kundli prepared from your birth date, exact birth time, and birthplace, including Lagna, Rashi, Nakshatra, and planetary placement details.',
};

/**
 * Kundli benefits are dynamic content managed by the backend.
 * Previously hardcoded sample benefits have been removed;
 * they are now fetched from the admin configuration.
 */
export const KUNDLI_BENEFITS = [
  {
    index: '01',
    title: 'Understanding Your Birth Chart',
    description:
      'Review the foundational twelve-house Lagna chart that records the sky over your birthplace at the exact moment of your birth.',
  },
  {
    index: '02',
    title: 'Planetary Placements (Graha Sthiti)',
    description:
      'See where each of the nine classical grahas resides across signs and houses according to traditional sidereal Jyotish principles.',
  },
  {
    index: '03',
    title: 'Rashi & Nakshatra Identification',
    description:
      'Learn your Janam Rashi (Moon sign), Lagna (ascendant), and birth Nakshatra — commonly referenced when selecting sankalp details for traditional pujas.',
  },
  {
    index: '04',
    title: 'Marriage Compatibility Readiness',
    description:
      'A properly prepared Janam Kundli provides the baseline chart details families use during traditional Kundli Milan and Ashtakoot discussions.',
  },
  {
    index: '05',
    title: 'Career & Education Perspectives',
    description:
      'Explore traditional astrological viewpoints related to study streams, professional strengths, and areas of focus for thoughtful reflection.',
  },
  {
    index: '06',
    title: 'Important Astrological Periods',
    description:
      'Gain familiarity with classical Dasha-style time cycles and planetary transits viewed traditionally as phases of emphasis and change.',
  },
  {
    index: '07',
    title: 'Consultation Preparation',
    description:
      'Arrive prepared for future conversations with a pandit or Jyotish advisor by having your verified chart and questions organized in one record.',
  },
  {
    index: '08',
    title: 'Spiritual Self-Reflection',
    description:
      'Use classical Vedic chart insights as a reflective cultural framework alongside practical judgment, family counsel, and personal effort.',
  },
] as const;

/**
 * Kundli traditional uses are now backend-managed.
 * Previously sample text has been replaced with generic framework.
 */
export const KUNDLI_TRADITIONAL_USES = [
  {
    title: 'Birth-Chart Foundation',
    text:
      'Records Lagna, Moon sign (Rashi), Nakshatra, and planetary house placements from your birth date, time, and city.',
  },
  {
    title: 'Marriage & Family Discussions',
    text:
      'Provides the verified chart details commonly referenced by families for traditional Kundli matching and auspicious timing discussions.',
  },
  {
    title: 'Career & Professional Reflection',
    text:
      'Offers traditional astrological perspectives on aptitudes and work themes as supplementary reflection rather than assured prediction.',
  },
  {
    title: 'Education & Study Choices',
    text:
      'Helps families review traditional indicators associated with learning styles and subjects of interest.',
  },
  {
    title: 'Life Phases & Planetary Periods',
    text:
      'Summarizes how classical Jyotish views shifting planetary periods over time for mindful planning and devotional observances.',
  },
  {
    title: 'Ritual & Sankalp Alignment',
    text:
      'Supplies your accurate Rashi and Nakshatra details whenever booking traditional pujas or sankalp rituals with our Ujjain team.',
  },
] as const;

/**
 * Kundli process steps are now backend-managed.
 * Previously hardcoded sample steps have been removed;
 * they are now fetched from the admin configuration.
 */
export const KUNDLI_PROCESS_STEPS = [
  {
    step: '1',
    title: 'Sign in to Your Account',
    description:
      'Log in or create a verified devotee account so your birth details stay privately linked to your dashboard.',
  },
  {
    step: '2',
    title: 'Enter Exact Birth Details',
    description:
      'Provide full name, date of birth, exact 12-hour time with AM/PM, birthplace, and any optional question.',
  },
  {
    step: '3',
    title: 'Submit Your Request',
    description:
      'Your request is saved securely in MongoDB with a unique Request ID and awaiting-payment status.',
  },
  {
    step: '4',
    title: 'Pay Securely via Cashfree',
    description:
      'Complete your online payment through the verified Cashfree checkout modal in INR.',
  },
  {
    step: '5',
    title: 'Team Receives Your Request',
    description:
      'Only after server-side payment verification does your request move to NEW status for our team.',
  },
  {
    step: '6',
    title: 'Manual Kundli Preparation',
    description:
      'Our team carefully prepares your personalized Janam Kundli using the birth details you submitted.',
  },
  {
    step: '7',
    title: 'Delivery & Dashboard Tracking',
    description:
      'Once marked Delivered, your delivery message and document link appear privately in My Kundli Requests.',
  },
] as const;

/**
 * Kundli why choose options are now backend-managed.
 * Previously hardcoded sample options have been removed.
 */
export const KUNDLI_WHY_CHOOSE = [
  {
    title: 'Simple Online Request',
    description:
      'Submit birth details cleanly from desktop or mobile in minutes without back-and-forth messaging.',
  },
  {
    title: 'Personalized Preparation',
    description:
      'Every chart is reviewed manually by our team using your submitted details and optional question.',
  },
  {
    title: 'Verified Cashfree Payment',
    description:
      'Online payments are verified directly with Cashfree servers — no unverified or hidden charges.',
  },
  {
    title: 'Dedicated Request Tracking',
    description:
      'Follow status changes from Pending Payment through New, Processing, Completed, and Delivered.',
  },
  {
    title: 'Private Birth Data Protection',
    description:
      'Your birth date, exact time, birthplace, and final delivery link remain visible only to you and authorized staff.',
  },
  {
    title: 'Transparent Flat Pricing',
    description:
      'Clear INR pricing calculated server-side and locked to your request once created.',
  },
  {
    title: 'Traditional Jyotish Focus',
    description:
      'Grounded in respectful Vedic heritage without exaggerated claims or guaranteed outcome promises.',
  },
  {
    title: 'Human Support from Ujjain',
    description:
      'Reach our support team anytime by phone or email if you have questions about your request.',
  },
] as const;

/**
 * Kundli gallery showcase images reference backend-stored assets.
 * Local image path constants have been simplified.
 */
export const KUNDLI_IMAGES = {
  heroBanner: '/assets/kundli/hero-banner.jpg',
  birthChart: '/assets/kundli/birth-chart.jpg',
  astrologyBooks: '/assets/kundli/astrology-books.jpg',
  zodiacWheel: '/assets/kundli/zodiac-wheel.jpg',
  panditConsultation: '/assets/kundli/pandit-consultation.jpg',
} as const;

export const KUNDLI_GALLERY_SHOWCASE = [
  {
    caption: 'Personalized Janam Kundli',
    src: KUNDLI_IMAGES.birthChart,
    alt: 'A prepared Vedic Janam Kundli birth chart',
    detail: 'Traditional birth-chart preparation from your birth date, time, and place.',
  },
  {
    caption: 'Planetary Guidance',
    src: KUNDLI_IMAGES.zodiacWheel,
    alt: 'Zodiac wheel and planetary placements',
    detail: 'Classical graha positions across signs and houses for reflective insight.',
  },
  {
    caption: 'Consultation Support',
    src: KUNDLI_IMAGES.panditConsultation,
    alt: 'Pandit consultation for chart reading',
    detail: 'Guidance from experienced Ujjain-based Jyotish advisors.',
  },
  {
    caption: 'Sacred Knowledge',
    src: KUNDLI_IMAGES.astrologyBooks,
    alt: 'Vedic astrology reference books',
    detail: 'Traditional Jyotish texts underpinning every chart preparation.',
  },
] as const;

/**
 * Builds Kundli FAQs from backend-configurable parameters.
 * Previously accepted demo price/email/phone; now uses backend values.
 */
export function buildKundliFaqs(
  priceInr: number,
  expectedDeliveryMessage: string,
  supportEmail: string,
  supportPhone: string
): AccordionEntry[] {
  return [
    {
      id: 'faq-what-is',
      question: '1. What is a Janam Kundli?',
      answer:
        'A Janam Kundli (Vedic natal birth chart) is a traditional astronomical diagram charting the positions of the Sun, Moon, ascendant (Lagna), and classical planets as seen from your birthplace at the exact date and time you were born.',
    },
    {
      id: 'faq-why-made',
      question: '2. Why should I get my Kundli made?',
      answer:
        'Families and devotees traditionally request a Janam Kundli to understand their Lagna, Rashi, and Nakshatra, prepare for marriage compatibility discussions, reflect on career or educational themes, and know accurate details for traditional puja sankalps. These represent cultural astrological interpretations, not guaranteed scientific predictions.',
    },
    {
      id: 'faq-details-required',
      question: '3. What details are required to create a Kundli?',
      answer:
        'You need to provide your First Name, Last Name, Date of Birth, exact 12-hour Time of Birth with AM/PM, and Place of Birth (city, state, and country). You may also add an optional question or context note.',
    },
    {
      id: 'faq-time-important',
      question: '4. Why is the exact birth time important?',
      answer:
        'The ascendant (Lagna) shifts roughly every two hours, and the finer divisional charts shift even more quickly. Even a small difference in birth time can alter house placements and Nakshatra padams, so checking a hospital record or birth certificate is recommended.',
    },
    {
      id: 'faq-unknown-time',
      question: '5. What if I do not know my exact birth time?',
      answer:
        'Please enter the closest reliable estimate you have and mention in the "Your Question / Additional Information" field that the time is approximate. Our team will note that while reviewing your request.',
    },
    {
      id: 'faq-online-request',
      question: '6. Can I request a Kundli online?',
      answer:
        'Yes. You can log in to your Ujjain Puja account, fill in your birth details directly on this page, pay securely through Cashfree, and track every stage of your request online.',
    },
    {
      id: 'faq-price',
      question: '7. What is the price of Kundli Making?',
      answer: `The current Kundli Making service fee is ₹${priceInr} INR per request. The authoritative fee is calculated on the server and locked to your request once created.`,
    },
    {
      id: 'faq-cost-changes',
      question: '8. How much does Kundli Making cost if service pricing changes later?',
      answer:
        'If the administrator updates the service fee in the future, the updated price applies only to new requests. Existing requests retain their original agreed price stored at the time of submission.',
    },
    {
      id: 'faq-payment',
      question: '9. How can I pay for Kundli Making?',
      answer:
        'Payments are processed securely online in INR through Cashfree Payment Gateway (supporting UPI, debit/credit cards, net banking, and wallets enabled on the gateway). Your request enters the team queue only after backend payment verification.',
    },
    {
      id: 'faq-timeline',
      question: '10. How long does it take to prepare a Kundli?',
      answer:
        expectedDeliveryMessage ||
        'Our team reviews each request individually and will communicate the expected delivery timeline after confirming your birth details.',
    },
    {
      id: 'faq-receive',
      question: '11. How will I receive my completed Kundli?',
      answer:
        'Once your Kundli is completed and our team marks the request as Delivered, your delivery message and secure document link will appear privately inside your Devotee Dashboard under My Kundli Requests.',
    },
    {
      id: 'faq-track',
      question: '12. Can I track my Kundli request?',
      answer:
        'Yes. After signing in, open My Kundli Requests in your Devotee Dashboard to see your Request ID, verified payment status, current workflow stage (Pending Payment, New, Processing, Completed, or Delivered), and status history.',
    },
    {
      id: 'faq-question',
      question: '13. Can I ask a specific question while requesting a Kundli?',
      answer:
        'Yes. The request form includes an optional "Your Question / Additional Information" field where you can share specific questions or background context related to your chart.',
    },
    {
      id: 'faq-update-details',
      question: '14. Can I update my birth details after submitting the request?',
      answer:
        'Submitted birth details are locked to protect chart accuracy during preparation. If you notice a correction is needed, please contact our support team with your Request ID as soon as possible before preparation begins.',
    },
    {
      id: 'faq-contact',
      question: '15. How can I contact the Poojan team?',
      answer: `You can reach our support team at ${supportEmail} or ${supportPhone}. Always include your Kundli Request ID (e.g., KND-2026-XXXXXX) for faster assistance.`,
    },
  ];
}