import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  LogIn,
  MessageSquare,
  Send,
} from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { SafeImage } from '../../components/common/SafeImage';
import { SafeRichContent } from '../../components/blog/SafeRichContent';
import { useUserAuth } from '../../auth/UserAuthContext';
import { blogApi } from '../../services/blogApi';
import { ApiClientError } from '../../services/apiClient';
import {
  formatBlogApiError,
  formatBlogDate,
  resolveBlogSeo,
  toAbsoluteImageUrl,
} from '../../utils/blogHelpers';
import type { ManagedBlog, PublicBlogComment } from '../../types/blog';

export function BlogDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { user, isAuthenticated } = useUserAuth();

  const [post, setPost] = useState<ManagedBlog | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFoundError, setNotFoundError] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [apiDisabled, setApiDisabled] = useState(false);

  // Comments State (Strictly APPROVED comments scoped to this blog slug)
  const [comments, setComments] = useState<PublicBlogComment[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentsTotal, setCommentsTotal] = useState(0);

  // Authenticated Comment Submission Form
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  const loadComments = useCallback(async (articleSlug: string) => {
    setCommentsLoading(true);
    try {
      const res = await blogApi.getApprovedComments(articleSlug, 1, 50);
      setComments(res.data ?? []);
      setCommentsTotal(res.meta?.total ?? (res.data?.length ?? 0));
    } catch {
      setComments([]);
      setCommentsTotal(0);
    } finally {
      setCommentsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!slug) {
      setNotFoundError(true);
      setLoading(false);
      return;
    }

    if (!blogApi.isEnabled()) {
      setApiDisabled(true);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setApiDisabled(false);
    setLoading(true);
    setNotFoundError(false);
    setLoadError(null);
    setPost(null);
    setComments([]);
    setSubmitError(null);
    setSubmitSuccess(null);

    blogApi
      .getBySlug(slug)
      .then((res) => {
        if (cancelled) return;
        if (!res.data) {
          setNotFoundError(true);
          return;
        }
        setPost(res.data);
        void loadComments(res.data.slug);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof ApiClientError && err.status === 404) {
          setNotFoundError(true);
        } else {
          setLoadError(formatBlogApiError(err, 'Unable to load this article.'));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug, loadComments]);

  const resolvedSeo = useMemo(() => {
    if (!post) return null;
    const base = post.resolvedSeo ?? resolveBlogSeo(post);
    return {
      ...base,
      ogImageUrl: toAbsoluteImageUrl(base.ogImageUrl),
      twitterImageUrl: toAbsoluteImageUrl(base.twitterImageUrl),
      canonicalUrl: base.canonicalUrl.startsWith('/')
        ? `${window.location.origin}${base.canonicalUrl}`
        : base.canonicalUrl,
    };
  }, [post]);

  const articleSchema = useMemo(() => {
    if (!post || !resolvedSeo) return undefined;
    return {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: post.title,
      description: resolvedSeo.metaDescription,
      image: resolvedSeo.ogImageUrl ? [resolvedSeo.ogImageUrl] : undefined,
      datePublished: post.publishedAt || post.createdAt || undefined,
      dateModified: post.updatedAt || post.publishedAt || undefined,
      author: {
        '@type': 'Organization',
        name: post.author || 'Ujjain Puja Editorial',
      },
      publisher: {
        '@type': 'Organization',
        name: 'Ujjain Puja',
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': resolvedSeo.canonicalUrl,
      },
      keywords: resolvedSeo.keywords.length > 0 ? resolvedSeo.keywords.join(', ') : undefined,
    };
  }, [post, resolvedSeo]);

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!post || !isAuthenticated) return;
    setSubmitError(null);
    setSubmitSuccess(null);

    const trimmed = commentText.trim();
    if (trimmed.length < 2) {
      setSubmitError('Please write at least 2 characters before submitting your comment.');
      return;
    }
    if (trimmed.length > 2000) {
      setSubmitError('Comments cannot exceed 2000 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await blogApi.submitComment(post.id, trimmed);
      setCommentText('');
      setSubmitSuccess(
        res.message ||
          'Thank you! Your comment has been submitted and will appear publicly after administrator approval.'
      );
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to submit your comment right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 flex flex-col items-center justify-center gap-3 text-[#665045]">
        <Loader2 className="w-7 h-7 animate-spin text-[#E87516]" />
        <p className="text-sm">Loading article...</p>
      </div>
    );
  }

  if (apiDisabled) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-[#E87516] mx-auto" />
        <h1 className="font-display text-3xl font-bold text-[#35251D]">Backend API Not Connected</h1>
        <p className="text-sm text-[#665045]">
          Blog articles are fetched dynamically from MongoDB. Please connect the backend server to view this article.
        </p>
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 mt-4 px-6 py-3 rounded-lg bg-[#701F27] text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Blog
        </Link>
      </div>
    );
  }

  if (notFoundError || !post || !resolvedSeo) {
    return (
      <>
        <Seo
          title="Article Not Found | Ujjain Puja"
          description="The requested blog article could not be found or is no longer published."
          canonicalPath={`/blog/${slug ?? ''}`}
          noIndex
        />
        <div className="max-w-3xl mx-auto px-4 py-24 text-center">
          <p className="text-xs font-semibold text-[#701F27] uppercase tracking-wider">404 Not Found</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#35251D] mt-2">
            Article Not Found
          </h1>
          <p className="text-sm text-[#665045] mt-3">
            {loadError || 'This article does not exist, was removed, or is not currently published.'}
          </p>
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-lg bg-[#701F27] hover:bg-[#5A181F] text-white text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Blog
          </Link>
        </div>
      </>
    );
  }

  const returnPath = `/blog/${encodeURIComponent(post.slug)}`;

  return (
    <>
      <Seo
        title={resolvedSeo.metaTitle}
        rawTitle={Boolean(post.seo?.metaTitle?.trim())}
        description={resolvedSeo.metaDescription}
        canonicalUrl={resolvedSeo.canonicalUrl}
        keywords={resolvedSeo.keywords}
        ogType="article"
        ogUrl={resolvedSeo.canonicalUrl}
        ogTitle={resolvedSeo.ogTitle}
        ogDescription={resolvedSeo.ogDescription}
        ogImage={resolvedSeo.ogImageUrl}
        twitterCard="summary_large_image"
        twitterTitle={resolvedSeo.twitterTitle}
        twitterDescription={resolvedSeo.twitterDescription}
        twitterImage={resolvedSeo.twitterImageUrl}
        articlePublishedTime={post.publishedAt}
        articleModifiedTime={post.updatedAt}
        articleTags={post.tags}
        schema={articleSchema}
      />

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/' },
            { label: 'Blog', to: '/blog' },
            { label: post.title },
          ]}
        />

        <p className="text-xs text-[#701F27] font-medium mt-6">
          {post.category} · {formatBlogDate(post.publishedAt)}
          {post.readTime ? ` · ${post.readTime}` : ''}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-bold text-[#35251D] leading-[1.18] mt-2">
          {post.title}
        </h1>
        <p className="text-sm text-[#665045] mt-3">
          By <strong className="text-[#35251D]">{post.author || 'Ujjain Puja Editorial'}</strong>
        </p>

        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-4">
            {post.tags.map((tag) => (
              <Link
                key={tag}
                to="/blog"
                className="px-2.5 py-0.5 rounded bg-[#FBF2E4] border border-[#E8D9C3] text-xs font-medium text-[#701F27] hover:bg-[#F3E4BE]"
              >
                {tag}
              </Link>
            ))}
          </div>
        )}

        {post.featuredImage && (
          <div className="mt-8 rounded-2xl overflow-hidden border border-[#E8D9C3] aspect-[16/9]">
            <SafeImage
              src={post.featuredImage}
              alt={post.featuredImageAltText || post.title}
              loading="eager"
              fetchPriority="high"
              width={960}
              height={540}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {post.excerpt && (
          <p className="mt-8 text-base sm:text-lg text-[#665045] leading-relaxed border-l-4 border-[#D4A64A] pl-5 italic">
            {post.excerpt}
          </p>
        )}

        {/* Sanitized Main Content */}
        {post.content && (
          <div className="mt-8">
            <SafeRichContent html={post.content} />
          </div>
        )}

        {/* Dynamic Sections rendered strictly in saved order */}
        {post.sections.length > 0 && (
          <div className="mt-10 space-y-10">
            {post.sections.map((section, idx) => (
              <section key={section.id || `${section.heading}-${idx}`} className="space-y-4">
                <h2 className="font-display text-2xl sm:text-[28px] font-semibold text-[#701F27]">
                  {section.heading}
                </h2>
                {section.imageUrl && (
                  <div className="rounded-2xl overflow-hidden border border-[#E8D9C3] aspect-[16/9]">
                    <SafeImage
                      src={section.imageUrl}
                      alt={section.imageAltText || section.heading}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <SafeRichContent html={section.content} />
              </section>
            ))}
          </div>
        )}

        {/* Contextual Service Links (Topic Cluster) */}
        <div className="mt-10 rounded-2xl border border-[#E8D9C3] bg-[#FBF2E4]/70 p-6">
          <h2 className="font-display text-lg font-semibold text-[#35251D]">
            Explore Related Ujjain Puja Services
          </h2>
          <p className="text-sm text-[#665045] mt-1">
            Plan your spiritual rituals, horoscope guidance, and pilgrimage travel directly with our team.
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <Link
              to="/pujas"
              className="px-4 py-2 rounded-lg bg-white border border-[#E8D9C3] hover:border-[#701F27] text-xs font-semibold text-[#35251D]"
            >
              Browse Pujas
            </Link>
            <Link
              to="/kundli-making"
              className="px-4 py-2 rounded-lg bg-white border border-[#E8D9C3] hover:border-[#701F27] text-xs font-semibold text-[#35251D]"
            >
              Kundli Making
            </Link>
            <Link
              to="/taxi-booking"
              className="px-4 py-2 rounded-lg bg-white border border-[#E8D9C3] hover:border-[#701F27] text-xs font-semibold text-[#35251D]"
            >
              Local Taxi Booking
            </Link>
            <Link
              to="/cab-booking"
              className="px-4 py-2 rounded-lg bg-white border border-[#E8D9C3] hover:border-[#701F27] text-xs font-semibold text-[#35251D]"
            >
              Long-Distance Cabs
            </Link>
          </div>
        </div>

        {/* Back Navigation */}
        <div className="mt-12 pt-6 border-t border-[#E8D9C3]">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#701F27] hover:text-[#E87516]"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to all articles
          </Link>
        </div>
      </article>

      {/* Blog-Specific Comments Section */}
      <section
        id="comments"
        className="bg-[#FBF2E4]/70 border-t border-[#E8D9C3] py-14"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex items-center gap-2.5">
            <MessageSquare className="w-5 h-5 text-[#701F27]" aria-hidden="true" />
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#35251D]">
              Reader Comments{' '}
              <span className="text-lg font-normal text-[#665045] tabular-nums">
                ({commentsTotal})
              </span>
            </h2>
          </div>

          {/* Comment Submission Area */}
          {isAuthenticated && user ? (
            <form
              onSubmit={(e) => void handleCommentSubmit(e)}
              className="bg-white border border-[#E8D9C3] rounded-2xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between gap-2 text-xs text-[#665045]">
                <p>
                  Commenting as{' '}
                  <strong className="text-[#35251D]">
                    {user.firstName} {user.lastName}
                  </strong>
                </p>
                <span className="tabular-nums">{commentText.length}/2000</span>
              </div>

              <div>
                <label htmlFor="blog-comment-input" className="sr-only">
                  Write your comment
                </label>
                <textarea
                  id="blog-comment-input"
                  rows={4}
                  maxLength={2000}
                  required
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Share your thoughtful reflection or question about this article..."
                  className="w-full px-4 py-3 rounded-xl border border-[#E8D9C3] bg-[#FFF9F0]/60 text-sm text-[#35251D] focus:outline-none focus:border-[#E87516] focus:bg-white"
                />
              </div>

              {submitError && (
                <div role="alert" className="flex items-start gap-2 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{submitError}</span>
                </div>
              )}

              {submitSuccess && (
                <div role="status" className="flex items-start gap-2 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{submitSuccess}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-[11px] text-[#665045]">
                  Comments are reviewed by our team before appearing publicly.
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  Submit Comment
                </button>
              </div>
            </form>
          ) : (
            <div className="bg-white border border-[#E8D9C3] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#35251D]">
                  Sign in to leave a comment
                </h3>
                <p className="text-sm text-[#665045] mt-1">
                  Only signed-in devotees can post comments on this article. You’ll return right back here after logging in.
                </p>
              </div>
              <Link
                to={`/login?redirect=${encodeURIComponent(returnPath)}`}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#701F27] hover:bg-[#5A181F] text-white text-sm font-semibold whitespace-nowrap shrink-0"
              >
                <LogIn className="w-4 h-4" />
                Sign In to Comment
              </Link>
            </div>
          )}

          {/* Approved Comments List */}
          <div className="space-y-4">
            {commentsLoading ? (
              <div className="py-8 flex items-center justify-center gap-2 text-sm text-[#665045]">
                <Loader2 className="w-4 h-4 animate-spin text-[#E87516]" />
                Loading comments...
              </div>
            ) : comments.length === 0 ? (
              <p className="text-sm text-[#665045] bg-white/80 border border-[#E8D9C3] rounded-xl p-5">
                No approved comments yet. Be the first to share your thoughts!
              </p>
            ) : (
              comments.map((c) => {
                const initials = c.commenterName
                  .split(' ')
                  .map((p) => p.charAt(0))
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();
                return (
                  <article
                    key={c.id}
                    className="bg-white border border-[#E8D9C3] rounded-xl p-5 flex gap-4"
                  >
                    {c.commenterAvatar ? (
                      <img
                        src={c.commenterAvatar}
                        alt={c.commenterName}
                        className="w-10 h-10 rounded-full object-cover border border-[#E8D9C3] shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-[#FBF2E4] border border-[#E8D9C3] flex items-center justify-center text-xs font-bold text-[#701F27] shrink-0">
                        {initials}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-[#35251D]">{c.commenterName}</p>
                        <time className="text-xs text-[#665045]">{formatBlogDate(c.createdAt)}</time>
                      </div>
                      <p className="text-sm text-[#35251D]/90 leading-relaxed mt-2 whitespace-pre-line">
                        {c.comment}
                      </p>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </div>
      </section>
    </>
  );
}
