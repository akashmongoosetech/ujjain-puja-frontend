import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Eye,
  Film,
  FolderKanban,
  Image as ImageIcon,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { ConfirmModal } from '../../components/dashboard/ConfirmModal';
import { GalleryMediaPlayer } from '../../components/gallery/GalleryMediaPlayer';
import { useAppContext } from '../../context/AppContext';
import { galleryApi } from '../../services/galleryApi';
import { formatGalleryApiError, formatGalleryDate } from '../../utils/galleryHelpers';
import type {
  GalleryCategoryRecord,
  GalleryItemRecord,
  GalleryMediaType,
  GalleryPaginationMeta,
  GallerySummary,
} from '../../types/gallery';

export function AdminGalleryPage() {
  const { showToast } = useAppContext();

  const [items, setItems] = useState<GalleryItemRecord[]>([]);
  const [categories, setCategories] = useState<GalleryCategoryRecord[]>([]);
  const [meta, setMeta] = useState<GalleryPaginationMeta>({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
  });
  const [summary, setSummary] = useState<GallerySummary>({
    totalItems: 0,
    images: 0,
    videos: 0,
    active: 0,
    inactive: 0,
    featured: 0,
  });

  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [mediaTypeFilter, setMediaTypeFilter] = useState<'ALL' | GalleryMediaType>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'true' | 'false'>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'order' | 'newest' | 'oldest'>('order');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [apiDisabled, setApiDisabled] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<GalleryItemRecord | null>(null);

  useEffect(() => {
    if (!galleryApi.isEnabled()) return;
    galleryApi
      .listAdminCategories()
      .then((res) => setCategories(res.data ?? []))
      .catch(() => setCategories([]));
  }, []);

  const fetchItems = useCallback(async () => {
    if (!galleryApi.isEnabled()) {
      setApiDisabled(true);
      setItems([]);
      setLoading(false);
      return;
    }
    setApiDisabled(false);
    setLoading(true);
    setError(null);
    try {
      const res = await galleryApi.listAdminItems({
        search: searchQuery || undefined,
        mediaType: mediaTypeFilter,
        isActive: statusFilter,
        category: categoryFilter,
        sort: sortBy,
        page,
        limit: 12,
      });
      setItems(res.data ?? []);
      if (res.meta) {
        setMeta(res.meta);
        if (res.meta.summary) setSummary(res.meta.summary);
      }
    } catch (err) {
      setError(formatGalleryApiError(err, 'Unable to load gallery items.'));
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, mediaTypeFilter, statusFilter, categoryFilter, sortBy, page]);

  useEffect(() => {
    void fetchItems();
  }, [fetchItems]);

  const handleToggleActive = async (item: GalleryItemRecord) => {
    setBusyId(item.id);
    try {
      const res = await galleryApi.updateItemStatus(item.id, !item.isActive);
      if (res.data) {
        setItems((prev) => prev.map((it) => (it.id === item.id ? res.data! : it)));
      }
      showToast({
        type: 'success',
        title: !item.isActive ? 'Media Activated' : 'Media Deactivated',
        description: `"${item.title}" is now ${!item.isActive ? 'visible publicly' : 'hidden from the public gallery'}.`,
      });
      void fetchItems();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Status Update Failed',
        description: formatGalleryApiError(err, 'Could not update active status.'),
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleFeatured = async (item: GalleryItemRecord) => {
    setBusyId(item.id);
    try {
      const res = await galleryApi.updateItemFeatured(item.id, !item.isFeatured);
      if (res.data) {
        setItems((prev) => prev.map((it) => (it.id === item.id ? res.data! : it)));
      }
      showToast({
        type: 'success',
        title: !item.isFeatured ? 'Marked Featured' : 'Removed Featured',
        description: `"${item.title}" updated.`,
      });
      void fetchItems();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Update Failed',
        description: formatGalleryApiError(err, 'Could not update featured state.'),
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleOrderBlur = async (item: GalleryItemRecord, rawValue: string) => {
    const parsed = Number.parseInt(rawValue, 10);
    if (!Number.isFinite(parsed) || parsed < 0 || parsed === item.displayOrder) return;
    setBusyId(item.id);
    try {
      await galleryApi.updateItemOrder(item.id, parsed);
      showToast({
        type: 'success',
        title: 'Order Saved',
        description: `Display order for "${item.title}" set to ${parsed}.`,
      });
      void fetchItems();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Order Update Failed',
        description: formatGalleryApiError(err, 'Could not update display order.'),
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    try {
      await galleryApi.deleteItem(deleteTarget.id);
      showToast({
        type: 'info',
        title: 'Gallery Item Deleted',
        description: `"${deleteTarget.title}" was deleted permanently.`,
      });
      setDeleteTarget(null);
      void fetchItems();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Delete Failed',
        description: formatGalleryApiError(err, 'Could not delete gallery item.'),
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <Seo
        title="Gallery Management | Admin | Ujjain Puja"
        description="Manage URL-only gallery images, videos, categories, active visibility, and display ordering."
        path="/admin/gallery"
      />

      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
              Gallery Management
            </h1>
            <p className="text-sm text-[#665045] mt-1">
              URL-only image and video management — paste external media URLs without uploading files.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/admin/gallery/categories"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-white hover:bg-[#FAF7F2] text-[#35251D] text-sm font-semibold"
            >
              <FolderKanban className="w-4 h-4 text-[#701F27]" />
              Categories
            </Link>
            <Link
              to="/admin/gallery/add"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-sm font-semibold"
            >
              <Plus className="w-4 h-4" /> Add Media URL
            </Link>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Total Items', value: summary.totalItems },
            { label: 'Images', value: summary.images },
            { label: 'Videos', value: summary.videos },
            { label: 'Active', value: summary.active },
            { label: 'Inactive', value: summary.inactive },
            { label: 'Featured', value: summary.featured },
          ].map((stat) => (
            <div key={stat.label} className="bg-white border border-[#E5DDD0] rounded-xl p-3.5">
              <p className="text-[11px] text-[#665045]">{stat.label}</p>
              <p className="font-display text-xl font-bold text-[#35251D] mt-0.5 tabular-nums">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* Search & Filters */}
        <div className="bg-white border border-[#E5DDD0] rounded-2xl p-4 flex flex-col xl:flex-row xl:items-center gap-3">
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
                placeholder="Search by title, description, or category..."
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
              aria-label="Filter by media type"
              value={mediaTypeFilter}
              onChange={(e) => {
                setPage(1);
                setMediaTypeFilter(e.target.value as 'ALL' | GalleryMediaType);
              }}
              className="px-3 py-2 rounded-lg border border-[#E5DDD0] bg-white text-xs font-medium text-[#35251D]"
            >
              <option value="ALL">All Types</option>
              <option value="IMAGE">Images</option>
              <option value="VIDEO">Videos</option>
            </select>

            <select
              aria-label="Filter by active status"
              value={statusFilter}
              onChange={(e) => {
                setPage(1);
                setStatusFilter(e.target.value as 'ALL' | 'true' | 'false');
              }}
              className="px-3 py-2 rounded-lg border border-[#E5DDD0] bg-white text-xs font-medium text-[#35251D]"
            >
              <option value="ALL">All Statuses</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>

            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => {
                setPage(1);
                setCategoryFilter(e.target.value);
              }}
              className="px-3 py-2 rounded-lg border border-[#E5DDD0] bg-white text-xs font-medium text-[#35251D]"
            >
              <option value="ALL">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}{cat.isActive ? '' : ' (Inactive)'}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort gallery items"
              value={sortBy}
              onChange={(e) => {
                setPage(1);
                setSortBy(e.target.value as 'order' | 'newest' | 'oldest');
              }}
              className="px-3 py-2 rounded-lg border border-[#E5DDD0] bg-white text-xs font-medium text-[#35251D]"
            >
              <option value="order">Sort: Display Order</option>
              <option value="newest">Sort: Newest First</option>
              <option value="oldest">Sort: Oldest First</option>
            </select>

            <button
              type="button"
              onClick={() => void fetchItems()}
              aria-label="Refresh gallery"
              className="p-2 rounded-lg border border-[#E5DDD0] bg-white hover:bg-[#FAF7F2] text-[#35251D] cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Listing Table */}
        <div className="bg-white border border-[#E5DDD0] rounded-2xl p-4 sm:p-5">
          {apiDisabled ? (
            <div className="py-12 px-4 text-center space-y-3">
              <AlertCircle className="w-10 h-10 text-[#E87516] mx-auto" />
              <h2 className="font-display text-xl font-semibold text-[#35251D]">
                Backend API Not Connected
              </h2>
              <p className="text-sm text-[#665045] max-w-lg mx-auto">
                Dynamic gallery management reads and writes directly to MongoDB through the Express
                backend. Set <code className="px-1.5 py-0.5 rounded bg-[#FBF2E4] text-xs font-mono">VITE_API_BASE_URL</code> and start the backend server to manage media URLs.
              </p>
            </div>
          ) : loading ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3 text-[#665045]">
              <Loader2 className="w-6 h-6 animate-spin text-[#E87516]" />
              <p className="text-sm">Loading gallery media...</p>
            </div>
          ) : error ? (
            <div className="py-12 px-4 text-center space-y-3">
              <AlertCircle className="w-9 h-9 text-rose-700 mx-auto" />
              <p className="text-sm font-medium text-rose-800 max-w-md mx-auto">{error}</p>
              <button
                type="button"
                onClick={() => void fetchItems()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#701F27] text-white text-xs font-semibold cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Retry
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-14 px-4 text-center space-y-3">
              <ImageIcon className="w-10 h-10 text-[#D4A64A] mx-auto" />
              <h2 className="font-display text-xl font-semibold text-[#35251D]">
                No gallery items found
              </h2>
              <p className="text-sm text-[#665045]">
                {searchQuery || mediaTypeFilter !== 'ALL' || statusFilter !== 'ALL' || categoryFilter !== 'ALL'
                  ? 'Try adjusting your search or filter selections.'
                  : 'Add your first image or video using an external URL.'}
              </p>
              <Link
                to="/admin/gallery/add"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-sm font-semibold"
              >
                <Plus className="w-4 h-4" /> Add Media URL
              </Link>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="border-b border-[#EFE6D8] text-xs text-[#665045]">
                      <th className="py-2.5 pr-4 font-medium">Media</th>
                      <th className="py-2.5 pr-4 font-medium">Type & Category</th>
                      <th className="py-2.5 pr-4 font-medium">Order</th>
                      <th className="py-2.5 pr-4 font-medium">Status</th>
                      <th className="py-2.5 pr-4 font-medium">Featured</th>
                      <th className="py-2.5 pr-4 font-medium">Dates</th>
                      <th className="py-2.5 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F5EFE6]">
                    {items.map((item) => (
                      <tr key={item.id} className="align-middle">
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-3 min-w-[240px]">
                            <div className="w-20 h-14 rounded-lg overflow-hidden border border-[#E5DDD0] shrink-0 bg-[#FAF7F2]">
                              <GalleryMediaPlayer
                                mediaType={item.mediaType}
                                url={item.url}
                                embedUrl={item.embedUrl}
                                videoProvider={item.videoProvider}
                                thumbnailUrl={item.thumbnailUrl}
                                title={item.title}
                                altText={item.altText}
                              />
                            </div>
                            <div className="min-w-0 max-w-[240px]">
                              <Link
                                to={`/admin/gallery/${encodeURIComponent(item.id)}`}
                                className="font-semibold text-[#35251D] hover:text-[#701F27] line-clamp-1"
                              >
                                {item.title}
                              </Link>
                              {item.description && (
                                <p className="text-[11px] text-[#665045] line-clamp-1">
                                  {item.description}
                                </p>
                              )}
                              <p className="text-[10px] font-mono text-[#8B7567] truncate">
                                {item.url}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="py-3 pr-4 text-xs whitespace-nowrap space-y-1">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] font-semibold ${
                              item.mediaType === 'VIDEO'
                                ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
                                : 'bg-[#FBF2E4] text-[#701F27] border-[#E5DDD0]'
                            }`}
                          >
                            {item.mediaType === 'VIDEO' ? (
                              <Film className="w-3 h-3" />
                            ) : (
                              <ImageIcon className="w-3 h-3" />
                            )}
                            {item.mediaType}
                            {item.videoProvider ? ` · ${item.videoProvider}` : ''}
                          </span>
                          <p className="text-[#35251D] font-medium">
                            {item.category?.name || 'Uncategorized'}
                          </p>
                        </td>

                        <td className="py-3 pr-4 whitespace-nowrap">
                          <input
                            type="number"
                            min={0}
                            aria-label={`Display order for ${item.title}`}
                            defaultValue={item.displayOrder}
                            disabled={busyId === item.id}
                            onBlur={(e) => void handleOrderBlur(item, e.target.value)}
                            className="w-16 px-2 py-1 rounded-md border border-[#E5DDD0] bg-[#FAF7F2] text-xs font-mono text-[#35251D] tabular-nums"
                          />
                        </td>

                        <td className="py-3 pr-4 whitespace-nowrap">
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => void handleToggleActive(item)}
                            className={`px-2.5 py-1 rounded-md border text-[11px] font-semibold cursor-pointer disabled:opacity-50 ${
                              item.isActive
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                                : 'bg-stone-100 text-stone-700 border-stone-200 hover:bg-stone-200'
                            }`}
                          >
                            {item.isActive ? 'Active' : 'Inactive'}
                          </button>
                        </td>

                        <td className="py-3 pr-4 whitespace-nowrap">
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => void handleToggleFeatured(item)}
                            aria-label={item.isFeatured ? 'Remove featured' : 'Mark featured'}
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md border text-[11px] font-semibold cursor-pointer disabled:opacity-50 ${
                              item.isFeatured
                                ? 'bg-amber-50 text-amber-800 border-amber-300'
                                : 'bg-white text-[#665045] border-[#E5DDD0] hover:bg-[#FAF7F2]'
                            }`}
                          >
                            <Star
                              className={`w-3 h-3 ${item.isFeatured ? 'fill-amber-500 text-amber-600' : ''}`}
                            />
                            {item.isFeatured ? 'Featured' : 'Standard'}
                          </button>
                        </td>

                        <td className="py-3 pr-4 text-[11px] text-[#665045] whitespace-nowrap tabular-nums">
                          <p>Created: {formatGalleryDate(item.createdAt)}</p>
                          <p>Updated: {formatGalleryDate(item.updatedAt)}</p>
                        </td>

                        <td className="py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <Link
                              to={`/admin/gallery/${encodeURIComponent(item.id)}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E5DDD0] bg-white text-xs font-medium text-[#701F27] hover:bg-[#FBF2E4]"
                            >
                              <Eye className="w-3.5 h-3.5" /> View
                            </Link>
                            <Link
                              to={`/admin/gallery/${encodeURIComponent(item.id)}/edit`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-xs font-medium text-[#35251D] hover:bg-[#FBF2E4]"
                            >
                              <Pencil className="w-3 h-3" /> Edit
                            </Link>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(item)}
                              aria-label={`Delete ${item.title}`}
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

              {meta.totalPages > 1 && (
                <div className="mt-5 pt-4 border-t border-[#EFE6D8] flex flex-wrap items-center justify-between gap-3 text-xs text-[#665045]">
                  <p className="tabular-nums">
                    Page {meta.page} of {meta.totalPages} ({meta.total} items)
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
        title="Delete Gallery Item"
        description={`Are you sure you want to permanently remove "${deleteTarget?.title ?? ''}" from the gallery?`}
        confirmLabel="Delete Permanently"
        danger
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </>
  );
}
