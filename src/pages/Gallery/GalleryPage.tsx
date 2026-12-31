import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Film,
  Image as ImageIcon,
  Images,
  Loader2,
  RefreshCw,
  Star,
  X,
} from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { GalleryMediaPlayer } from '../../components/gallery/GalleryMediaPlayer';
import { galleryApi } from '../../services/galleryApi';
import { formatGalleryApiError } from '../../utils/galleryHelpers';
import type {
  GalleryCategoryRecord,
  GalleryItemRecord,
  GalleryMediaType,
} from '../../types/gallery';

const PAGE_LIMIT = 12;

export function GalleryPage() {
  const [categories, setCategories] = useState<GalleryCategoryRecord[]>([]);
  const [items, setItems] = useState<GalleryItemRecord[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [mediaFilter, setMediaFilter] = useState<'ALL' | GalleryMediaType>('ALL');
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(0);

  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await galleryApi.listPublicCategories();
      if (Array.isArray(res.data)) {
        setCategories(res.data);
      }
    } catch {
      // Surface primary error via items fetch so we don't duplicate banners
    }
  }, []);

  const fetchItems = useCallback(
    async (targetPage: number, append: boolean) => {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
        setError('');
      }

      try {
        const res = await galleryApi.listPublicItems({
          category: selectedCategory !== 'ALL' ? selectedCategory : undefined,
          mediaType: mediaFilter !== 'ALL' ? mediaFilter : undefined,
          page: targetPage,
          limit: PAGE_LIMIT,
        });
        const nextItems = Array.isArray(res.data) ? res.data : [];
        setItems((prev) => (append ? [...prev, ...nextItems] : nextItems));
        setPage(res.meta?.page ?? targetPage);
        setTotalPages(res.meta?.totalPages ?? 1);
        setTotalCount(res.meta?.total ?? nextItems.length);
      } catch (err) {
        if (!append) {
          setItems([]);
          setTotalPages(1);
          setTotalCount(0);
        }
        setError(
          formatGalleryApiError(
            err,
            'Unable to load gallery media right now. Please try again shortly.'
          )
        );
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [selectedCategory, mediaFilter]
  );

  useEffect(() => {
    void fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    setLightboxIndex(null);
    void fetchItems(1, false);
  }, [fetchItems]);

  const activeItem =
    lightboxIndex !== null && lightboxIndex >= 0 && lightboxIndex < items.length
      ? items[lightboxIndex]
      : null;

  useEffect(() => {
    if (lightboxIndex === null || items.length === 0) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((i) => (i === null ? null : (i + 1) % items.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((i) =>
          i === null ? null : i === 0 ? items.length - 1 : i - 1
        );
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [lightboxIndex, items.length]);

  const handleRetry = () => {
    void fetchCategories();
    void fetchItems(1, false);
  };

  const handleLoadMore = () => {
    if (loadingMore || page >= totalPages) return;
    void fetchItems(page + 1, true);
  };

  return (
    <>
      <Seo
        title="Sacred Gallery – Ujjain Temples, Rituals & Videos"
        description="Explore visual glimpses and ritual videos of Ujjain temple architecture, Shipra River twilight lamps, Vedic havan rituals, Rudrabhishek, and authentic puja samagri."
        canonicalPath="/gallery"
      />

      <section className="bg-[#FBF2E4] border-b border-[#E8D9C3] temple-lattice">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Gallery' }]} />
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#35251D] mt-4">
            Sacred Gallery
          </h1>
          <p className="text-[15.5px] text-[#665045] max-w-2xl mt-3 leading-relaxed">
            Visual moments capturing the golden serenity of Ujjain’s temples, Shipra River lamps,
            traditional puja samagri, and sacred ritual videos.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Filters */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('ALL')}
              className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                selectedCategory === 'ALL'
                  ? 'bg-[#701F27] text-white'
                  : 'bg-white border border-[#E8D9C3] text-[#35251D] hover:border-[#E87516]'
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  selectedCategory === cat.slug
                    ? 'bg-[#701F27] text-white'
                    : 'bg-white border border-[#E8D9C3] text-[#35251D] hover:border-[#E87516]'
                }`}
              >
                {cat.name}
                {typeof cat.itemCount === 'number' && (
                  <span
                    className={`ml-1.5 text-[10px] ${
                      selectedCategory === cat.slug ? 'text-white/80' : 'text-[#665045]'
                    }`}
                  >
                    ({cat.itemCount})
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Media Type Filter */}
          <div
            role="group"
            aria-label="Filter by media type"
            className="inline-flex items-center bg-white border border-[#E8D9C3] rounded-lg p-1 self-start md:self-auto shrink-0"
          >
            {(
              [
                { value: 'ALL', label: 'All Media', icon: Images },
                { value: 'IMAGE', label: 'Images', icon: ImageIcon },
                { value: 'VIDEO', label: 'Videos', icon: Film },
              ] as const
            ).map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                type="button"
                onClick={() => setMediaFilter(value)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  mediaFilter === value
                    ? 'bg-[#E87516] text-white shadow-sm'
                    : 'text-[#665045] hover:text-[#35251D]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" aria-busy="true">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white border border-[#E8D9C3] rounded-xl overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-[#F3E8D7]" />
                <div className="p-5 space-y-2.5">
                  <div className="h-3 w-24 bg-[#EFE4D3] rounded" />
                  <div className="h-5 w-3/4 bg-[#E8D9C3] rounded" />
                  <div className="h-3.5 w-full bg-[#F3E8D7] rounded" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error / Backend Offline State */}
        {!loading && error && items.length === 0 && (
          <div className="bg-white border border-[#E8D9C3] rounded-2xl p-8 sm:p-10 text-center max-w-xl mx-auto">
            <div className="w-12 h-12 rounded-full bg-[#701F27]/10 text-[#701F27] flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 className="font-display text-xl font-semibold text-[#35251D]">
              Unable to Load Gallery
            </h2>
            <p className="text-sm text-[#665045] mt-2 leading-relaxed">{error}</p>
            <button
              type="button"
              onClick={handleRetry}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#701F27] text-white text-sm font-medium hover:bg-[#5B1820] transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              Retry
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && items.length === 0 && (
          <div className="bg-white border border-[#E8D9C3] rounded-2xl p-10 text-center max-w-xl mx-auto">
            <div className="w-12 h-12 rounded-full bg-[#FBF2E4] text-[#E87516] flex items-center justify-center mx-auto mb-4">
              <Images className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 className="font-display text-xl font-semibold text-[#35251D]">
              No Gallery Media Found
            </h2>
            <p className="text-sm text-[#665045] mt-2">
              {selectedCategory !== 'ALL' || mediaFilter !== 'ALL'
                ? 'Try switching to a different category or media type filter.'
                : 'Gallery photos and ritual videos will appear here once published from the admin panel.'}
            </p>
            {(selectedCategory !== 'ALL' || mediaFilter !== 'ALL') && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('ALL');
                  setMediaFilter('ALL');
                }}
                className="mt-5 px-4 py-2 rounded-lg border border-[#E8D9C3] text-sm font-medium text-[#35251D] hover:border-[#E87516] transition-colors cursor-pointer"
              >
                Show All Media
              </button>
            )}
          </div>
        )}

        {/* Dynamic Gallery Grid */}
        {!loading && items.length > 0 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {items.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="group text-left bg-white border border-[#E8D9C3] rounded-xl overflow-hidden hover:shadow-md transition-all cursor-pointer flex flex-col"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#FBF2E4]">
                    <GalleryMediaPlayer
                      mediaType={item.mediaType}
                      url={item.url}
                      embedUrl={item.embedUrl}
                      videoProvider={item.videoProvider}
                      thumbnailUrl={item.thumbnailUrl}
                      title={item.title}
                      altText={item.altText}
                      interactive={false}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    {item.isFeatured && (
                      <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#701F27]/90 text-[#FBF2E4] text-[11px] font-medium shadow-sm">
                        <Star className="w-3 h-3 fill-[#D4A64A] text-[#D4A64A]" aria-hidden="true" />
                        Featured
                      </span>
                    )}
                    <span className="absolute bottom-3 right-3 px-2 py-0.5 rounded bg-black/60 text-white text-[10px] font-medium uppercase tracking-wide">
                      {item.mediaType === 'VIDEO' ? item.videoProvider || 'Video' : 'Photo'}
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <p className="text-xs text-[#665045] mb-1">
                      {item.category?.name || 'Gallery'} ·{' '}
                      {item.mediaType === 'VIDEO' ? 'Video' : 'Image'}
                    </p>
                    <h2 className="font-display text-lg font-semibold text-[#35251D] group-hover:text-[#701F27] transition-colors line-clamp-2">
                      {item.title}
                    </h2>
                    {item.description && (
                      <p className="text-xs text-[#665045] mt-1.5 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                    )}
                  </div>
                </button>
              ))}
            </div>

            {/* Pagination / Load More */}
            {error && (
              <div className="mt-6 text-center text-xs text-[#701F27]">
                {error}
              </div>
            )}
            {page < totalPages && (
              <div className="mt-10 text-center">
                <button
                  type="button"
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-white border border-[#E8D9C3] text-sm font-medium text-[#35251D] hover:border-[#E87516] hover:text-[#701F27] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {loadingMore && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                  {loadingMore
                    ? 'Loading more...'
                    : `Load More (${items.length} of ${totalCount})`}
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {activeItem && lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.title}
            className="fixed inset-0 z-[90] bg-black/85 flex items-center justify-center p-4"
            onClick={() => setLightboxIndex(null)}
          >
            <div
              className="relative max-w-4xl w-full bg-[#35251D] text-white rounded-2xl overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close gallery lightbox"
                className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-black/55 hover:bg-black/80 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="aspect-[16/10] bg-black relative">
                <GalleryMediaPlayer
                  key={activeItem.id}
                  mediaType={activeItem.mediaType}
                  url={activeItem.url}
                  embedUrl={activeItem.embedUrl}
                  videoProvider={activeItem.videoProvider}
                  thumbnailUrl={activeItem.thumbnailUrl}
                  title={activeItem.title}
                  altText={activeItem.altText}
                  interactive={true}
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs text-[#F3E4BE]">
                    {activeItem.category?.name || 'Gallery'} ·{' '}
                    {activeItem.mediaType === 'VIDEO'
                      ? activeItem.videoProvider || 'Video'
                      : 'Photo'}
                    {items.length > 1 && ` · ${lightboxIndex + 1} / ${items.length}`}
                  </p>
                  <h2 className="font-display text-xl font-semibold text-white mt-0.5">
                    {activeItem.title}
                  </h2>
                  {activeItem.description && (
                    <p className="text-sm text-[#FFF9F0]/80 mt-1">{activeItem.description}</p>
                  )}
                </div>

                {items.length > 1 && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      aria-label="Previous item"
                      onClick={() =>
                        setLightboxIndex(
                          lightboxIndex === 0 ? items.length - 1 : lightboxIndex - 1
                        )
                      }
                      className="w-10 h-10 rounded-full border border-white/25 hover:bg-white/15 flex items-center justify-center cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next item"
                      onClick={() => setLightboxIndex((lightboxIndex + 1) % items.length)}
                      className="w-10 h-10 rounded-full border border-white/25 hover:bg-white/15 flex items-center justify-center cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
