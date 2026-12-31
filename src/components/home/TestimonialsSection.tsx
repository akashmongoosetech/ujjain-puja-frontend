import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Quote, RefreshCw, Star } from 'lucide-react';
import { SectionHeading } from '../common/SectionHeading';
import { SafeImage } from '../common/SafeImage';
import type { HomepageConfig, PublicTestimonialRecord } from '../../types/homepage';
import { clampRating, formatHomepageDate, getInitials } from '../../utils/homepageRules';

interface TestimonialsSectionProps {
  config: HomepageConfig['testimonials'];
  testimonials: PublicTestimonialRecord[];
  loading: boolean;
  error: string | null;
  backendEnabled: boolean;
  onRetry: () => void;
}

function AvatarBadge({ item }: { item: PublicTestimonialRecord }) {
  if (item.profileImageUrl) {
    return (
      <div className="w-11 h-11 rounded-full overflow-hidden border border-[#E8D9C3] shrink-0 bg-[#FBF2E4]">
        <SafeImage
          src={item.profileImageUrl}
          alt={item.name}
          className="w-full h-full object-cover"
          fallbackLabel={getInitials(item.name)}
        />
      </div>
    );
  }
  return (
    <div
      aria-hidden="true"
      className="w-11 h-11 rounded-full bg-[#701F27] text-[#F3E4BE] font-display text-sm font-semibold flex items-center justify-center shrink-0"
    >
      {getInitials(item.name)}
    </div>
  );
}

function StarsRow({ rating }: { rating: number }) {
  const safe = clampRating(rating);
  return (
    <div className="flex items-center gap-0.5" aria-label={`Rated ${safe} out of 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`w-4 h-4 ${
            i < safe ? 'fill-[#E87516] text-[#E87516]' : 'text-[#E8D9C3]'
          }`}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

function TestimonialCard({ item }: { item: PublicTestimonialRecord }) {
  const location = [item.city, item.state].filter(Boolean).join(', ');
  const dateLabel = formatHomepageDate(item.publishedAt);
  const metaParts = [location, item.serviceUsed, dateLabel].filter(Boolean);

  return (
    <article className="bg-white border border-[#E8D9C3] rounded-xl p-6 flex flex-col">
      <div className="flex items-center justify-between gap-2 mb-4">
        <StarsRow rating={item.rating} />
        <Quote className="w-5 h-5 text-[#D4A64A] shrink-0" aria-hidden="true" />
      </div>
      <blockquote className="text-sm text-[#35251D] leading-relaxed flex-1">
        “{item.content}”
      </blockquote>
      <div className="mt-5 pt-4 border-t border-[#E8D9C3]/80 flex items-center gap-3">
        <AvatarBadge item={item} />
        <div className="min-w-0">
          <p className="font-semibold text-[#701F27] text-sm truncate">{item.name}</p>
          {metaParts.length > 0 && (
            <p className="text-xs text-[#665045] truncate">{metaParts.join(' · ')}</p>
          )}
        </div>
      </div>
    </article>
  );
}

export function TestimonialsSection({
  config,
  testimonials,
  loading,
  error,
  backendEnabled,
  onRetry,
}: TestimonialsSectionProps) {
  const [index, setIndex] = useState(0);

  if (!config.enabled) return null;

  const safeIndex = testimonials.length > 0 ? index % testimonials.length : 0;
  const active = testimonials[safeIndex];

  const handlePrev = () => {
    setIndex((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1));
  };
  const handleNext = () => {
    setIndex((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1));
  };

  return (
    <section className="py-16 lg:py-20 bg-[#FFF9F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
          <SectionHeading
            kicker="Customer Feedback"
            title={config.heading}
            subtitle={config.description}
            align="left"
          />
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <Link
              to="/testimonials#share-feedback"
              className="text-sm font-semibold text-[#E87516] hover:text-[#C8600D] transition-colors whitespace-nowrap"
            >
              Share Feedback
            </Link>
            <Link
              to="/testimonials"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#701F27] hover:text-[#E87516] transition-colors whitespace-nowrap"
            >
              View All Testimonials
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="bg-white border border-[#E8D9C3] rounded-2xl p-10 animate-pulse" aria-busy="true">
            <div className="h-4 w-28 bg-[#E8D9C3] rounded mb-6" />
            <div className="h-6 w-full bg-[#FBF2E4] rounded mb-3" />
            <div className="h-6 w-3/4 bg-[#FBF2E4] rounded" />
          </div>
        ) : testimonials.length === 0 ? (
          error ? (
            <div className="bg-[#FBF2E4] border border-[#E8D9C3] rounded-xl p-8 text-center max-w-2xl mx-auto">
              <p className="font-display text-xl font-semibold text-[#35251D]">
                Unable to load customer feedback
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
            <div className="bg-[#FBF2E4] border border-[#E8D9C3] rounded-xl p-8 text-center max-w-2xl mx-auto">
              <p className="font-display text-xl font-semibold text-[#35251D]">
                {backendEnabled
                  ? 'No approved testimonials yet'
                  : 'Customer reflections will appear here once connected'}
              </p>
              <p className="text-sm text-[#665045] mt-2">
                {backendEnabled
                  ? 'Only testimonials approved by an administrator appear publicly. Pending and rejected submissions stay hidden.'
                  : 'Approved customer feedback appears publicly here after editorial review.'}
              </p>
              <Link
                to="/testimonials#share-feedback"
                className="inline-flex items-center gap-2 mt-5 px-5 py-2.5 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-sm font-semibold transition-colors"
              >
                Share Your Experience
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          )
        ) : config.displayStyle === 'GRID' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {testimonials.map((item) => (
              <TestimonialCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div
            className="max-w-4xl mx-auto bg-white border border-[#E8D9C3] rounded-2xl p-7 sm:p-10"
            role="region"
            aria-roledescription="carousel"
            aria-label="Approved customer testimonials"
          >
            {active && (
              <>
                <div className="flex items-center justify-between gap-4 mb-6">
                  <div className="flex items-center gap-3">
                    <Quote className="w-6 h-6 text-[#D4A64A] shrink-0" aria-hidden="true" />
                    <StarsRow rating={active.rating} />
                  </div>
                  <span className="text-xs text-[#665045] tabular-nums">
                    {safeIndex + 1} / {testimonials.length}
                  </span>
                </div>

                <blockquote className="font-display text-xl sm:text-2xl leading-relaxed text-[#35251D] min-h-[120px]">
                  “{active.content}”
                </blockquote>

                <div className="mt-8 pt-5 border-t border-[#E8D9C3] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <AvatarBadge item={active} />
                    <div className="min-w-0">
                      <p className="font-semibold text-[#701F27] text-base truncate">
                        {active.name}
                      </p>
                      <p className="text-xs text-[#665045] truncate">
                        {[
                          [active.city, active.state].filter(Boolean).join(', '),
                          active.serviceUsed,
                          formatHomepageDate(active.publishedAt),
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    </div>
                  </div>

                  {testimonials.length > 1 && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={handlePrev}
                        aria-label="Previous testimonial"
                        className="w-10 h-10 rounded-full border border-[#E8D9C3] bg-[#FFF9F0] hover:bg-[#701F27] hover:text-white hover:border-[#701F27] text-[#35251D] flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={handleNext}
                        aria-label="Next testimonial"
                        className="w-10 h-10 rounded-full border border-[#E8D9C3] bg-[#FFF9F0] hover:bg-[#701F27] hover:text-white hover:border-[#701F27] text-[#35251D] flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
