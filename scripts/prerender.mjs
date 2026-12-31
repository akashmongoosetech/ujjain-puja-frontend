/**
 * Phase 3 prerender: after `vite build`, emit per-route HTML shells
 * (dist/<path>.html) for static public routes with route-correct
 * title/meta/canonical/OG/Twitter tags and a <noscript> content summary.
 * The React SPA still hydrates over these shells; non-JS crawlers and link
 * previews now see correct per-page metadata instead of homepage metadata.
 *
 * Dynamic routes (/pujas/:slug, /blog/:slug, /puja-categories/:slug) are
 * intentionally excluded — they depend on DB content at request time and
 * are handled by the runtime <Seo> component + backend sitemap.
 *
 * Usage: npm run build:prerender
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const templatePath = path.join(dist, 'index.html');
const SITE_URL = (process.env.VITE_SITE_URL || 'https://ujjayini-pooja.sosapient.in').replace(/\/+$/, '');

const ROUTES = [
  { path: '/', title: 'Ujjain Puja – Vedic Pujas, Kundli Making, Local Taxi & Cab Booking', description: 'Discover spiritual experiences and travel services with Ujjain Puja: book authentic Vedic pujas, request Janam Kundli making, arrange local darshan taxis, or book long-distance intercity cabs.' },
  { path: '/about', title: 'About Us – Our Mission & Ujjain Spiritual Heritage', description: 'Learn about the Ujjain Puja mission, Vedic traditions, sample pandit profiles, and commitment to calm, transparent pilgrimage guidance.' },
  { path: '/pujas', title: 'All Pujas in Ujjain – Complete Vedic Ritual Catalog', description: 'Browse, search, and filter authentic Hindu pujas performed in Ujjain including Mangal Dosh, Bhat Puja, Kaal Sarp Dosh, Navgraha, and Rudrabhishek.' },
  { path: '/puja-categories', title: 'Puja Categories in Ujjain – Dosh Nivaran, Shiva, Navgraha & Pitru', description: 'Explore all traditional Hindu puja categories offered in Ujjain including Dosh Nivaran, Grah Shanti, Navgraha, Shiva, Pitru, and Special Anushthan.' },
  { path: '/blog', title: 'Vedic Knowledge Blog – Ujjain Rituals & Heritage', description: 'Read thoughtfully written articles on Mangal Dosh Puja, Kaal Sarp Dosh, Bhat Puja, Shri Mahakaleshwar heritage, and Navgraha Shanti traditions.' },
  { path: '/testimonials', title: 'Customer Testimonials', description: 'Read approved feedback from devotees and visiting families who used Ujjain Puja services, Kundli Making, local darshan taxis, and intercity cabs.' },
  { path: '/gallery', title: 'Sacred Gallery – Ujjain Temples, Rituals & Videos', description: 'Explore visual glimpses and ritual videos of Ujjain temple architecture, Shipra River twilight lamps, Vedic havan rituals, Rudrabhishek, and authentic puja samagri.' },
  { path: '/contact', title: 'Contact Us – Ujjain Puja Enquiries', description: 'Get in touch with coordinator details, WhatsApp link, validated enquiry form, and location overview for Ujjain, Madhya Pradesh.' },
  { path: '/faqs', title: 'Frequently Asked Questions – Ujjain Puja', description: 'Find categorized answers about Ujjain pujas, samagri, traditional attire, booking flow, sample pricing, cancellation, and travel.' },
  { path: '/kundli-making', title: 'Online Kundli Making – Personalized Janam Kundli', description: 'Request your personalized Janam Kundli online with Ujjain Puja. Submit your birth details, make a secure payment, and track your request online.' },
  { path: '/taxi-booking', title: 'Taxi & Cab Booking in Ujjain, Indore, Nalkheda & Omkareshwar', description: 'Request local sightseeing taxis for Ujjain, Nalkheda, Omkareshwar, and Indore, or long-distance intercity cabs with no online advance payment.' },
  { path: '/taxi-booking/ujjain-darshan', title: 'Ujjain Darshan Taxi Booking – Local Temple Sightseeing', description: 'Request a local sightseeing taxi for Ujjain Darshan covering Mahakaleshwar corridor, Harsiddhi Mata, Kal Bhairav, Sandipani Ashram, Mangalnath, and Ram Ghat.' },
  { path: '/taxi-booking/nalkheda-darshan', title: 'Nalkheda Darshan Taxi – Maa Baglamukhi Temple Visit', description: 'Request a dedicated sightseeing taxi for Maa Baglamukhi Devi Temple Darshan in Nalkheda, Madhya Pradesh. Submit your trip details and confirm directly with our coordinator.' },
  { path: '/taxi-booking/omkareshwar-darshan', title: 'Omkareshwar Darshan Taxi – Narmada Island Jyotirlinga Visit', description: 'Request a dedicated sightseeing taxi for Omkareshwar Jyotirlinga, Mamleshwar Temple, and Narmada ghats. Submit your date and passenger details online.' },
  { path: '/taxi-booking/indore-visiting', title: 'Indore Visiting Taxi – City Sightseeing & Temple Tour', description: 'Request a local sightseeing taxi for Indore covering Rajwada Palace, Lal Bagh Palace, Khajrana Ganesh Mandir, Annapurna Temple, and iconic heritage spots.' },
  { path: '/cab-booking', title: 'Long-Distance Cab Booking – Ujjain, Indore, Nalkheda & Omkareshwar', description: 'Request one-way or return intercity cabs between Ujjain, Indore, Nalkheda, Omkareshwar, or custom routes. Submit online with no advance payment.' },
  { path: '/privacy-policy', title: 'Privacy Policy', description: 'How information entered inside this Ujjain Puja website is handled, stored locally in your browser where applicable, and shared with third parties only as described.' },
  { path: '/terms-and-conditions', title: 'Terms & Conditions', description: 'General terms governing use of the Ujjain Puja informational and booking platform, including the spiritual services disclaimer.' },
  { path: '/cancellation-refund-policy', title: 'Cancellation & Refund Policy', description: 'Devotee-friendly cancellation and rescheduling policy for Ujjain Puja bookings and payments.' },
  { path: '/booking-policy', title: 'Booking Policy', description: 'Guidelines explaining ritual etiquette, arrival timing, and reservation steps for Ujjain Puja bookings.' },
];

function escapeAttr(value) {
  return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function escapeText(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function fullTitle(title) {
  return /ujjain puja/i.test(title) ? title : `${title} | Ujjain Puja`;
}
function setMeta(html, attr, key, content) {
  const tag = `<meta ${attr}="${escapeAttr(key)}" content="${escapeAttr(content)}" />`;
  const pattern = new RegExp(`<meta\\s+${attr}="${key}"\\s+content="[^"]*"\\s*/?>`, 'i');
  if (pattern.test(html)) return html.replace(pattern, tag);
  return html.replace('</head>', `  ${tag}\n</head>`);
}

if (!fs.existsSync(templatePath)) {
  console.error('[prerender] dist/index.html not found — run `vite build` first.');
  process.exit(1);
}
const template = fs.readFileSync(templatePath, 'utf8');

for (const route of ROUTES) {
  const title = fullTitle(route.title);
  const canonical = `${SITE_URL}${route.path === '/' ? '/' : route.path}`;
  let html = template;
  html = html.replace(/<title>[^<]*<\/title>/i, `<title>${escapeText(title)}</title>`);
  html = setMeta(html, 'name', 'description', route.description);
  html = setMeta(html, 'name', 'robots', 'index, follow');
  html = setMeta(html, 'property', 'og:title', title);
  html = setMeta(html, 'property', 'og:description', route.description);
  html = setMeta(html, 'property', 'og:url', canonical);
  html = setMeta(html, 'property', 'og:type', 'website');
  html = setMeta(html, 'name', 'twitter:title', title);
  html = setMeta(html, 'name', 'twitter:description', route.description);
  const canonicalTag = `<link rel="canonical" href="${escapeAttr(canonical)}" />`;
  html = /<link\s+rel="canonical"[^>]*>/i.test(html)
    ? html.replace(/<link\s+rel="canonical"[^>]*>/i, canonicalTag)
    : html.replace('</head>', `  ${canonicalTag}\n</head>`);

  const noscript = `<div id="root"><noscript><main><h1>${escapeText(route.title)}</h1><p>${escapeText(route.description)}</p><p><a href="/">Ujjain Puja — Home</a> · <a href="/pujas">All Pujas</a> · <a href="/contact">Contact</a></p></noscript></main></div>`;
  html = html.replace('<div id="root"></div>', noscript);

  const outPath = route.path === '/' ? templatePath : path.join(dist, `${route.path.slice(1)}.html`);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html);
  console.log(`[prerender] ${route.path} -> ${path.relative(dist, outPath)}`);
}
console.log(`[prerender] done: ${ROUTES.length} route shells`);
