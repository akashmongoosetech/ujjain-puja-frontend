# LLM Discoverability

## Existing AI Crawler / Discovery Files

### Dynamic (backend-generated, from MongoDB)

| File | Endpoint | Source | Status |
|------|----------|--------|--------|
| `/robots.txt` | GET /robots.txt | seoController.getRobotsTxt + SeoSetting.robotsTxtExtra | Dynamic |
| `/sitemap.xml` | GET /sitemap.xml | seoController.getSitemapXml | Dynamic |
| `/llms.txt` | GET /llms.txt | seoController.getLlmsTxt | Dynamic |
| `/llms-full.txt` | GET /llms-full.txt | seoController.getLlmsFullTxt | Dynamic |
| `/rss.xml` | GET /rss.xml | seoController.getBlogRssXml | Dynamic |

All mounted in `src/app.js` before `/api/v1` routes. Generated from `SeoSetting`, `Blog`, and related models. Admin-configurable via `/api/v1/admin/seo`.

### Static files
- None found in `public/` for robots.txt/sitemap.xml/llms.txt (all dynamic via backend).
- `docs/` folder exists in frontend and backend but contents not fully audited for AI docs.

## Standards Status

| File | Standard Status |
|------|-----------------|
| robots.txt | Established standard (Robots Exclusion Protocol) |
| sitemap.xml | Established standard (Sitemaps protocol) |
| llms.txt | Emerging convention (proposed, not IETF/W3C standard) |
| llms-full.txt | Emerging convention (companion to llms.txt) |
| AI crawler policies in robots.txt | Experimental / emerging (no universal standard for AI agents) |

## Gaps

1. **Medium** — Confirm llms.txt / llms-full.txt content includes: organization identity, services, pricing summary, contact, location, key pages, FAQ, API/base URL. Currently generated but content completeness unverified.
2. **Medium** — No `disallow` rules for AI-specific crawlers (e.g., GPTBot, CCBot, anthropic-ai) in robots.txt — neither blocking nor explicitly allowing. Recommend explicit policy only if there's a reason to restrict.
3. **Low** — No static fallback robots.txt/sitemap.xml if backend is down (SPA + dynamic only).
4. **Low** — No `/llms-context` or similar machine-readable service doc beyond llms.txt/llms-full.txt.

## Recommendations

- Keep llms.txt (concise: what the site is, key services, contact, location, top pages) and llms-full.txt (full detail: pricing, FAQ, policies, blog topics).
- Add robots.txt AI crawler directives only with clear intent (do not block legitimate crawlers without reason).
- Ensure sitemap.xml includes all public URLs (pujas, blogs, categories, kundli, taxi, gallery).
- Verify prerendered static shells (dist/*.html) are crawlable in case JS fails.
