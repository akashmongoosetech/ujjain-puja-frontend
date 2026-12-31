import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ExternalLink,
  Film,
  Image as ImageIcon,
  Loader2,
  Pencil,
  Star,
  Trash2,
} from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { ConfirmModal } from '../../components/dashboard/ConfirmModal';
import { GalleryMediaPlayer } from '../../components/gallery/GalleryMediaPlayer';
import { useAppContext } from '../../context/AppContext';
import { galleryApi } from '../../services/galleryApi';
import { formatGalleryApiError, formatGalleryDate } from '../../utils/galleryHelpers';
import type { GalleryItemRecord } from '../../types/gallery';

export function AdminGalleryDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useAppContext();

  const [item, setItem] = useState<GalleryItemRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!id) return;
    if (!galleryApi.isEnabled()) {
      setError('Backend API is not connected (VITE_API_BASE_URL is not configured).');
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    galleryApi
      .getAdminItemById(id)
      .then((res) => {
        if (!cancelled) setItem(res.data ?? null);
      })
      .catch((err) => {
        if (!cancelled) setError(formatGalleryApiError(err, 'Unable to load gallery item.'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleDelete = async () => {
    if (!item) return;
    try {
      await galleryApi.deleteItem(item.id);
      showToast({
        type: 'info',
        title: 'Deleted',
        description: `"${item.title}" removed from gallery.`,
      });
      navigate('/admin/gallery');
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Delete Failed',
        description: formatGalleryApiError(err, 'Could not delete item.'),
      });
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center gap-3 text-[#665045]">
        <Loader2 className="w-6 h-6 animate-spin text-[#E87516]" />
        <p className="text-sm">Loading gallery item...</p>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-rose-700 mx-auto" />
        <h1 className="font-display text-2xl font-bold text-[#35251D]">Media Item Not Found</h1>
        <p className="text-sm text-[#665045]">{error || 'This gallery record does not exist.'}</p>
        <Link
          to="/admin/gallery"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#701F27] text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Gallery
        </Link>
      </div>
    );
  }

  return (
    <>
      <Seo
        title={`${item.title} | Gallery Details | Ujjain Puja`}
        description={item.description || item.title}
        path={`/admin/gallery/${item.id}`}
      />

      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Link
              to="/admin/gallery"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#701F27] hover:text-[#E87516] mb-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Gallery Management
            </Link>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
              {item.title}
            </h1>
            <div className="flex flex-wrap items-center gap-2 mt-2 text-xs">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-[#FBF2E4] border border-[#E5DDD0] text-[#701F27] font-semibold">
                {item.mediaType === 'VIDEO' ? <Film className="w-3 h-3" /> : <ImageIcon className="w-3 h-3" />}
                {item.mediaType}
                {item.videoProvider ? ` · ${item.videoProvider}` : ''}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded border font-semibold ${
                  item.isActive
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-stone-100 text-stone-700 border-stone-200'
                }`}
              >
                {item.isActive ? 'Active' : 'Inactive'}
              </span>
              {item.isFeatured && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-amber-50 border border-amber-300 text-amber-800 font-semibold">
                  <Star className="w-3 h-3 fill-amber-500" /> Featured
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-white text-xs font-semibold text-[#701F27] hover:bg-[#FAF7F2]"
            >
              <ExternalLink className="w-3.5 h-3.5" /> Open Source URL
            </a>
            <Link
              to={`/admin/gallery/${encodeURIComponent(item.id)}/edit`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-xs font-semibold"
            >
              <Pencil className="w-3.5 h-3.5" /> Edit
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
          <div className="xl:col-span-8 bg-white border border-[#E5DDD0] rounded-2xl overflow-hidden">
            <div className="aspect-[16/9] bg-black">
              <GalleryMediaPlayer
                mediaType={item.mediaType}
                url={item.url}
                embedUrl={item.embedUrl}
                videoProvider={item.videoProvider}
                thumbnailUrl={item.thumbnailUrl}
                title={item.title}
                altText={item.altText}
                interactive
                className="w-full h-full object-contain"
              />
            </div>
            {item.description && (
              <div className="p-5 border-t border-[#EFE6D8]">
                <h2 className="font-display text-lg font-semibold text-[#701F27] mb-1">Description</h2>
                <p className="text-sm text-[#35251D]/90 whitespace-pre-line leading-relaxed">
                  {item.description}
                </p>
              </div>
            )}
          </div>

          <aside className="xl:col-span-4 bg-white border border-[#E5DDD0] rounded-2xl p-5 space-y-3 text-xs">
            <h2 className="font-display text-lg font-semibold text-[#701F27]">Media Metadata</h2>
            <p><span className="text-[#665045]">Category:</span> <strong>{item.category?.name || '—'}</strong></p>
            <p><span className="text-[#665045]">Display Order:</span> <strong className="tabular-nums">{item.displayOrder}</strong></p>
            <p><span className="text-[#665045]">Alt Text:</span> {item.altText || '—'}</p>
            <p className="break-all"><span className="text-[#665045]">Media URL:</span> <span className="font-mono text-[11px]">{item.url}</span></p>
            {item.thumbnailUrl && (
              <p className="break-all"><span className="text-[#665045]">Thumbnail URL:</span> <span className="font-mono text-[11px]">{item.thumbnailUrl}</span></p>
            )}
            <p><span className="text-[#665045]">Created:</span> {formatGalleryDate(item.createdAt)}</p>
            <p><span className="text-[#665045]">Updated:</span> {formatGalleryDate(item.updatedAt)}</p>
          </aside>
        </div>
      </div>

      <ConfirmModal
        open={confirmDelete}
        title="Delete Gallery Item"
        description={`Are you sure you want to permanently remove "${item.title}"?`}
        confirmLabel="Delete Permanently"
        danger
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => void handleDelete()}
      />
    </>
  );
}
