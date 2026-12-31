import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, BookOpen, Loader2, RefreshCw, Search, Star } from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { SafeImage } from '../../components/common/SafeImage';
import { blogApi } from '../../services/blogApi';
import { formatBlogApiError, formatBlogDate } from '../../utils/blogHelpers';
import type { BlogPaginationMeta, ManagedBlog } from '../../types/blog';

export function BlogListPage() {
  const [blogs, setBlogs] = useState<ManagedBlog[]>([]);
  const [featuredBlog, setFeaturedBlog] = useState<ManagedBlog | null>(null);
  const [meta, setMeta] = useState<BlogPaginationMeta>({
    page: 1,
    limit: 9,
    total: 0,
    totalPages: 1,
    availableTags: [],
  });

  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('ALL');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [apiDisabled, setApiDisabled] = useState(false);

  const fetchBlogs = useCallback(async () => {
    if (!blogApi.isEnabled()) {
      setApiDisabled(true);
      setBlogs([]);
      setFeaturedBlog(null);
      setLoading(false);
      return;
    }

    setApiDisabled(false);
    setLoading(true);
    setError(null);
    try {
      const [listRes, featuredRes] = await Promise.all([
        blogApi.listPublished({
          search: searchQuery || undefined,
          tag: selectedTag !== 'ALL' ? selectedTag : undefined,
          page,
          limit: 9,
        }),
        page === 1 && !searchQuery && selectedTag === 'ALL'
          ? blogApi.listFeatured(1).catch(() => ({ success: true, data: [] as ManagedBlog[] }))
          : Promise.resolve({ success: true, data: [] as ManagedBlog[] }),
      ]);

      const fetchedList = listRes.data ?? [];
      setBlogs(fetchedList);
      if (listRes.meta) setMeta(listRes.meta);
      setFeaturedBlog(featuredRes.data?.[0] ?? null);
    } catch (err) {
      setError(formatBlogApiError(err, 'Unable to load articles right now.'));
      setBlogs([]);
      setFeaturedBlog(null);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedTag, page]);

  useEffect(() => {
    void fetchBlogs();
  }, [fetchBlogs]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSearchQuery(searchInput.trim());
  };

  // Avoid showing the same featured post twice on page 1 without filters
  const heroPost = page === 1 && !searchQuery && selectedTag === 'ALL' ? featuredBlog : null;
  const gridPosts = heroPost ? blogs.filter((b) => b.id !== heroPost.id) : blogs;
  const availableTags = meta.availableTags ?? [];

  return (
    <>
      <Seo
        title="Vedic Knowledge Blog – Ujjain Rituals & Heritage"
        description="Read thoughtfully written articles on Mangal Dosh Puja, Kaal Sarp Dosh, Bhat Puja, Shri Mahakaleshwar heritage, and Navgraha Shanti traditions."
        canonicalPath="/blog"
      />

      <section className="bg-[#FBF2E4] border-b border-[#E8D9C3] temple-lattice">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Blog' }]} />
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#35251D] mt-4">
            Knowledge & Articles
          </h1>
          <p className="text-[15.5px] text-[#665045] max-w-2xl mt-3 leading-relaxed">
            Essays exploring Ujjain’s temple history, traditional Vedic symbolism, and practical
            guidance for a peaceful pilgrimage.
          </p>

          {/* Search & Tag Filters */}
          {!apiDisabled && (
            <div className="mt-8 space-y-4">
              <form onSubmit={handleSearch} className="max-w-lg flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#8B7567] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search articles by title, topic, or tag..."
                    aria-label="Search blog articles"
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#E8D9C3] bg-white text-sm text-[#35251D] focus:outline-none focus:border-[#E87516]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-lg bg-[#701F27] hover:bg-[#5A181F] text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
                >
                  Search
                </button>
              </form>

              {availableTags.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPage(1);
                      setSelectedTag('ALL');
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                      selectedTag === 'ALL'
                        ? 'bg-[#701F27] text-white border-[#701F27]'
                        : 'bg-white text-[#665045] border-[#E8D9C3] hover:border-[#701F27]'
                    }`}
                  >
                    All Topics
                  </button>
                  {availableTags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => {
                        setPage(1);
                        setSelectedTag(tag);
                      }}
                      className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                        selectedTag.toLowerCase() === tag.toLowerCase()
                          ? 'bg-[#E87516] text-white border-[#E87516]'
                          : 'bg-white text-[#665045] border-[#E8D9C3] hover:border-[#E87516]'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
        {apiDisabled ? (
          <div className="bg-white border border-[#E8D9C3] rounded-2xl p-10 text-center space-y-3">
            <BookOpen className="w-10 h-10 text-[#D4A64A] mx-auto" />
            <h2 className="font-display text-2xl font-semibold text-[#35251D]">
              Articles Loading Soon
            </h2>
            <p className="text-sm text-[#665045] max-w-lg mx-auto">
              Live blog articles are served dynamically from MongoDB through the backend API.
              Connect the backend server to browse published essays and guides.
            </p>
          </div>
        ) : loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3 text-[#665045]">
            <Loader2 className="w-7 h-7 animate-spin text-[#E87516]" />
            <p className="text-sm">Loading published articles...</p>
          </div>
        ) : error ? (
          <div className="bg-white border border-rose-200 rounded-2xl p-10 text-center space-y-3">
            <AlertCircle className="w-9 h-9 text-rose-700 mx-auto" />
            <h2 className="font-display text-xl font-semibold text-[#35251D]">
              Unable to Load Articles
            </h2>
            <p className="text-sm text-[#665045]">{error}</p>
            <button
              type="button"
              onClick={() => void fetchBlogs()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#701F27] text-white text-xs font-semibold cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Try Again
            </button>
          </div>
        ) : !heroPost && gridPosts.length === 0 ? (
          <div className="bg-white border border-[#E8D9C3] rounded-2xl p-12 text-center space-y-3">
            <BookOpen className="w-10 h-10 text-[#D4A64A] mx-auto" />
            <h2 className="font-display text-2xl font-semibold text-[#35251D]">
              No published articles yet
            </h2>
            <p className="text-sm text-[#665045]">
              {searchQuery || selectedTag !== 'ALL'
                ? 'No articles matched your search or selected topic. Try clearing your filters.'
                : 'Check back soon for new essays on Vedic rituals and Ujjain temple traditions.'}
            </p>
            {(searchQuery || selectedTag !== 'ALL') && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  setSearchQuery('');
                  setSelectedTag('ALL');
                  setPage(1);
                }}
                className="inline-flex items-center px-4 py-2 rounded-lg border border-[#701F27] text-[#701F27] text-xs font-semibold hover:bg-[#FBF2E4] cursor-pointer"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Featured Article */}
            {heroPost && (
              <article className="grid grid-cols-1 lg:grid-cols-12 bg-white border border-[#E8D9C3] rounded-2xl overflow-hidden">
                <Link
                  to={`/blog/${encodeURIComponent(heroPost.slug)}`}
                  className="lg:col-span-7 aspect-[16/10] lg:aspect-auto block overflow-hidden"
                >
                  <SafeImage
                    src={heroPost.featuredImage}
                    alt={heroPost.featuredImageAltText || heroPost.title}
                    loading="eager"
                    className="w-full h-full object-cover"
                  />
                </Link>
                <div className="lg:col-span-5 p-7 sm:p-9 flex flex-col justify-center">
                  <div className="flex flex-wrap items-center gap-2 mb-2.5">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 border border-amber-300 text-amber-800 text-[11px] font-semibold">
                      <Star className="w-3 h-3 fill-amber-500" /> Featured
                    </span>
                    <span className="text-xs text-[#665045]">
                      {heroPost.category} · {formatBlogDate(heroPost.publishedAt)}
                      {heroPost.readTime ? ` · ${heroPost.readTime}` : ''}
                    </span>
                  </div>
                  <Link to={`/blog/${encodeURIComponent(heroPost.slug)}`}>
                    <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#35251D] hover:text-[#701F27] transition-colors leading-snug">
                      {heroPost.title}
                    </h2>
                  </Link>
                  {heroPost.excerpt && (
                    <p className="text-sm text-[#665045] leading-relaxed mt-3">{heroPost.excerpt}</p>
                  )}
                  {heroPost.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-4">
                      {heroPost.tags.slice(0, 4).map((t) => (
                        <span
                          key={t}
                          className="px-2 py-0.5 rounded bg-[#FBF2E4] border border-[#E8D9C3] text-[11px] text-[#701F27]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                  <Link
                    to={`/blog/${encodeURIComponent(heroPost.slug)}`}
                    className="inline-flex items-center gap-2 mt-6 text-sm font-semibold text-[#701F27] hover:text-[#E87516]"
                  >
                    Read featured article
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </article>
            )}

            {/* Articles Grid */}
            {gridPosts.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {gridPosts.map((post) => (
                  <article
                    key={post.id}
                    className="group bg-white border border-[#E8D9C3] rounded-xl overflow-hidden flex flex-col hover:shadow-md transition-shadow"
                  >
                    <Link
                      to={`/blog/${encodeURIComponent(post.slug)}`}
                      className="block aspect-[16/10] overflow-hidden"
                    >
                      <SafeImage
                        src={post.featuredImage}
                        alt={post.featuredImageAltText || post.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </Link>
                    <div className="p-6 flex-1 flex flex-col">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        {post.isFeatured && (
                          <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-amber-800">
                            <Star className="w-3 h-3 fill-amber-500" /> Featured ·
                          </span>
                        )}
                        <p className="text-xs text-[#665045]">
                          {post.category}
                          {post.readTime ? ` · ${post.readTime}` : ''}
                        </p>
                      </div>
                      <Link to={`/blog/${encodeURIComponent(post.slug)}`}>
                        <h2 className="font-display text-xl font-semibold text-[#35251D] group-hover:text-[#701F27] transition-colors leading-snug">
                          {post.title}
                        </h2>
                      </Link>
                      {post.excerpt && (
                        <p className="text-sm text-[#665045] leading-relaxed mt-2.5 flex-1">
                          {post.excerpt}
                        </p>
                      )}
                      {post.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {post.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 rounded bg-[#FAF7F2] border border-[#E8D9C3] text-[11px] text-[#665045]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                      <div className="mt-4 pt-3 border-t border-[#F5EFE6] flex items-center justify-between gap-2">
                        <p className="text-xs text-[#665045]/85">
                          {formatBlogDate(post.publishedAt)}
                        </p>
                        <Link
                          to={`/blog/${encodeURIComponent(post.slug)}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#701F27] hover:text-[#E87516]"
                        >
                          Read More
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* Pagination */}
            {meta.totalPages > 1 && (
              <div className="pt-6 border-t border-[#E8D9C3] flex flex-wrap items-center justify-between gap-4 text-sm text-[#665045]">
                <p className="tabular-nums">
                  Page {meta.page} of {meta.totalPages} · {meta.total} published article
                  {meta.total === 1 ? '' : 's'}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => {
                      setPage((p) => Math.max(1, p - 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-4 py-2 rounded-lg border border-[#E8D9C3] bg-white hover:bg-[#FBF2E4] disabled:opacity-40 text-xs font-semibold cursor-pointer"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={page >= meta.totalPages}
                    onClick={() => {
                      setPage((p) => Math.min(meta.totalPages, p + 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-4 py-2 rounded-lg border border-[#E8D9C3] bg-white hover:bg-[#FBF2E4] disabled:opacity-40 text-xs font-semibold cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </>
  );
}
