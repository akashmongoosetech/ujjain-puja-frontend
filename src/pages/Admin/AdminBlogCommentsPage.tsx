import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MessageSquare,
  RefreshCw,
  Search,
  Trash2,
  XCircle,
} from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { ConfirmModal } from '../../components/dashboard/ConfirmModal';
import { useAppContext } from '../../context/AppContext';
import { blogApi } from '../../services/blogApi';
import { formatBlogApiError, formatBlogDate } from '../../utils/blogHelpers';
import type {
  AdminBlogComment,
  BlogCommentStatus,
  BlogCommentStatusCounts,
  BlogPaginationMeta,
  ManagedBlog,
} from '../../types/blog';

const STATUS_BADGE: Record<BlogCommentStatus, string> = {
  PENDING: 'bg-amber-50 text-amber-800 border-amber-200',
  APPROVED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  REJECTED: 'bg-rose-50 text-rose-800 border-rose-200',
};

export function AdminBlogCommentsPage() {
  const { showToast } = useAppContext();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialBlogId = searchParams.get('blogId') || 'ALL';

  const [comments, setComments] = useState<AdminBlogComment[]>([]);
  const [blogs, setBlogs] = useState<ManagedBlog[]>([]);
  const [counts, setCounts] = useState<BlogCommentStatusCounts>({
    PENDING: 0,
    APPROVED: 0,
    REJECTED: 0,
    TOTAL: 0,
  });
  const [meta, setMeta] = useState<BlogPaginationMeta>({ page: 1, limit: 20, total: 0, totalPages: 1 });

  const [statusFilter, setStatusFilter] = useState<'ALL' | BlogCommentStatus>('ALL');
  const [blogFilter, setBlogFilter] = useState<string>(initialBlogId);
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [apiDisabled, setApiDisabled] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminBlogComment | null>(null);

  useEffect(() => {
    if (!blogApi.isEnabled()) return;
    blogApi
      .listAdminBlogs({ limit: 100 })
      .then((res) => setBlogs(res.data ?? []))
      .catch(() => setBlogs([]));
  }, []);

  const fetchComments = useCallback(async () => {
    if (!blogApi.isEnabled()) {
      setApiDisabled(true);
      setLoading(false);
      return;
    }
    setApiDisabled(false);
    setLoading(true);
    setError(null);
    try {
      const res = await blogApi.listAdminComments({
        status: statusFilter,
        blogId: blogFilter,
        search: searchQuery || undefined,
        page,
        limit: 20,
      });
      setComments(res.data ?? []);
      if (res.meta) {
        setMeta(res.meta);
        if (res.meta.statusCounts) setCounts(res.meta.statusCounts);
      }
    } catch (err) {
      setError(formatBlogApiError(err, 'Unable to fetch blog comments.'));
      setComments([]);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, blogFilter, searchQuery, page]);

  useEffect(() => {
    void fetchComments();
  }, [fetchComments]);

  const handleBlogFilterChange = (val: string) => {
    setPage(1);
    setBlogFilter(val);
    if (val === 'ALL') {
      searchParams.delete('blogId');
    } else {
      searchParams.set('blogId', val);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const handleApprove = async (item: AdminBlogComment) => {
    setBusyId(item.id);
    try {
      await blogApi.approveComment(item.id);
      showToast({
        type: 'success',
        title: 'Comment Approved',
        description: `Comment by ${item.commenterName} is now live on "${item.blogTitle}".`,
      });
      void fetchComments();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Approval Failed',
        description: err instanceof Error ? err.message : 'Could not approve comment.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (item: AdminBlogComment) => {
    setBusyId(item.id);
    try {
      await blogApi.rejectComment(item.id);
      showToast({
        type: 'info',
        title: 'Comment Rejected',
        description: 'This comment is hidden from public view.',
      });
      void fetchComments();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Reject Failed',
        description: err instanceof Error ? err.message : 'Could not reject comment.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    try {
      await blogApi.deleteComment(deleteTarget.id);
      showToast({ type: 'info', title: 'Comment Deleted', description: 'Comment removed permanently.' });
      setDeleteTarget(null);
      void fetchComments();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Delete Failed',
        description: err instanceof Error ? err.message : 'Could not delete comment.',
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <Seo
        title="Blog Comments Moderation | Admin | Ujjain Puja"
        description="Review, approve, reject, and delete user comments submitted on blog articles."
        path="/admin/blog-comments"
      />

      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
              Blog Comments Moderation
            </h1>
            <p className="text-sm text-[#665045] mt-1">
              Submitted comments remain hidden until explicitly approved by an administrator.
            </p>
          </div>
          <Link
            to="/admin/blogs"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-white hover:bg-[#FAF7F2] text-sm font-semibold text-[#35251D]"
          >
            Back to Blogs
          </Link>
        </div>

        {/* Status Tab Filters */}
        <div className="flex flex-wrap gap-2">
          {([
            ['ALL', `All (${counts.TOTAL})`],
            ['PENDING', `Pending (${counts.PENDING})`],
            ['APPROVED', `Approved (${counts.APPROVED})`],
            ['REJECTED', `Rejected (${counts.REJECTED})`],
          ] as Array<['ALL' | BlogCommentStatus, string]>).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setPage(1);
                setStatusFilter(key);
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                statusFilter === key
                  ? 'bg-[#701F27] text-white border-[#701F27]'
                  : 'bg-white text-[#35251D] border-[#E5DDD0] hover:bg-[#FAF7F2]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Search & Blog Filter */}
        <div className="bg-white border border-[#E5DDD0] rounded-2xl p-4 flex flex-col md:flex-row md:items-center gap-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPage(1);
              setSearchQuery(searchInput.trim());
            }}
            className="flex-1 flex items-center gap-2"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#8B7567] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search comment text..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm text-[#35251D]"
              />
            </div>
            <button
              type="submit"
              className="px-3.5 py-2 rounded-lg bg-[#701F27] text-white text-xs font-semibold cursor-pointer"
            >
              Filter
            </button>
          </form>

          <select
            aria-label="Filter by blog post"
            value={blogFilter}
            onChange={(e) => handleBlogFilterChange(e.target.value)}
            className="px-3 py-2 rounded-lg border border-[#E5DDD0] bg-white text-xs font-medium text-[#35251D] max-w-xs"
          >
            <option value="ALL">All Blog Articles</option>
            {blogs.map((b) => (
              <option key={b.id} value={b.id}>
                {b.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => void fetchComments()}
            aria-label="Refresh comments"
            className="p-2 rounded-lg border border-[#E5DDD0] bg-white hover:bg-[#FAF7F2] text-[#35251D] cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* Comments List */}
        <div className="bg-white border border-[#E5DDD0] rounded-2xl p-4 sm:p-5">
          {apiDisabled ? (
            <div className="py-12 px-4 text-center space-y-3">
              <AlertCircle className="w-10 h-10 text-[#E87516] mx-auto" />
              <h2 className="font-display text-xl font-semibold text-[#35251D]">
                Backend API Not Connected
              </h2>
              <p className="text-sm text-[#665045] max-w-lg mx-auto">
                Configure <code className="px-1.5 py-0.5 rounded bg-[#FBF2E4] text-xs font-mono">VITE_API_BASE_URL</code> and start the Express + MongoDB backend to moderate submitted comments.
              </p>
            </div>
          ) : loading ? (
            <div className="py-16 flex flex-col items-center gap-3 text-[#665045]">
              <Loader2 className="w-6 h-6 animate-spin text-[#E87516]" />
              <p className="text-sm">Loading comments...</p>
            </div>
          ) : error ? (
            <div className="py-12 px-4 text-center space-y-3">
              <AlertCircle className="w-9 h-9 text-rose-700 mx-auto" />
              <p className="text-sm font-medium text-rose-800 max-w-md mx-auto">{error}</p>
              <button
                type="button"
                onClick={() => void fetchComments()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#701F27] text-white text-xs font-semibold cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Retry
              </button>
            </div>
          ) : comments.length === 0 ? (
            <div className="py-14 text-center space-y-2">
              <MessageSquare className="w-9 h-9 text-[#D4A64A] mx-auto" />
              <h2 className="font-display text-xl font-semibold text-[#35251D]">No comments found</h2>
              <p className="text-sm text-[#665045]">
                No blog comments match the selected status or article filter.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {comments.map((item) => (
                <article
                  key={item.id}
                  className="p-4 rounded-xl border border-[#EFE6D8] bg-[#FAF7F2]/50 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-sm text-[#35251D]">
                          {item.commenterName}
                        </span>
                        {item.commenterEmail && (
                          <span className="text-xs text-[#665045]">({item.commenterEmail})</span>
                        )}
                        <span
                          className={`px-2 py-0.5 rounded border text-[11px] font-semibold ${STATUS_BADGE[item.status]}`}
                        >
                          {item.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#665045] mt-1">
                        On article:{' '}
                        <Link
                          to={`/admin/blogs/${encodeURIComponent(item.blogId)}`}
                          className="font-semibold text-[#701F27] hover:underline"
                        >
                          {item.blogTitle}
                        </Link>{' '}
                        · {formatBlogDate(item.createdAt)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {item.status !== 'APPROVED' && (
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => void handleApprove(item)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                        </button>
                      )}
                      {item.status !== 'REJECTED' && (
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => void handleReject(item)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 disabled:opacity-50 text-amber-900 text-xs font-semibold cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Reject
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => setDeleteTarget(item)}
                        aria-label="Delete comment"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-semibold cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  </div>

                  <p className="text-sm text-[#35251D] leading-relaxed bg-white border border-[#E5DDD0] rounded-lg p-3 whitespace-pre-line">
                    {item.comment}
                  </p>

                  {item.status === 'APPROVED' && item.approvedAt && (
                    <p className="text-[11px] text-emerald-800">
                      Approved on {formatBlogDate(item.approvedAt)}
                      {item.approvedBy?.fullName ? ` by ${item.approvedBy.fullName}` : ''}.
                    </p>
                  )}
                </article>
              ))}

              {meta.totalPages > 1 && (
                <div className="pt-4 border-t border-[#EFE6D8] flex items-center justify-between text-xs text-[#665045]">
                  <span className="tabular-nums">
                    Page {meta.page} of {meta.totalPages} ({meta.total} total)
                  </span>
                  <div className="flex gap-2">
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
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Comment"
        description="Are you sure you want to permanently remove this user comment?"
        confirmLabel="Delete"
        danger
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </>
  );
}
