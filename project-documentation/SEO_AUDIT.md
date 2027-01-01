# SEO Audit

## Scope
Technical + on-page SEO audit of the Ujjain Puja frontend + backend. Based on `index.html`, `src/components/common/Seo.tsx`, pages, backend dynamic SEO endpoints, and Mongoose SEO schemas.

## 1. Index.html (Homepage Root)

Verified present:
- `<title>` — "Ujjain Puja – Vedic Pujas, Kundli Making, Local Taxi & Cab Booking" ✓
- `<meta name="description">` — present ✓
- `<meta name="robots" content="index, follow">` ✓
- `<meta name="theme-color">` #701F27 ✓
- Canonical `<link rel="canonical" href="https://ujjayini-pooja.sosapient.in/">` ✓
- Open Graph: og:title, og:description, og:type, og:locale, og:site_name, og:url, og:image ✓
- Twitter Cards: twitter:card summary_large_image, twitter:title, twitter:description, twitter:image ✓
- `<link rel="alternate" type="application/rss+xml" href="/rss.xml">` ✓
- JSON-LD (Organization + WebSite) in `<script id="ujjain-puja-base-jsonld">` ✓
- Google Fonts preconnect (fonts.googleapis.com, fonts.gstatic.com) ✓
- `lang="en-IN"` ✓

SEO concerns on index.html:
- og:image / twitter:image point to `https://ujjayini-pooja.sosapient.in/src/assets/images/hero_mahakaleshwar_ujjain_1798135644428.jpg` — a timestamped asset that may not exist in production; image optimization not verified.
- No `image:image:secure_url` / `image:image:alt` OG image tags.
- No `article:publisher` / Facebook Page ID.

## 2. SEO Component (`src/components/common/Seo.tsx`)

Used by pages to set title, description, canonicalPath, ogTitle, ogDescription, ogImage, keywords, schema. HomePage uses it with ORGANIZATION_SCHEMA + WebSite schema. Needs review across all pages for consistent usage (spot-check not exhaustive).

## 3. Page Titles & Meta Descriptions

HomePage: title + description set (verified in HomePage.tsx).
Other pages: need per-page verification. Based on route inventory, pages include About, PujaDetail, CategoryDetail, BlogList, BlogDetail, Kundli, Taxi, Gallery, Testimonials, FAQs, Contact, Legal — each should have unique title/meta. Not all verified in this audit (assumption: Seo component used; verify per page).

## 4. Dynamic SEO Endpoints (Backend)

Mounted in `src/app.js` at root, generated from MongoDB:
- GET `/sitemap.xml` (seoController.getSitemapXml)
- GET `/robots.txt` (seoController.getRobotsTxt)
- GET `/llms.txt` (seoController.getLlmsTxt)
- GET `/llms-full.txt` (seoController.getLlmsFullTxt)
- GET `/rss.xml` (seoController.getBlogRssXml)
- GET `/api/v1/seo/config` (getPublicSeoConfig)
- GET `/api/v1/seo/redirect` (lookupSlugRedirect)

Driven by `SeoSetting` model (siteName, siteUrl, defaultTitleSuffix, defaultDescription, defaultOgImage, twitterHandle, locale, contactPhone, contactEmail, verifiedStreetAddress, verifiedPostalCode, serviceAreas, robotsTxtExtra, llmsTxtIntro, logoUrl, defaultTitleTemplate, gscPropertyUrl, bingSiteUrl, automation, pageOverrides[]) and `SeoAudit` model.

SEO settings are admin-editable (`/api/v1/admin/seo`, `/api/v1/admin/website-seo`).

## 5. Schema.org / JSON-LD

