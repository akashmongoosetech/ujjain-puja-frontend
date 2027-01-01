# GEO (Generative Engine Optimization) Audit

## Scope
Readiness for generative search / AI-powered discovery (LLM citations, AI Overviews, answer engines). Not a ranking guarantee.

## 1. Brand Entity Consistency

- Brand: "Ujjain Puja" — consistent across index.html (og:site_name, title, JSON-LD Organization name), SeoSetting siteName, HomePage, footer (assumed).
- URL: https://ujjayini-pooja.sosapient.in/ (canonical, og:url).
- Description consistent: "traditional Vedic pujas, Janam Kundli making, local sightseeing taxi requests, long-distance cab booking in Ujjain, Madhya Pradesh."

## 2. Business Information Consistency

- Location: Ujjain, Madhya Pradesh, India. Service areas: Ujjain, Indore, Nalkheda, Omkareshwar (SeoSetting serviceAreas, Puja location, Category keyDeities).
- Contact: support@ujjayini-pooja.sosapient.in (SeoSetting, Setting, KundliServiceSetting defaults); phone +91 98260 00000 (kundli default).
- Address: verifiedStreetAddress / verifiedPostalCode fields exist in SeoSetting (defaults empty — needs population).
- Hours: not modeled (no openingHours field).

## 3. Brand Mentions & Citations

- No external citation / backlink data available in codebase.
- RSS feed /rss.xml supports content syndication.
- No social profile URLs confirmed rendered (twitterHandle field exists).

## 4. Authoritative Information

- Organization schema (index.html), WebSite schema.
- Pandit credentials (experienceYears, specialization, languages, bio).
- Testimonials (rating, city, content).
- Legal pages (privacy, terms, cancellation, booking).
- About page.

## 5. Service & Product Descriptions

- Puja: name, sanskritName, shortDescription, about, significance, whyPerformed, traditionalBenefits, vidigaSteps, samagri, packages (price, duration, pandits).
- Kundli: KundliServiceSetting.serviceDescription, price ₹500, delivery message.
- Taxi/Cab: service types, cities, pricing model not fully detailed in schema (booking amount computed server-side).

## 6. Content Quality

- Blog model: title, excerpt, content, sections, tags, author, featuredImage, status (PUBLISHED).
- SEO fields per blog (metaTitle, metaDescription, keywords, og/*).
- Content quality depends on admin-entered data; seedContent.js provides seed.

## 7. Source Attribution

- Blogs have author field (default "Ujjain Puja Editorial") and createdBy (Admin ref).
- Testimonials have name/city.
- No `author` schema (Person) confirmed rendered.
- No `publisher` / `sourceOrganization` beyond Organization in index.html.

## 8. Topical Authority

- Topics: Vedic pujas, kundli, taxi/cab, temples (Mahakaleshwar), blogs on Vedic knowledge.
- Chatbot RAG over ChatKnowledge (PUJA/CATEGORY/PANDIT/FAQ/SETTING/POLICY sources) builds topical index.

## 9. Trust Signals

- https canonical URL.
- Testimonials with ratings.
- Pandit verification (experience, specialization).
- Contact form + support email.
- Refund/cancellation policy pages.

## 10. Structured Information

- SEO overrides per page (SeoSetting.pageOverrides[]).
- Puja seo block (meta, og, twitter, schemaType).
- Blog seo block.
- ChatKnowledge contentHash + sourceUpdatedAt for freshness tracking.

## 11. Organization Identity

- Organization JSON-LD in index.html with name, url, description, areaServed.
- No logo URL confirmed rendered (logoUrl field in SeoSetting default empty).
- No founding date / founder / legalName.

## 12. Location Relevance

- areaServed: Ujjain, Indore, Nalkheda, Omkareshwar (Organization JSON-LD).
- serviceAreas in SeoSetting.
- Puja location default "Ujjain Temple Pavilion".
- Category keyDeities "Lord Mahakaleshwar".

## 13. Third-Party Reputation Signals

- No review aggregator integration (Google, Trustpilot) confirmed.
- Testimonials are self-hosted.
- No social proof widgets confirmed.

## GEO Gaps

1. **Medium** — LocalBusiness schema with address, geo coordinates, phone, opening hours not confirmed rendered (address fields exist empty).
2. **Medium** — Organization missing logo, sameAs/social profiles, founder/foundingDate.
3. **Medium** — No Person author schema for blogs/pandits.
4. **Medium** — No external citation/backlink data (off-site, not code-actionable).
5. **Low** — llms.txt / llms-full.txt exist dynamically (good) — verify content completeness.
6. **Low** — Multilingual: public content English-only; chatbot multilingual.

## Recommendations

- Populate SeoSetting verifiedStreetAddress, verifiedPostalCode, contactPhone, logoUrl, twitterHandle; render LocalBusiness + Organization with sameAs.
- Add Person schema for blog authors and pandits.
- Ensure llms.txt/llms-full.txt include key entities, services, contact, pricing summary.
- Keep ChatKnowledge fresh (sourceUpdatedAt, contentHash) for accurate RAG citations.
- Encourage third-party reviews (off-site).
