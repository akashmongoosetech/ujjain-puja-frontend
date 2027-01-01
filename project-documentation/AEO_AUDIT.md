# AEO (Answer Engine Optimization) Audit

## Scope
Answer Engine Optimization — how well the site surfaces direct answers for AI-powered answer engines and featured snippets.

## 1. FAQ Content

- `src/data/faqs.ts` — static FAQ data (fallback).
- Puja model includes `faqs[]` (question, answer) per puja.
- Testimonials model includes reviews.
- ChatbotSettings has `publicFaqs[]` (question, answer, category) with default suggested questions in Hindi/English/Hinglish.
- `/faqs` page (FaqsPage).

AEO strength: FAQ content exists in structured form (question/answer pairs) across pujas, chatbot settings, and a dedicated FAQ page.

## 2. Question-Based Headings

Not exhaustively verified. HomePage uses section headings ("Why Choose Poojan", "How It Works") but question-format headings (e.g., "How do I book a puja?") not confirmed.

## 3. Direct-Answer Content

- Chatbot welcomeMessage + fallbackMessage provide direct answers.
- Chatbot `businessInfo` field describes booking steps directly.
- Puja shortDescription, about[], significance, traditionalBenefits[] provide direct descriptive content.
- Blog sections (heading, content) support direct answers.

## 4. Featured Snippet Opportunities

- Short, factual answers exist (puja price, duration, pandit languages, booking steps) — good for featured snippets if marked up with FAQ/HowTo schema.
- Currently no FAQ schema / HowTo schema confirmed rendered (see SEO_AUDIT gaps).

## 5. Conversational Search Queries

Chatbot supports Hindi, English, Hinglish (`languageHint: en/hi/hinglish/auto`). Suggested questions include:
- "कौन-कौन सी पूजा उपलब्ध हैं?" (Hindi)
- "What is the price of Mangal Dosh Puja?"
- "How can I book a puja?"
- "Which languages do your Pandits speak?"

Good alignment with conversational / voice search.

## 6. Semantic Content Structure

- Puja: about, significance, whyPerformed, whoShouldConsider, traditionalBenefits, vidigaSteps, samagri — semantically rich.
- Blog: sections with heading + content.
- Category: keyDeities, shortDescription, overview.

## 7. Entity Consistency

- Organization: "Ujjain Puja" consistent in index.html JSON-LD, SeoSetting siteName, index.css, HomePage.
- Location: Ujjain, Madhya Pradesh; service areas Ujjain/Indore/Nalkheda/Omkareshwar (SeoSetting serviceAreas, Puja location, Category keyDeities "Lord Mahakaleshwar").
- Entity: Puja, Pandit, Category, Blog, Kundli, Taxi/Cab — consistent domain model.

## 8. Knowledge Graph Signals

- Organization schema (index.html) ✓
- WebSite schema ✓
- Service schema potential (Puja.seo.schemaType) — not confirmed rendered
- LocalBusiness missing (no address/geo JSON-LD confirmed)
- No sameAs / social profile URLs confirmed (twitterHandle exists in SeoSetting but not confirmed rendered)

## 9. Trust & Authority Signals

- Testimonials with rating, city, content.
- Pandit profiles with experienceYears, specialization, languages, bio.
- "Pt. Govind Narayan Sharma" seed admin title.
- About page, Legal pages (privacy, terms, cancellation, booking).
- Contact page + ContactEnquiry.

## 10. Clear Service Descriptions

- KundliServiceSetting.serviceDescription, heroHeading/subheading/description.
- Puja shortDescription/about/significance.
- Category shortDescription/overview.

## AEO Gaps

1. **Medium** — No FAQ schema markup rendered (Puja.faqs[], ChatbotSettings.publicFaqs, /faqs page) — answer engines can't easily extract Q&A.
2. **Medium** — No HowTo schema for "How to book a puja" / kundli process.
3. **Medium** — Question-based headings not confirmed; content not optimized for "what is / how do I / where is" queries in HTML headings.
4. **Low** — No `article:publisher` / author schema for blogs (author field exists as text, not structured).
5. **Low** — Multilingual content (Hindi/Hinglish) exists in chatbot but public pages are English-only (lang="en-IN").

## Recommendations

- Add FAQ schema JSON-LD on /faqs, Puja detail, and blog pages.
- Add HowTo schema for booking flow and kundli request flow.
- Use question-format H2/H3 headings targeting conversational queries.
- Add LocalBusiness + Organization with sameAs/social profiles.
- Ensure direct answers appear in first 1-2 sentences of key pages.
