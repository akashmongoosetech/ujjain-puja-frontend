import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ExternalLink,
  Eye,
  FileText,
  Loader2,
  MessageSquare,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { SafeImage } from '../../components/common/SafeImage';
import { ConfirmModal } from '../../components/dashboard/ConfirmModal';
import { useAppContext } from '../../context/AppContext';
import { blogApi } from '../../services/blogApi';
import { ApiClientError } from '../../services/apiClient';
import { formatBlogApiError, formatBlogDate } from '../../utils/blogHelpers';
import type { BlogPaginationMeta, BlogStatus, ManagedBlog } from '../../types/blog';

const STATUS_STYLE: Record<BlogStatus, string> = {
  PUBLISHED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  DRAFT: 'bg-amber-50 text-amber-800 border-amber-200',
  UNPUBLISHED: 'bg-stone-100 text-stone-700 border-stone-200',
};

export function AdminBlogsPage() {
  const { showToast } = useAppContext();
  const [blogs, setBlogs] = useState<ManagedBlog[]>([]);
  const [meta, setMeta] = useState<BlogPaginationMeta>({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [apiDisabled, setApiDisabled] = useState(false);

  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | BlogStatus>('ALL');
  const [featuredFilter, setFeaturedFilter] = useState<'ALL' | 'true' | 'false'>('ALL');
  const [page, setPage] = useState(1);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ManagedBlog | null>(null);

  const fetchBlogs = useCallback(async () => {
    if (!blogApi.isEnabled()) {
      setApiDisabled(true);
      setBlogs([]);
      setLoading(false);
      return;
    }
    setApiDisabled(false);
    setLoading(true);
    setError(null);
    try {
      const res = await blogApi.listAdminBlogs({
        search: searchQuery || undefined,
        status: statusFilter,
        featured: featuredFilter,
        page,
        limit: 10,
      });
      setBlogs(res.data ?? []);
      if (res.meta) setMeta(res.meta);
    } catch (err) {
      const msg =
        err instanceof ApiClientError
          ? err.message
          : formatBlogApiError(err, 'Unable to load blog posts from the server.');
      setError(msg);
      setBlogs([]);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, statusFilter, featuredFilter, page]);

  useEffect(() => {
    void fetchBlogs();
  }, [fetchBlogs]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSearchQuery(searchInput.trim());
  };

  const handleToggleFeatured = async (blog: ManagedBlog) => {
    setBusyId(blog.id);
    try {
      const res = await blogApi.updateBlogFeatured(blog.id, !blog.isFeatured);
      if (res.data) {
        setBlogs((prev) =>
          prev.map((b) => (b.id === blog.id ? { ...b, isFeatured: res.data!.isFeatured } : b))
        );
      }
      showToast({
        type: 'success',
        title: !blog.isFeatured ? 'Marked Featured' : 'Removed Featured',
        description: `"${blog.title}" updated.`,
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Update Failed',
        description: err instanceof Error ? err.message : 'Could not update featured status.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleStatusChange = async (blog: ManagedBlog, nextStatus: BlogStatus) => {
    if (blog.status === nextStatus) return;
    setBusyId(blog.id);
    try {
      const res = await blogApi.updateBlogStatus(blog.id, nextStatus);
      if (res.data) {
        setBlogs((prev) =>
          prev.map((b) =>
            b.id === blog.id
              ? { ...b, status: res.data!.status, publishedAt: res.data!.publishedAt, updatedAt: res.data!.updatedAt }
              : b
          )
        );
      }
      showToast({
        type: 'success',
        title: 'Status Updated',
        description: `"${blog.title}" is now ${nextStatus.toLowerCase()}.`,
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Status Update Failed',
        description: err instanceof Error ? err.message : 'Could not update publication status.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setBusyId(target.id);
    try {
      await blogApi.deleteBlog(target.id);
      showToast({
        type: 'info',
        title: 'Blog Deleted',
        description: `"${target.title}" and its associated comments have been deleted.`,
      });
      setDeleteTarget(null);
      void fetchBlogs();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Delete Failed',
        description: err instanceof Error ? err.message : 'Unable to delete blog post.',
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <Seo
        title="Blog Management | Admin | Ujjain Puja"
        description="Manage dynamic articles, SEO settings, publication status, and featured blogs."
        path="/admin/blogs"
      />

      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
              Blog Management
            </h1>
            <p className="text-sm text-[#665045] mt-1 tabular-nums">
              {apiDisabled
                ? 'Connect the backend API (VITE_API_BASE_URL) with MongoDB to manage live blog records.'
                : `${meta.total} article${meta.total === 1 ? '' : 's'} stored in MongoDB`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/admin/blog-comments"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-white hover:bg-[#FAF7F2] text-[#35251D] text-sm font-semibold"
            >
              <MessageSquare className="w-4 h-4 text-[#701F27]" />
              Comments
            </Link>
            <Link
              to="/admin/blogs/add"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-sm font-semibold"
            >
              <Plus className="w-4 h-4" /> Add Blog
            </Link>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="bg-white border border-[#E5DDD0] rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center gap-3">
          <form onSubmit={handleSearchSubmit} className="flex-1 flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#8B7567] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by title, slug, category, or author..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm text-[#35251D] focus:outline-none focus:border-[#E87516]"
              />
            </div>
            <button
              type="submit"
              className="px-3.5 py-2 rounded-lg bg-[#701F27] hover:bg-[#5A181F] text-white text-xs font-semibold cursor-pointer"
            >
              Search
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by publication status"
              value={statusFilter}
              onChange={(e) => {
                setPage(1);
                setStatusFilter(e.target.value as 'ALL' | BlogStatus);
              }}
              className="px-3 py-2 rounded-lg border border-[#E5DDD0] bg-white text-xs font-medium text-[#35251D]"
            >
              <option value="ALL">All Statuses</option>
              <option value="PUBLISHED">Published</option>
              <option value="DRAFT">Draft</option>
              <option value="UNPUBLISHED">Unpublished</option>
            </select>

            <select
              aria-label="Filter by featured status"
              value={featuredFilter}
              onChange={(e) => {
                setPage(1);
                setFeaturedFilter(e.target.value as 'ALL' | 'true' | 'false');
              }}
              className="px-3 py-2 rounded-lg border border-[#E5DDD0] bg-white text-xs font-medium text-[#35251D]"
            >
              <option value="ALL">All Posts</option>
              <option value="true">Featured Only</option>
              <option value="false">Non-Featured</option>
            </select>

            <button
              type="button"
              onClick={() => void fetchBlogs()}
              aria-label="Refresh blogs"
              className="p-2 rounded-lg border border-[#E5DDD0] bg-white hover:bg-[#FAF7F2] text-[#35251D] cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Listing Container */}
        <div className="bg-white border border-[#E5DDD0] rounded-2xl p-4 sm:p-5">
          {apiDisabled ? (
            <div className="py-12 px-4 text-center space-y-3">
              <AlertCircle className="w-10 h-10 text-[#E87516] mx-auto" />
              <h2 className="font-display text-xl font-semibold text-[#35251D]">
                Backend API Not Connected
              </h2>
              <p className="text-sm text-[#665045] max-w-lg mx-auto">
                Dynamic blog management reads and writes directly to MongoDB through the Express
                backend. Set <code className="px-1.5 py-0.5 rounded bg-[#FBF2E4] text-xs font-mono">VITE_API_BASE_URL</code> and start the backend server to manage live articles.
              </p>
            </div>
          ) : loading ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3 text-[#665045]">
              <Loader2 className="w-6 h-6 animate-spin text-[#E87516]" />
              <p className="text-sm">Loading blog posts...</p>
            </div>
          ) : error ? (
            <div className="py-12 px-4 text-center space-y-3">
              <AlertCircle className="w-9 h-9 text-rose-700 mx-auto" />
              <p className="text-sm font-medium text-rose-800">{error}</p>
              <button
                type="button"
                onClick={() => void fetchBlogs()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#701F27] text-white text-xs font-semibold cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Retry
              </button>
            </div>
          ) : blogs.length === 0 ? (
            <div className="py-14 px-4 text-center space-y-3">
              <FileText className="w-10 h-10 text-[#D4A64A] mx-auto" />
              <h2 className="font-display text-xl font-semibold text-[#35251D]">
                No blog posts found
              </h2>
              <p className="text-sm text-[#665045]">
                {searchQuery || statusFilter !== 'ALL' || featuredFilter !== 'ALL'
                  ? 'Try adjusting your search or filter selections.'
                  : 'Create your first dynamic blog article with sections, tags, and custom SEO settings.'}
              </p>
              <Link
                to="/admin/blogs/add"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-sm font-semibold"
              >
                <Plus className="w-4 h-4" /> Add Blog
              </Link>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="border-b border-[#EFE6D8] text-xs text-[#665045]">
                      <th className="py-2.5 pr-4 font-medium">Article</th>
                      <th className="py-2.5 pr-4 font-medium">Category & Author</th>
                      <th className="py-2.5 pr-4 font-medium">Featured</th>
                      <th className="py-2.5 pr-4 font-medium">Status</th>
                      <th className="py-2.5 pr-4 font-medium">Comments</th>
                      <th className="py-2.5 pr-4 font-medium">Dates</th>
                      <th className="py-2.5 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F5EFE6]">
                    {blogs.map((blog) => (
                      <tr key={blog.id} className="align-middle">
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-3 min-w-[220px]">
                            <div className="w-14 h-10 rounded-lg overflow-hidden border border-[#E5DDD0] shrink-0 bg-[#FAF7F2]">
                              <SafeImage
                                src={blog.featuredImage}
                                alt={blog.featuredImageAltText || blog.title}
                                className="w-full h-full object-cover"
                                fallbackLabel=""
                              />
                            </div>
                            <div className="min-w-0">
                              <Link
                                to={`/admin/blogs/${encodeURIComponent(blog.id)}`}
                                className="font-semibold text-[#35251D] hover:text-[#701F27] line-clamp-1"
                              >
                                {blog.title}
                              </Link>
                              <p className="text-[11px] font-mono text-[#665045] truncate">
                                /{blog.slug}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="py-3 pr-4 text-xs whitespace-nowrap">
                          <p className="font-medium text-[#35251D]">{blog.category || 'Vedic Knowledge'}</p>
                          <p className="text-[#665045]">{blog.author || 'Ujjain Puja Editorial'}</p>
                        </td>

                        <td className="py-3 pr-4 whitespace-nowrap">
                          <button
                            type="button"
                            disabled={busyId === blog.id}
                            onClick={() => void handleToggleFeatured(blog)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
                              blog.isFeatured
                                ? 'bg-amber-50 text-amber-800 border-amber-300'
                                : 'bg-white text-[#665045] border-[#E5DDD0] hover:bg-[#FAF7F2]'
                            }`}
                          >
                            <Star
                              className={`w-3 h-3 ${blog.isFeatured ? 'fill-amber-500 text-amber-600' : ''}`}
                            />
                            {blog.isFeatured ? 'Featured' : 'Standard'}
                          </button>
                        </td>

                        <td className="py-3 pr-4 whitespace-nowrap">
                          <select
                            aria-label={`Change status for ${blog.title}`}
                            value={blog.status}
                            disabled={busyId === blog.id}
                            onChange={(e) => void handleStatusChange(blog, e.target.value as BlogStatus)}
                            className={`px-2 py-1 rounded-md border text-[11px] font-semibold cursor-pointer ${STATUS_STYLE[blog.status]}`}
                          >
                            <option value="PUBLISHED">Published</option>
                            <option value="DRAFT">Draft</option>
                            <option value="UNPUBLISHED">Unpublished</option>
                          </select>
                        </td>

                        <td className="py-3 pr-4 text-xs whitespace-nowrap">
                          <Link
                            to={`/admin/blog-comments?blogId=${encodeURIComponent(blog.id)}`}
                            className="inline-flex items-center gap-1.5 text-[#701F27] hover:underline tabular-nums"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            {blog.commentCounts?.total ?? 0}
                            {(blog.commentCounts?.pending ?? 0) > 0 && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-semibold">
                                {blog.commentCounts!.pending} pending
                              </span>
                            )}
                          </Link>
                        </td>

                        <td className="py-3 pr-4 text-[11px] text-[#665045] whitespace-nowrap tabular-nums">
                          <p>Created: {formatBlogDate(blog.createdAt)}</p>
                          <p>Updated: {formatBlogDate(blog.updatedAt)}</p>
                        </td>

                        <td className="py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <Link
                              to={`/admin/blogs/${encodeURIComponent(blog.id)}`}
                              title="View details"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E5DDD0] bg-white text-xs font-medium text-[#701F27] hover:bg-[#FBF2E4]"
                            >
                              <Eye className="w-3.5 h-3.5" /> View
                            </Link>
                            {blog.status === 'PUBLISHED' && (
                              <Link
                                to={`/blog/${encodeURIComponent(blog.slug)}`}
                                title="Open public article"
                                className="inline-flex items-center p-1.5 rounded-lg border border-[#E5DDD0] bg-white text-[#665045] hover:bg-[#FBF2E4]"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </Link>
                            )}
                            <Link
                              to={`/admin/blogs/${encodeURIComponent(blog.id)}/edit`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-xs font-medium text-[#35251D] hover:bg-[#FBF2E4]"
                            >
                              <Pencil className="w-3 h-3" /> Edit
                            </Link>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(blog)}
                              aria-label={`Delete ${blog.title}`}
                              className="inline-flex items-center p-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {meta.totalPages > 1 && (
                <div className="mt-5 pt-4 border-t border-[#EFE6D8] flex flex-wrap items-center justify-between gap-3 text-xs text-[#665045]">
                  <p className="tabular-nums">
                    Page {meta.page} of {meta.totalPages} ({meta.total} total)
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="px-3 py-1.5 rounded-lg border border-[#E5DDD0] bg-white disabled:opacity-40 cursor-pointer"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      disabled={page >= meta.totalPages}
                      onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
                      className="px-3 py-1.5 rounded-lg border border-[#E5DDD0] bg-white disabled:opacity-40 cursor-pointer"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Blog Article"
        description={`Are you sure you want to permanently delete "${deleteTarget?.title ?? ''}"? All associated user comments for this blog will also be removed.`}
        confirmLabel="Delete Permanently"
        danger
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </>
  );
}
