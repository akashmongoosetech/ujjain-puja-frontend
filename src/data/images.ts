// Exact generated local image paths from our single batch generation
export const IMAGES = {
  heroTemple: '/assets/images/hero_mahakaleshwar_ujjain.jpg',
  havanRitual: '/assets/images/ritual_mangal_havan.jpg',
  shipraGhat: '/assets/images/shipra_river_ghat_ujjain.jpg',
  rudrabhishek: '/assets/images/rudrabhishek_shivalinga.jpg',
  vedicPandits: '/assets/images/vedic_pandits_puja.jpg',
  pujaSamagri: '/assets/images/navgraha_puja_samagri.jpg',
} as const;

/**
 * Site configuration is now managed by the backend admin panel via
 * the /api/v1/settings endpoint. Previously demo/placeholder values
 * have been replaced with empty strings so UI components render empty
 * states rather than sample data when no backend config is available.
 */
export const SITE_CONFIG = {
  brandName: 'Ujjain Puja',
  sanskritTag: 'उज्जैन पूजा',
  city: 'Ujjain, Madhya Pradesh, India',
  supportPhone: '',
  supportEmail: '',
  whatsappNumber: '',
  phoneHref: '',
  address: '',
  taxRatePercent: 0,
  arrangementFeeInr: 0,
  maintenanceMode: false,
  allowNewRegistrations: true,
  announcementBanner: '',
} as const;