Present:
- index.html: Organization + WebSite JSON-LD ✓
- HomePage: ORGANIZATION_SCHEMA + WebSite schema ✓
- Puja model has `seo.schemaType` (default 'Service') — per-puja schema
- Blog model has `seo` (keywords, og/*, twitter/*) but no explicit schemaType field
- GalleryItem, Category have imageAlt/altText

Missing/partial:
- No LocalBusiness schema with address/geo coordinates for Ujjain temple location (verifiedStreetAddress and verifiedPostalCode exist in SeoSetting but not confirmed rendered as LocalBusiness JSON-LD).
- No Service schema per puja page confirmed rendered.
- No Product schema for packages/pricing.
- No FAQ schema rendered from Puja.faqs[] or Testimonials.
- No BreadcrumbList schema confirmed (Breadcrumbs component exists but schema not verified).
- No Organization logo/address consistently rendered beyond index.html.

## 6. Heading Hierarchy

HomePage sections: HeroSection (h1), FeaturedServicesSection, ServicesSection, LatestBlogsSection, TestimonialsSection, WhyChooseUsSection, HowItWorksSection, HomePageCTA. Need to verify h1/h2/h3 hierarchy per page (not exhaustively verified).

## 7. Image Alt Attributes

- Puja model: imageAlt field ✓
- GalleryItem: altText field ✓
- Blog: featuredImageAltText, sections[].imageAltText ✓
- SectionHeading / SafeImage components exist
- Need to verify all `` in pages have alt text (not exhaustively verified)
- og:image present on index.html

## 8. URL Structure & Canonical

- Canonical on index.html ✓
- Slug-based URLs: /pujas/:slug, /blog/:slug, /puja-categories/:categorySlug ✓
- Slug validation regex `^[a-z0-9]+(?:-[a-z0-9]+)*$` ✓
- SlugRedirect model for redirect lookup ✓
- No trailing-slash normalization confirmed
- PujaAliasRedirect: /puja/:slug -> /pujas/:slug ✓

## 9. Sitemap & Robots

- Dynamic sitemap.xml from MongoDB ✓
- Dynamic robots.txt from MongoDB (robotsTxtExtra field in SeoSetting) ✓
- No static /sitemap.xml or /robots.txt file in public/ (dynamic via backend) ✓ acceptable
- RSS /rss.xml ✓

## 10. Indexability / Crawlability

- robots meta: index, follow ✓
- No `noindex` on public pages confirmed
- Puja `seo.noIndex` / `seo.noFollow` fields exist (per-page control) ✓
- SPA: client-side rendering; crawlers may not execute JS. Prerender script (`scripts/prerender.mjs`) generates static route shells — mitigates CSR crawlability. Needs verification that prerender covers all routes.
- Backend serves dist/ SPA fallback; API/SEO paths take precedence ✓

## 11. Performance / Core Web Vitals

- Lazy route splitting (React.lazy + Suspense) ✓ (improves TTI/TBT)
- HomePage eager-loaded for LCP/FCP ✓
- Google Fonts preconnect ✓
- Tailwind v4 (utility CSS) ✓
- Image optimization: SafeImage component; no confirmed Next/Image equivalent or automatic compression/format conversion
- Bundle size not analyzed

## 12. Mobile / Responsive

- Tailwind responsive classes used (assumed); no specific breakpoints audit done
- `overflow-x: clip`, `scroll-behavior: smooth` in index.css ✓
- `prefers-reduced-motion` support ✓

## 13. Duplicate Content

- /api/v1/* and /api/* aliases serve same data (API, not HTML) — not SEO duplicate content
- /puja/:slug redirects to /pujas/:slug (avoids duplicate) ✓
- /admin/seo redirects to /admin/website-seo ✓

## 14. 404 Page

- NotFoundPage exists for `*` route ✓ (client-side; server returns SPA fallback or 404 via notFoundHandler for API)

## 15. Structured Data Summary (Gaps)

| Schema | Present? | Notes |
|--------|----------|-------|
| Organization | Yes | index.html JSON-LD |
| WebSite | Yes | index.html + HomePage |
| LocalBusiness | Partial | SeoSetting has address fields but LocalBusiness JSON-LD not confirmed rendered |
| Service | Partial | Puja.seo.schemaType default 'Service'; render not confirmed |
| Product | No | Packages/pricing not marked up |
| FAQ | No | Puja.faqs[] / Testimonials not marked as FAQ schema |
| BreadcrumbList | No | Breadcrumbs component exists; schema not confirmed |
| Article/BlogPosting | Partial | Blog has seo fields; schema render not confirmed |
| Review | Partial | Testimonials/reviews exist; schema not confirmed |

## 16. Issues (Priority)

1. **Medium** — Verify all pages use `<Seo>` with unique title/meta; some pages may fall back to defaults.
2. **Medium** — Confirm prerender.mjs covers all public routes for crawler-friendly static HTML.
3. **Medium** — Add LocalBusiness JSON-LD (Ujjain address, geo, phone) using SeoSetting verifiedStreetAddress/verifiedPostalCode/contactPhone.
4. **Low** — Add FAQ schema for Puja.faqs[] and BlogPosting schema for blogs.
5. **Low** — Optimize og:image asset (timestamped URL may 404 in prod); add image alt/secure_url.
6. **Low** — Add BreadcrumbList schema.
7. **Informational** — Per-page heading hierarchy (h1/h2/h3) audit not exhaustive.
