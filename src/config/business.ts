/**
 * Centralized Business Contact Configuration (Frontend)
 * Single source of truth for all official business contact information.
 * Mirrors backend config at src/config/business.js
 */

export const BUSINESS = {
  // Official Business Identity
  brandName: 'Ujjayini Puja',
  sanskritTag: 'उज्जयिनी पूजा',
  tagline: 'Authentic Vedic Pujas & Spiritual Services in Ujjain',

  // Official Contact Details (as specified in requirements)
  phone: {
    display: '+91-9685533878',
    href: 'tel:+919685533878',
    raw: '9685533878',
    international: '+919685533878',
  },

  email: {
    primary: 'admin@sosapient.in',
    support: 'admin@sosapient.in',
    replyTo: 'admin@sosapient.in',
  },

  whatsapp: {
    number: '9685533878',
    display: '+91-9685533878',
    href: 'https://wa.me/919685533878',
  },

  address: {
    line1: 'Anand Nagar, Vasant Vihar',
    line2: 'Ujjain, Madhya Pradesh 456010',
    country: 'India',
    full: 'Anand Nagar, Vasant Vihar, Ujjain, Madhya Pradesh 456010, India',
    googleMapsQuery: 'Anand Nagar, Vasant Vihar, Ujjain, Madhya Pradesh 456010',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Anand+Nagar%2C+Vasant+Vihar%2C+Ujjain%2C+Madhya+Pradesh+456010',
    coordinates: {
      lat: 23.1765,
      lng: 75.7885,
    },
  },

  // Business Hours
  hours: {
    weekdays: '9:00 AM - 7:00 PM IST',
    saturday: '9:00 AM - 7:00 PM IST',
    sunday: '9:00 AM - 5:00 PM IST',
    timezone: 'Asia/Kolkata',
  },

  // Social Media (placeholders - update when available)
  social: {
    facebook: '',
    instagram: '',
    twitter: '',
    youtube: '',
    linkedin: '',
  },

  // SEO / Structured Data
  seo: {
    organizationName: 'Ujjayini Puja',
    alternateName: 'Ujjain Puja',
    legalName: 'Ujjayini Puja',
    url: 'https://ujjayini-pooja.sosapient.in',
    logo: 'https://ujjayini-pooja.sosapient.in/assets/images/logo.png',
    sameAs: [],
    areaServed: 'India',
    priceRange: '₹501 - ₹2,10,000',
    currenciesAccepted: 'INR',
    paymentAccepted: 'Cash, UPI, Credit Card, Debit Card, Net Banking',
  },
} as const;

/**
 * Build WhatsApp URL with pre-filled message
 */
export function buildWhatsAppUrl(message: string, phoneNumber?: string): string {
  const number = phoneNumber || BUSINESS.whatsapp.number;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/**
 * Get Google Maps directions URL
 */
export function getGoogleMapsDirectionsUrl(destination?: string): string {
  const query = destination || BUSINESS.address.googleMapsQuery;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`;
}

/**
 * Get formatted address for display
 */
export function getFormattedAddress(): string {
  return BUSINESS.address.full;
}

/**
 * Get structured data (JSON-LD) for LocalBusiness schema
 */
export function getLocalBusinessSchema(): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: BUSINESS.brandName,
    alternateName: BUSINESS.seo.alternateName,
    legalName: BUSINESS.seo.legalName,
    url: BUSINESS.seo.url,
    logo: BUSINESS.seo.logo,
    telephone: BUSINESS.phone.international,
    email: BUSINESS.email.primary,
    address: {
      '@type': 'PostalAddress',
      streetAddress: BUSINESS.address.line1,
      addressLocality: 'Ujjain',
      addressRegion: 'Madhya Pradesh',
      postalCode: '456010',
      addressCountry: 'IN',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: BUSINESS.address.coordinates.lat,
      longitude: BUSINESS.address.coordinates.lng,
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '09:00',
        closes: '19:00',
      },
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: 'Saturday',
        opens: '09:00',
        closes: '19:00',
      },
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: 'Sunday',
        opens: '09:00',
        closes: '17:00',
      },
    ],
    priceRange: BUSINESS.seo.priceRange,
    currenciesAccepted: BUSINESS.seo.currenciesAccepted,
    paymentAccepted: BUSINESS.seo.paymentAccepted,
    areaServed: {
      '@type': 'Country',
      name: 'India',
    },
    sameAs: BUSINESS.seo.sameAs.filter(Boolean),
  };
}

/**
 * Get Organization schema for JSON-LD
 */
export function getOrganizationSchema(): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: BUSINESS.brandName,
    alternateName: BUSINESS.seo.alternateName,
    legalName: BUSINESS.seo.legalName,
    url: BUSINESS.seo.url,
    logo: BUSINESS.seo.logo,
    telephone: BUSINESS.phone.international,
    email: BUSINESS.email.primary,
    address: {
      '@type': 'PostalAddress',
      streetAddress: BUSINESS.address.line1,
      addressLocality: 'Ujjain',
      addressRegion: 'Madhya Pradesh',
      postalCode: '456010',
      addressCountry: 'IN',
    },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: BUSINESS.phone.international,
        contactType: 'customer service',
        availableLanguage: ['Hindi', 'English'],
        hoursAvailable: {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
          opens: '09:00',
          closes: '19:00',
          timezone: 'Asia/Kolkata',
        },
      },
    ],
    sameAs: BUSINESS.seo.sameAs.filter(Boolean),
  };
}

export default BUSINESS;