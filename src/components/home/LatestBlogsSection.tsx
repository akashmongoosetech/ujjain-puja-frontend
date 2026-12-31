import { Link } from 'react-router-dom';
import { ArrowRight, RefreshCw } from 'lucide-react';
import { SectionHeading } from '../common/SectionHeading';
import { SafeImage } from '../common/SafeImage';
import type { HomepageConfig, PublicBlogSummary } from '../../types/homepage';
import { formatHomepageDate } from '../../utils/homepageRules';

interface LatestBlogsSectionProps {
  config: HomepageConfig['blogs'];
  blogs: PublicBlogSummary[];
  loading: boolean;
  error: string | null;
  backendEnabled: boolean;
  onRetry: () => void;
}

export function LatestBlogsSection({
  config,
  blogs,
  loading,
  error,
  backendEnabled,
  onRetry,
}: LatestBlogsSectionProps) {
  if (!config.enabled) return null;

  return (
    <section className="py-16 lg:py-20 bg-[#FBF2E4] border-y border-[#E8D9C3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
          <SectionHeading
            kicker="Spiritual Knowledge"
            title={config.heading}
            subtitle={config.description}
            align="left"
          />
          <Link
            to="/blog"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#701F27] hover:text-[#E87516] transition-colors whitespace-nowrap shrink-0"
          >
            View All Blogs
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6" aria-busy="true">
            {Array.from({ length: Math.min(config.count, 3) }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white border border-[#E8D9C3] rounded-xl overflow-hidden animate-pulse"
              >
                <div className="aspect-[16/10] bg-[#F3E4BE]/55" />
                <div className="p-6 space-y-3">
                  <div className="h-3 w-32 bg-[#E8D9C3] rounded" />
                  <div className="h-5 w-4/5 bg-[#E8D9C3] rounded" />
                  <div className="h-3 w-full bg-[#FBF2E4] rounded" />
                  <div className="h-3 w-2/3 bg-[#FBF2E4] rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : blogs.length > 0 ? (
          <div
            className={`grid grid-cols-1 gap-6 items-stretch ${
              blogs.length === 1
                ? 'md:grid-cols-1 max-w-xl'
                : blogs.length === 2
                  ? 'md:grid-cols-2'
                  : blogs.length === 4
                    ? 'md:grid-cols-2 lg:grid-cols-4'
                    : 'md:grid-cols-3'
            }`}
          >
            {blogs.map((post) => {
              const dateLabel = formatHomepageDate(post.publishedAt);
              return (
                <article
                  key={post.id || post.slug}
                  className="group bg-white border border-[#E8D9C3] rounded-xl overflow-hidden flex flex-col transition-shadow duration-200 hover:shadow-md"
                >
                  <Link
                    to={`/blog/${encodeURIComponent(post.slug)}`}
                    className="block aspect-[16/10] overflow-hidden bg-[#FBF2E4]"
                  >
                    <SafeImage
                      src={post.featuredImage}
                      alt={post.featuredImageAltText || post.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      fallbackLabel={post.title}
                    />
                  </Link>

                  <div className="p-6 flex-1 flex flex-col">
                    <p className="text-xs text-[#665045] mb-2 flex items-center gap-1.5 flex-wrap">
                      <span>{post.category || 'Vedic Knowledge'}</span>
                      {dateLabel && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{dateLabel}</span>
                        </>
                      )}
                    </p>

                    <h3 className="font-display text-xl font-semibold text-[#35251D] leading-snug">
                      <Link
                        to={`/blog/${encodeURIComponent(post.slug)}`}
                        className="group-hover:text-[#701F27] transition-colors"
                      >
                        {post.title}
                      </Link>
                    </h3>

                    {post.excerpt && (
                      <p className="text-sm text-[#665045] leading-relaxed mt-2.5 line-clamp-3 flex-1">
                        {post.excerpt}
                      </p>
                    )}

                    {post.tags.length > 0 && (
                      <p className="text-[11.5px] text-[#701F27]/80 mt-3 truncate">
                        {post.tags.slice(0, 3).join(' · ')}
                      </p>
                    )}

                    <Link
                      to={`/blog/${encodeURIComponent(post.slug)}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#701F27] hover:text-[#E87516] mt-5 pt-4 border-t border-[#E8D9C3]/70 transition-colors"
                    >
                      Read More
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        ) : error ? (
          <div className="bg-white border border-[#E8D9C3] rounded-xl p-8 text-center max-w-2xl mx-auto">
            <p className="font-display text-xl font-semibold text-[#35251D]">
              Unable to load articles right now
            </p>
            <p className="text-sm text-[#665045] mt-2">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-2 mt-5 px-5 py-2.5 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              Retry
            </button>
          </div>
        ) : (
          <div className="bg-white border border-[#E8D9C3] rounded-xl p-8 text-center max-w-2xl mx-auto">
            <p className="font-display text-xl font-semibold text-[#35251D]">
              {backendEnabled
                ? 'No published articles yet'
                : 'Articles will appear here once connected'}
            </p>
            <p className="text-sm text-[#665045] mt-2">
              {backendEnabled
                ? 'Only published blogs from the Admin Panel appear in this section. Draft and unpublished posts remain hidden.'
                : 'Only published guides from the blog management system are shown in this section.'}
            </p>
            <Link
              to="/blog"
              className="inline-flex items-center gap-1.5 mt-5 text-sm font-semibold text-[#701F27] hover:text-[#E87516] transition-colors"
            >
              Visit Blog Section
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
