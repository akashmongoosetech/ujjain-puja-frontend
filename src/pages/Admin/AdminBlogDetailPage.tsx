import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ExternalLink,
  Globe,
  Loader2,
  MessageSquare,
  Pencil,
  Star,
  Trash2,
} from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { SafeImage } from '../../components/common/SafeImage';
import { SafeRichContent } from '../../components/blog/SafeRichContent';
import { ConfirmModal } from '../../components/dashboard/ConfirmModal';
import { useAppContext } from '../../context/AppContext';
import { blogApi } from '../../services/blogApi';
import { formatBlogDate, resolveBlogSeo } from '../../utils/blogHelpers';
import type { ManagedBlog } from '../../types/blog';

export function AdminBlogDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useAppContext();

  const [blog, setBlog] = useState<ManagedBlog | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!id) return;
    if (!blogApi.isEnabled()) {
      setError('Backend API is not connected (VITE_API_BASE_URL is not configured).');
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    blogApi
      .getAdminBlogById(id)
      .then((res) => {
        if (!cancelled) setBlog(res.data ?? null);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Unable to load blog.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleDelete = async () => {
    if (!blog) return;
    try {
      await blogApi.deleteBlog(blog.id);
      showToast({
        type: 'info',
        title: 'Blog Deleted',
        description: `"${blog.title}" and its comments were removed.`,
      });
      navigate('/admin/blogs');
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Delete Failed',
        description: err instanceof Error ? err.message : 'Could not delete blog.',
      });
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center gap-3 text-[#665045]">
        <Loader2 className="w-6 h-6 animate-spin text-[#E87516]" />
        <p className="text-sm">Loading blog details...</p>
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-rose-700 mx-auto" />
        <h1 className="font-display text-2xl font-bold text-[#35251D]">Blog Not Found</h1>
        <p className="text-sm text-[#665045]">{error || 'This blog record does not exist.'}</p>
        <Link
          to="/admin/blogs"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#701F27] text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Blogs
        </Link>
      </div>
    );
  }

  const resolvedSeo = blog.resolvedSeo ?? resolveBlogSeo(blog);

  return (
    <>
      <Seo
        title={`${blog.title} | Admin Preview | Ujjain Puja`}
        description={blog.excerpt || blog.title}
        path={`/admin/blogs/${blog.id}`}
      />

      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <Link
              to="/admin/blogs"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#701F27] hover:text-[#E87516] mb-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Blog Management
            </Link>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
              {blog.title}
            </h1>
            <div className="flex flex-wrap items-center gap-2 mt-2 text-xs">
              <span className="px-2.5 py-0.5 rounded bg-[#FBF2E4] border border-[#E5DDD0] font-semibold text-[#701F27]">
                {blog.status}
              </span>
              {blog.isFeatured && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-amber-50 border border-amber-300 text-amber-800 font-semibold">
                  <Star className="w-3 h-3 fill-amber-500" /> Featured
                </span>
              )}
              <span className="font-mono text-[#665045]">/blog/{blog.slug}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {blog.status === 'PUBLISHED' && (
              <Link
                to={`/blog/${encodeURIComponent(blog.slug)}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-white text-xs font-semibold text-[#701F27] hover:bg-[#FAF7F2]"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Live Page
              </Link>
            )}
            <Link
              to={`/admin/blog-comments?blogId=${encodeURIComponent(blog.id)}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-white text-xs font-semibold text-[#35251D] hover:bg-[#FAF7F2]"
            >
              <MessageSquare className="w-3.5 h-3.5 text-[#701F27]" />
              Comments ({blog.commentCounts?.total ?? 0})
            </Link>
            <Link
              to={`/admin/blogs/${encodeURIComponent(blog.id)}/edit`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-xs font-semibold"
            >
              <Pencil className="w-3.5 h-3.5" /> Edit Blog
            </Link>
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-semibold cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete
            </button>
          </div>
        </div>

        <div className="grid xl:grid-cols-12 gap-6 items-start">
          <article className="xl:col-span-8 bg-white border border-[#E5DDD0] rounded-2xl p-6 space-y-6">
            {blog.featuredImage && (
              <div className="aspect-[16/9] rounded-xl overflow-hidden border border-[#E5DDD0]">
                <SafeImage
                  src={blog.featuredImage}
                  alt={blog.featuredImageAltText || blog.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {blog.excerpt && (
              <p className="text-base text-[#665045] italic border-l-4 border-[#D4A64A] pl-4">
                {blog.excerpt}
              </p>
            )}

            <SafeRichContent html={blog.content} />

            {blog.sections.length > 0 && (
              <div className="space-y-8 pt-6 border-t border-[#EFE6D8]">
                {blog.sections.map((sec, idx) => (
                  <section key={sec.id || idx} className="space-y-3">
                    <h2 className="font-display text-2xl font-semibold text-[#701F27]">
                      {sec.heading}
                    </h2>
                    {sec.imageUrl && (
                      <div className="rounded-xl overflow-hidden border border-[#E5DDD0] max-h-96">
                        <SafeImage
                          src={sec.imageUrl}
                          alt={sec.imageAltText || sec.heading}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <SafeRichContent html={sec.content} />
                  </section>
                ))}
              </div>
            )}
          </article>

          <aside className="xl:col-span-4 space-y-5">
            <div className="bg-white border border-[#E5DDD0] rounded-2xl p-5 space-y-2.5 text-xs">
              <h2 className="font-display text-lg font-semibold text-[#701F27]">Article Details</h2>
              <p><span className="text-[#665045]">Category:</span> <strong>{blog.category}</strong></p>
              <p><span className="text-[#665045]">Author:</span> <strong>{blog.author}</strong></p>
              <p><span className="text-[#665045]">Created:</span> {formatBlogDate(blog.createdAt)}</p>
              <p><span className="text-[#665045]">Updated:</span> {formatBlogDate(blog.updatedAt)}</p>
              <p><span className="text-[#665045]">Published:</span> {formatBlogDate(blog.publishedAt)}</p>
              <p><span className="text-[#665045]">Dynamic Sections:</span> {blog.sections.length}</p>
              {blog.tags.length > 0 && (
                <div className="pt-2 flex flex-wrap gap-1.5">
                  {blog.tags.map((t) => (
                    <span key={t} className="px-2 py-0.5 rounded bg-[#FBF2E4] border border-[#E5DDD0] text-[#701F27]">
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white border border-[#E5DDD0] rounded-2xl p-5 space-y-2.5 text-xs">
              <h2 className="font-display text-lg font-semibold text-[#701F27] flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-[#E87516]" /> Effective SEO Metadata
              </h2>
              <p><span className="text-[#665045]">Meta Title:</span> <strong>{resolvedSeo.metaTitle}</strong></p>
              <p><span className="text-[#665045]">Meta Description:</span> {resolvedSeo.metaDescription || '—'}</p>
              <p className="break-all"><span className="text-[#665045]">Canonical URL:</span> {resolvedSeo.canonicalUrl}</p>
              <p><span className="text-[#665045]">OG Title:</span> {resolvedSeo.ogTitle}</p>
              <p><span className="text-[#665045]">Twitter Title:</span> {resolvedSeo.twitterTitle}</p>
              <p><span className="text-[#665045]">Keywords:</span> {resolvedSeo.keywords.length ? resolvedSeo.keywords.join(', ') : '—'}</p>
            </div>
          </aside>
        </div>
      </div>

      <ConfirmModal
        open={confirmDelete}
        title="Delete Blog Article"
        description={`Are you sure you want to permanently delete "${blog.title}" and all its associated comments?`}
        confirmLabel="Delete Permanently"
        danger
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => void handleDelete()}
      />
    </>
  );
}
