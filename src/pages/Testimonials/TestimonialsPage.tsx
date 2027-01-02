import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, CheckCircle2, Loader2, RefreshCw, Star } from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { SafeImage } from '../../components/common/SafeImage';
import { homepageApi } from '../../services/homepageApi';
import {
  clampRating,
  formatHomepageDate,
  formatHomepageError,
  getInitials,
  validateTestimonialSubmission,
} from '../../utils/homepageRules';
import type { PublicTestimonialRecord, TestimonialSeo } from '../../types/homepage';

export function TestimonialsPage() {
  const backendEnabled = homepageApi.isEnabled();
  const [items, setItems] = useState<PublicTestimonialRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(backendEnabled);
  const [error, setError] = useState<string | null>(null);

  // Build aggregate SEO from all testimonials
  const aggregateSeo = useMemo(() => {
    const allKeywords: string[] = [];
    let hasNoIndex = false;
    let hasNoFollow = false;

    for (const t of items) {
      if (t.seo) {
        if (t.seo.focusKeyword) allKeywords.push(t.seo.focusKeyword);
        if (t.seo.secondaryKeywords?.length) allKeywords.push(...t.seo.secondaryKeywords);
        if (t.seo.noIndex) hasNoIndex = true;
        if (t.seo.noFollow) hasNoFollow = true;
      }
    }

    // Build Review schema for all testimonials
    const reviewSchema = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      itemListElement: items.map((t, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': t.seo?.schemaType || 'Review',
          author: {
            '@type': 'Person',
            name: t.name,
          },
          reviewBody: t.content,
          reviewRating: {
            '@type': 'Rating',
            ratingValue: t.rating,
            bestRating: 5,
            worstRating: 1,
          },
          datePublished: t.publishedAt,
          ...(t.profileImageUrl && { image: t.profileImageUrl }),
        },
      })),
    };

    return {
      keywords: allKeywords,
      noIndex: hasNoIndex,
      noFollow: hasNoFollow,
      schema: reviewSchema,
    };
  }, [items]);

  // Public feedback submission form (saved as PENDING for Admin moderation)
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [serviceUsed, setServiceUsed] = useState('Puja Services');
  const [email, setEmail] = useState('');
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  const loadTestimonials = useCallback(async () => {
    if (!backendEnabled) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await homepageApi.listApprovedTestimonials({ page: 1, limit: 24 });
      setItems(res.data ?? []);
    } catch (err) {
      setError(formatHomepageError(err));
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [backendEnabled]);

  useEffect(() => {
    void loadTestimonials();
  }, [loadTestimonials]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(null);

    const errs = validateTestimonialSubmission({
      name,
      city,
      state: stateName,
      serviceUsed,
      email,
      rating,
      content,
    });
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    if (!backendEnabled) {
      setSubmitError(
        'Feedback submission requires a connected backend server (VITE_API_BASE_URL is not configured).'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await homepageApi.submitTestimonial({
        name: name.trim(),
        city: city.trim(),
        state: stateName.trim(),
        serviceUsed: serviceUsed.trim(),
        email: email.trim(),
        rating,
        content: content.trim(),
      });
      setSubmitSuccess(
        res.message ||
          'Thank you for sharing your experience. It will be reviewed before appearing publicly.'
      );
      setName('');
      setCity('');
      setStateName('');
      setEmail('');
      setRating(5);
      setContent('');
      setFieldErrors({});
    } catch (err) {
      setSubmitError(formatHomepageError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Seo
        title="Customer Testimonials"
        description="Read approved feedback from devotees and visiting families who used Ujjain Puja services, Kundli Making, local darshan taxis, and intercity cabs."
        canonicalPath="/testimonials"
        keywords={aggregateSeo.keywords}
        schema={aggregateSeo.schema}
        noIndex={aggregateSeo.noIndex}
        noFollow={aggregateSeo.noFollow}
      />

      <section className="bg-[#FBF2E4] border-b border-[#E8D9C3] temple-lattice">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Testimonials' }]} />
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#35251D] mt-4">
            What Our Customers Say
          </h1>
          <p className="text-[15.5px] text-[#665045] max-w-2xl mt-3 leading-relaxed">
            Every testimonial shown on this page has been submitted by a customer and reviewed by
            our team prior to publication. Private contact details are never displayed publicly.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" aria-busy="true">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white border border-[#E8D9C3] rounded-xl p-6 animate-pulse space-y-3"
              >
                <div className="h-4 w-24 bg-[#E8D9C3] rounded" />
                <div className="h-4 w-full bg-[#FBF2E4] rounded" />
                <div className="h-4 w-5/6 bg-[#FBF2E4] rounded" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-[#FBF2E4] border border-[#E8D9C3] rounded-xl p-8 text-center max-w-2xl mx-auto">
            <p className="font-display text-xl font-semibold text-[#35251D]">
              Unable to load testimonials
            </p>
            <p className="text-sm text-[#665045] mt-2">{error}</p>
            <button
              type="button"
              onClick={() => void loadTestimonials()}
              className="inline-flex items-center gap-2 mt-5 px-5 py-2.5 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              Retry
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="bg-[#FBF2E4] border border-[#E8D9C3] rounded-xl p-10 text-center max-w-2xl mx-auto">
            <p className="font-display text-2xl font-semibold text-[#35251D]">
              {backendEnabled
                ? 'No approved testimonials yet'
                : 'Live backend connection required'}
            </p>
            <p className="text-sm text-[#665045] mt-2.5 leading-relaxed">
              {backendEnabled
                ? 'Share your experience below. Once reviewed and approved in the Admin Panel, it will appear here and on the homepage.'
                : 'Approved customer testimonials appear here automatically once connected to the database.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {items.map((t) => {
              const safeRating = clampRating(t.rating);
              const meta = [[t.city, t.state].filter(Boolean).join(', '), t.serviceUsed, formatHomepageDate(t.publishedAt)]
                .filter(Boolean)
                .join(' · ');
              return (
                <article
                  key={t.id}
                  className="bg-white border border-[#E8D9C3] rounded-xl p-6 flex flex-col"
                >
                  <div className="flex items-center gap-0.5 mb-4" aria-label={`Rated ${safeRating} out of 5`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < safeRating ? 'fill-[#E87516] text-[#E87516]' : 'text-[#E8D9C3]'
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <blockquote className="text-sm text-[#35251D] leading-relaxed flex-1">
                    “{t.content}”
                  </blockquote>
                  <div className="mt-5 pt-4 border-t border-[#E8D9C3]/80 flex items-center gap-3">
                    {t.profileImageUrl ? (
                      <div className="w-10 h-10 rounded-full overflow-hidden border border-[#E8D9C3] shrink-0">
                        <SafeImage
                          src={t.profileImageUrl}
                          alt={t.name}
                          className="w-full h-full object-cover"
                          fallbackLabel={getInitials(t.name)}
                        />
                      </div>
                    ) : (
                      <div
                        aria-hidden="true"
                        className="w-10 h-10 rounded-full bg-[#701F27] text-[#F3E4BE] font-display text-sm font-semibold flex items-center justify-center shrink-0"
                      >
                        {getInitials(t.name)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-semibold text-[#701F27] text-sm truncate">{t.name}</p>
                      {meta && <p className="text-xs text-[#665045] truncate">{meta}</p>}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Public Feedback Submission Form */}
        <div
          id="share-feedback"
          className="max-w-2xl mx-auto bg-white border border-[#E8D9C3] rounded-2xl p-6 sm:p-8 scroll-mt-24"
        >
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#35251D]">
            Share Your Experience
          </h2>
          <p className="text-sm text-[#665045] mt-2 leading-relaxed">
            New submissions are saved with Pending status and reviewed before appearing publicly.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="t-name" className="block text-sm font-medium text-[#35251D] mb-1.5">
                  Full Name <span className="text-[#701F27]">*</span>
                </label>
                <input
                  id="t-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2.5 text-sm text-[#35251D]"
                  placeholder="Your name"
                />
                {fieldErrors.name && (
                  <p className="text-xs text-[#991B1B] mt-1">{fieldErrors.name}</p>
                )}
              </div>

              <div>
                <label htmlFor="t-email" className="block text-sm font-medium text-[#35251D] mb-1.5">
                  Email (private, optional)
                </label>
                <input
                  id="t-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2.5 text-sm text-[#35251D]"
                  placeholder="Never displayed publicly"
                />
                {fieldErrors.email && (
                  <p className="text-xs text-[#991B1B] mt-1">{fieldErrors.email}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="t-city" className="block text-sm font-medium text-[#35251D] mb-1.5">
                  City
                </label>
                <input
                  id="t-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2.5 text-sm text-[#35251D]"
                />
              </div>

              <div>
                <label htmlFor="t-state" className="block text-sm font-medium text-[#35251D] mb-1.5">
                  State
                </label>
                <input
                  id="t-state"
                  type="text"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2.5 text-sm text-[#35251D]"
                />
              </div>

              <div>
                <label htmlFor="t-service" className="block text-sm font-medium text-[#35251D] mb-1.5">
                  Service Used
                </label>
                <select
                  id="t-service"
                  value={serviceUsed}
                  onChange={(e) => setServiceUsed(e.target.value)}
                  className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2.5 text-sm text-[#35251D]"
                >
                  <option value="Puja Services">Puja Services</option>
                  <option value="Kundli Making">Kundli Making</option>
                  <option value="Local Taxi Booking">Local Taxi Booking</option>
                  <option value="Long-Distance Cab Booking">Long-Distance Cab Booking</option>
                </select>
              </div>
            </div>

            <div>
              <span className="block text-sm font-medium text-[#35251D] mb-1.5">
                Rating <span className="text-[#701F27]">*</span>
              </span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRating(value)}
                    aria-label={`Rate ${value} out of 5 stars`}
                    aria-pressed={rating === value}
                    className="p-1.5 rounded-md hover:bg-[#FBF2E4] cursor-pointer"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        value <= rating
                          ? 'fill-[#E87516] text-[#E87516]'
                          : 'text-[#E8D9C3]'
                      }`}
                    />
                  </button>
                ))}
                <span className="text-xs text-[#665045] ml-2 tabular-nums">{rating} / 5</span>
              </div>
              {fieldErrors.rating && (
                <p className="text-xs text-[#991B1B] mt-1">{fieldErrors.rating}</p>
              )}
            </div>

            <div>
              <label htmlFor="t-content" className="block text-sm font-medium text-[#35251D] mb-1.5">
                Your Feedback <span className="text-[#701F27]">*</span>
              </label>
              <textarea
                id="t-content"
                rows={4}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2.5 text-sm text-[#35251D]"
                placeholder="Share a few words about your experience with our services."
              />
              {fieldErrors.content && (
                <p className="text-xs text-[#991B1B] mt-1">{fieldErrors.content}</p>
              )}
            </div>

            {submitError && (
              <div role="alert" className="flex items-start gap-2 rounded-lg border border-[#991B1B]/30 bg-[#FEF2F2] p-3 text-sm text-[#991B1B]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{submitError}</span>
              </div>
            )}

            {submitSuccess && (
              <div role="status" className="flex items-start gap-2 rounded-lg border border-[#166534]/30 bg-[#F0FDF4] p-3 text-sm text-[#166534]">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{submitSuccess}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#701F27] hover:bg-[#54151B] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                Submit Feedback
              </button>
              <Link
                to="/pujas"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#701F27] hover:text-[#E87516] transition-colors"
              >
                Explore Services
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </form>
        </div>
      </section>
    </>
  );
}
