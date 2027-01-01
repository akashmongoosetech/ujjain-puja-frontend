# Performance Audit

## Frontend

### Bundle & Code Splitting
- React.lazy + Suspense for all public pages except HomePage (route-level code splitting) ✓
- HomePage eager-loaded for LCP/FCP ✓
- Vite build with `optimizeDeps.include: ['react','react-dom','react-dom/client','lucide-react']` ✓
- `resolve.dedupe: ['react','react-dom']` ✓
- Bundle size not analyzed (no `rollup-plugin-visualizer` / `vite-bundle-analyzer`).

### Assets
- Tailwind v4 (utility CSS, purged in prod) ✓
- Google Fonts preconnect ✓
- `vite.config.ts` copies `src/assets` to `dist/src/assets` ✓
- Image optimization: SafeImage component; no automatic WebP/AVIF, responsive images (`srcset`), or lazy-loading confirmed.
- `public/assets/` contains kundli/taxi JPGs.

### Rendering
- Client-side rendering (SPA). Prerender script (`scripts/prerender.mjs`) generates static route shells — improves FCP/LCP and crawler visibility.
- `scroll-behavior: smooth`, `overflow-x: clip`, `text-wrap: balance` on headings.
- `prefers-reduced-motion` support ✓

### State / Data
- No React Query / TanStack Query; direct fetch via `apiClient.ts` — potential duplicate API calls, no caching/dedup.
- Static `src/data/` fallback data avoids backend calls when disabled.

## Backend

### Database Queries
- Mongoose with indexes on frequently queried fields (status, createdAt, userId, pujaId, bookingId, slug, email, etc.).
- `autoIndex: false` in production — indexes must be pre-created (migration needed).
- Capacity check: `Booking.countDocuments` per booking create (could be optimized with aggregation).
- N+1 risk: `getMyBookings` populates assignedPanditId — fine (single populate).
- `.populate()` used for assignedPanditId, categoryId (in Puja toJSON).

### API Response
- Rate limiting (general 300/15min; stricter sub-limiters).
- Express `morgan` dev logging only.
- No response compression (`compression` middleware not in package.json) — potential gap.
- No caching layer (Redis) confirmed.

### Memory / Concurrency
- Node.js single-threaded; standard Express concurrency.
- SEO job worker (`seoJobQueueService`) runs on boot with poll interval (default 15s) — background load.
- File uploads via multer disk storage (2MB limit).

### Scalability
- Horizontal scaling possible (stateless Express + MongoDB).
- JWT stateless (no server-side session store).
- Uploads local disk — not cloud storage; won't scale across multiple instances without shared storage.
- MongoDB Atlas recommended for production (Vector search requires Atlas).

## Bottlenecks / Gaps

| Area | Gap |
|------|-----|
| Bundle analysis | No bundle analyzer configured |
| Image optimization | No WebP/AVIF, srcset, lazy-loading confirmed |
| Response compression | `compression` middleware not installed |
| Caching | No Redis/HTTP cache confirmed |
| API data fetching | No React Query; potential duplicate fetches |
| File storage | Local disk only (not multi-instance safe) |
| Production indexes | `autoIndex: false` requires migration |

## Recommendations

- Add bundle analyzer to Vite config.
- Add image optimization (responsive images, modern formats).
- Add `compression` middleware (gzip/brotli).
- Add HTTP caching headers (Cache-Control) for static assets.
- Consider React Query/TanStack Query for dedup + caching.
- Move uploads to cloud storage (S3) for multi-instance.
- Create production index migration script.
