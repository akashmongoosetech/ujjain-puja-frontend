import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Film,
  Image as ImageIcon,
  Loader2,
  Save,
} from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { GalleryMediaPlayer } from '../../components/gallery/GalleryMediaPlayer';
import { useAppContext } from '../../context/AppContext';
import { galleryApi } from '../../services/galleryApi';
import {
  formatGalleryApiError,
  parseVideoUrl,
  validateImageUrl,
} from '../../utils/galleryHelpers';
import type { GalleryCategoryRecord, GalleryMediaType } from '../../types/gallery';

export function AdminGalleryFormPage() {
  const { id } = useParams<{ id?: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useAppContext();

  const [categories, setCategories] = useState<GalleryCategoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [categoriesWarning, setCategoriesWarning] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [mediaType, setMediaType] = useState<GalleryMediaType>('IMAGE');
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');
  const [altText, setAltText] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [category, setCategory] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [displayOrder, setDisplayOrder] = useState(0);

  useEffect(() => {
    if (!galleryApi.isEnabled()) {
      setLoading(false);
      if (isEditing) {
        setLoadError('Backend API is not connected (VITE_API_BASE_URL is not configured).');
      }
      return;
    }

    let cancelled = false;
    setLoading(true);
    setLoadError(null);

    const reqs: Promise<unknown>[] = [galleryApi.listAdminCategories()];
    if (isEditing && id) reqs.push(galleryApi.getAdminItemById(id));

    Promise.all(reqs)
      .then((results) => {
        if (cancelled) return;
        const catRes = results[0] as { data?: GalleryCategoryRecord[] };
        const cats = catRes.data ?? [];
        setCategories(cats);

        if (isEditing && id) {
          const itemRes = results[1] as {
            data?: {
              mediaType: GalleryMediaType;
              title: string;
              url: string;
              description: string;
              altText: string;
              thumbnailUrl: string;
              category?: { id: string };
              isActive: boolean;
              isFeatured: boolean;
              displayOrder: number;
            };
          };
          const item = itemRes.data;
          if (!item) {
            setLoadError('Gallery item not found.');
            return;
          }
          setMediaType(item.mediaType);
          setTitle(item.title);
          setUrl(item.url);
          setDescription(item.description || '');
          setAltText(item.altText || '');
          setThumbnailUrl(item.thumbnailUrl || '');
          setCategory(item.category?.id || '');
          setIsActive(Boolean(item.isActive));
          setIsFeatured(Boolean(item.isFeatured));
          setDisplayOrder(item.displayOrder ?? 0);
        } else {
          const firstActive = cats.find((c) => c.isActive);
          if (firstActive) setCategory(firstActive.id);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          const msg = formatGalleryApiError(err, 'Unable to load gallery form data.');
          if (isEditing) {
            setLoadError(msg);
          } else {
            setCategoriesWarning(msg);
          }
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, isEditing]);

  const urlValidation = useMemo(() => {
    const trimmed = url.trim();
    if (!trimmed) return null;
    if (mediaType === 'IMAGE') {
      const check = validateImageUrl(trimmed);
      return {
        valid: check.valid,
        message: check.valid ? 'Valid image URL — preview ready.' : check.reason || 'Invalid image URL.',
        provider: null as string | null,
        autoThumbnailUrl: '',
        embedUrl: '',
      };
    }
    const vCheck = parseVideoUrl(trimmed);
    return {
      valid: vCheck.supported,
      message: vCheck.supported
        ? `Detected ${vCheck.provider} video URL — safe player ready.`
        : vCheck.reason || 'Unsupported video URL.',
      provider: vCheck.provider,
      autoThumbnailUrl: vCheck.autoThumbnailUrl,
      embedUrl: vCheck.embedUrl,
    };
  }, [mediaType, url]);

  const thumbValidation = useMemo(() => {
    const trimmed = thumbnailUrl.trim();
    if (mediaType !== 'VIDEO' || !trimmed) return null;
    const check = validateImageUrl(trimmed);
    return { valid: check.valid, message: check.reason || 'Invalid thumbnail URL.' };
  }, [mediaType, thumbnailUrl]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!galleryApi.isEnabled()) {
      setFormError('Backend API is not connected. Configure VITE_API_BASE_URL to save gallery items to MongoDB.');
      return;
    }

    if (!title.trim()) {
      setFormError(`${mediaType === 'IMAGE' ? 'Image' : 'Video'} title is required.`);
      return;
    }
    if (!category) {
      setFormError('Please select a gallery category (create one first if none exist).');
      return;
    }
    if (!url.trim()) {
      setFormError(`Please enter a valid ${mediaType === 'IMAGE' ? 'Image' : 'Video'} URL.`);
      return;
    }
    if (urlValidation && !urlValidation.valid) {
      setFormError(urlValidation.message);
      return;
    }
    if (thumbValidation && !thumbValidation.valid) {
      setFormError(`Thumbnail URL: ${thumbValidation.message}`);
      return;
    }

    const payload = {
      mediaType,
      title: title.trim(),
      url: url.trim(),
      description: description.trim(),
      altText: altText.trim() || title.trim(),
      thumbnailUrl: mediaType === 'VIDEO' ? thumbnailUrl.trim() : '',
      category,
      isActive,
      isFeatured,
      displayOrder: Math.max(0, Number(displayOrder) || 0),
    };

    setSaving(true);
    try {
      if (isEditing && id) {
        await galleryApi.updateItem(id, payload);
        showToast({
          type: 'success',
          title: 'Gallery Updated',
          description: `"${payload.title}" updated in MongoDB.`,
        });
      } else {
        await galleryApi.createItem(payload);
        showToast({
          type: 'success',
          title: `${mediaType === 'IMAGE' ? 'Image' : 'Video'} Added`,
          description: `"${payload.title}" added to the gallery.`,
        });
      }
      navigate('/admin/gallery');
    } catch (err) {
      const msg = formatGalleryApiError(err, 'Failed to save gallery item.');
      setFormError(msg);
      showToast({ type: 'error', title: 'Save Failed', description: msg });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center gap-3 text-[#665045]">
        <Loader2 className="w-6 h-6 animate-spin text-[#E87516]" />
        <p className="text-sm">Loading gallery editor...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-rose-700 mx-auto" />
        <h1 className="font-display text-2xl font-bold text-[#35251D]">Unable to Open Gallery Form</h1>
        <p className="text-sm text-[#665045]">{loadError}</p>
        <Link
          to="/admin/gallery"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#701F27] text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Gallery
        </Link>
      </div>
    );
  }

  const inputCls =
    'w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2]/60 text-sm text-[#35251D] focus:outline-none focus:border-[#E87516] focus:bg-white';
  const labelCls = 'block text-xs font-semibold text-[#35251D] mb-1';
  const isImage = mediaType === 'IMAGE';

  return (
    <>
      <Seo
        title={`${isEditing ? 'Edit Gallery Item' : 'Add Gallery Media'} | Admin | Ujjain Puja`}
        description="Add or edit URL-only gallery images and videos with instant preview."
        path={isEditing && id ? `/admin/gallery/${id}/edit` : '/admin/gallery/add'}
      />

      <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-6 pb-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              to="/admin/gallery"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#701F27] hover:text-[#E87516] mb-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Gallery Management
            </Link>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
              {isEditing ? 'Edit Gallery Media' : 'Add Gallery Media (URL Only)'}
            </h1>
            <p className="text-xs text-[#665045] mt-1">
              No file uploads — paste an HTTPS image URL, YouTube link, YouTube Shorts link, Vimeo link, or direct MP4 URL.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <Link
              to="/admin/gallery"
              className="px-4 py-2.5 rounded-lg border border-[#E5DDD0] bg-white text-sm font-semibold text-[#35251D] hover:bg-[#FAF7F2]"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {isEditing ? 'Save Changes' : `Save ${isImage ? 'Image' : 'Video'}`}
            </button>
          </div>
        </div>

        {categoriesWarning && (
          <div role="status" className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center justify-between gap-3">
            <span className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
              <span>{categoriesWarning}</span>
            </span>
            <Link
              to="/admin/gallery/categories"
              className="shrink-0 font-semibold underline text-[#701F27] hover:text-[#E87516]"
            >
              Categories
            </Link>
          </div>
        )}

        {formError && (
          <div role="alert" className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{formError}</span>
          </div>
        )}

        <div className="grid xl:grid-cols-12 gap-6 items-start">
          {/* Left Form Column */}
          <div className="xl:col-span-7 space-y-6">
            {/* Media Type Selector */}
            <section className="bg-white border border-[#E5DDD0] rounded-2xl p-5 space-y-3">
              <p className={labelCls}>
                1. Media Type <span className="text-rose-700">*</span>
              </p>
              <div className="grid grid-cols-2 gap-3">
                {(['IMAGE', 'VIDEO'] as GalleryMediaType[]).map((type) => {
                  const active = mediaType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => {
                        setMediaType(type);
                        setFormError(null);
                      }}
                      className={`p-3 sm:p-4 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 sm:gap-3 ${
                        active
                          ? 'border-[#E87516] bg-[#FFF4E8] ring-2 ring-[#E87516]/20'
                          : 'border-[#E5DDD0] bg-[#FAF7F2]/50 hover:border-[#D4A64A]'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                          active ? 'bg-[#E87516] text-white' : 'bg-white border border-[#E5DDD0] text-[#701F27]'
                        }`}
                      >
                        {type === 'IMAGE' ? <ImageIcon className="w-5 h-5" /> : <Film className="w-5 h-5" />}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#35251D]">
                          {type === 'IMAGE' ? 'Image' : 'Video'}
                        </p>
                        <p className="text-[11px] text-[#665045]">
                          {type === 'IMAGE'
                            ? 'HTTP/HTTPS image URL'
                            : 'YouTube, Vimeo, or MP4 URL'}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Dynamic Media Fields */}
            <section className="bg-white border border-[#E5DDD0] rounded-2xl p-5 sm:p-6 space-y-4">
              <h2 className="font-display text-xl font-semibold text-[#701F27]">
                2. {isImage ? 'Image Details' : 'Video Details'}
              </h2>

              <div>
                <label htmlFor="gallery-title" className={labelCls}>
                  {isImage ? 'Image Title' : 'Video Title'} <span className="text-rose-700">*</span>
                </label>
                <input
                  id="gallery-title"
                  type="text"
                  required
                  maxLength={180}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={isImage ? 'e.g., Mahakaleshwar Temple Morning Aarti' : 'e.g., Evening Shipra River Aarti Highlight'}
                  className={inputCls}
                />
              </div>

              <div>
                <label htmlFor="gallery-url" className={labelCls}>
                  {isImage ? 'Image URL' : 'Video URL'} <span className="text-rose-700">*</span>
                </label>
                <input
                  id="gallery-url"
                  type="url"
                  required
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder={
                    isImage
                      ? 'https://ujjayini-pooja.sosapient.in/assets/images/hero_mahakaleshwar_ujjain.jpg'
                      : 'https://www.youtube.com/watch?v=... or https://vimeo.com/... or .mp4'
                  }
                  className={`${inputCls} font-mono text-xs`}
                />
                {urlValidation && (
                  <p
                    className={`mt-1.5 text-xs flex items-center gap-1.5 ${
                      urlValidation.valid ? 'text-emerald-800' : 'text-rose-700'
                    }`}
                  >
                    {urlValidation.valid ? (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    )}
                    {urlValidation.message}
                  </p>
                )}
              </div>

              {!isImage && (
                <div>
                  <label htmlFor="gallery-thumb" className={labelCls}>
                    Video Thumbnail URL (optional)
                  </label>
                  <input
                    id="gallery-thumb"
                    type="url"
                    value={thumbnailUrl}
                    onChange={(e) => setThumbnailUrl(e.target.value)}
                    placeholder="Leave blank to auto-use YouTube thumbnail when supported"
                    className={`${inputCls} font-mono text-xs`}
                  />
                  {thumbValidation && !thumbValidation.valid && (
                    <p className="mt-1 text-xs text-rose-700">{thumbValidation.message}</p>
                  )}
                </div>
              )}

              <div>
                <label htmlFor="gallery-desc" className={labelCls}>
                  {isImage ? 'Image Description' : 'Video Description'}
                </label>
                <textarea
                  id="gallery-desc"
                  rows={3}
                  maxLength={1200}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the ritual, temple location, or devotional significance..."
                  className={inputCls}
                />
              </div>

              <div>
                <label htmlFor="gallery-alt" className={labelCls}>
                  {isImage ? 'Image Alt Text' : 'Video Alt Text / Accessible Description'}
                </label>
                <input
                  id="gallery-alt"
                  type="text"
                  maxLength={260}
                  value={altText}
                  onChange={(e) => setAltText(e.target.value)}
                  placeholder={isImage ? 'Used directly in HTML alt attribute for accessibility & SEO' : 'Accessible description for screen readers'}
                  className={inputCls}
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label htmlFor="gallery-category" className="text-xs font-semibold text-[#35251D]">
                      Category <span className="text-rose-700">*</span>
                    </label>
                    <Link
                      to="/admin/gallery/categories"
                      className="text-[11px] font-medium text-[#701F27] hover:underline"
                    >
                      Manage categories
                    </Link>
                  </div>
                  <select
                    id="gallery-category"
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className={inputCls}
                  >
                    <option value="">Select category...</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}{cat.isActive ? '' : ' (Inactive)'}
                      </option>
                    ))}
                  </select>
                  {categories.length === 0 && galleryApi.isEnabled() && (
                    <p className="text-[11px] text-amber-800 mt-1">
                      No categories found yet. Create a category first in Gallery Categories.
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="gallery-order" className={labelCls}>Display Order</label>
                  <input
                    id="gallery-order"
                    type="number"
                    min={0}
                    max={100000}
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(Number(e.target.value))}
                    className={`${inputCls} tabular-nums`}
                  />
                  <p className="text-[11px] text-[#665045] mt-1">Lower numbers appear first publicly.</p>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3 pt-2">
                <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FAF7F2] border border-[#E5DDD0] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="mt-0.5 accent-[#E87516]"
                  />
                  <span className="text-xs">
                    <strong className="text-[#35251D] block">Active (Publicly Visible)</strong>
                    <span className="text-[#665045]">Inactive items remain hidden from the public Gallery.</span>
                  </span>
                </label>

                <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FAF7F2] border border-[#E5DDD0] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="mt-0.5 accent-[#E87516]"
                  />
                  <span className="text-xs">
                    <strong className="text-[#35251D] block">
                      Featured {isImage ? 'Image' : 'Video'}
                    </strong>
                    <span className="text-[#665045]">Highlights this item with a featured badge.</span>
                  </span>
                </label>
              </div>
            </section>
          </div>

          {/* Right Live Preview Column */}
          <div className="xl:col-span-5 space-y-5 xl:sticky xl:top-24">
            <section className="bg-white border border-[#E5DDD0] rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold text-[#701F27]">
                  Live {isImage ? 'Image' : 'Video'} Preview
                </h2>
                {!isImage && urlValidation?.provider && (
                  <span className="px-2 py-0.5 rounded bg-indigo-50 border border-indigo-200 text-[11px] font-semibold text-indigo-800">
                    {urlValidation.provider}
                  </span>
                )}
              </div>

              <div className="aspect-[16/10] rounded-xl overflow-hidden border border-[#E5DDD0] bg-[#FAF7F2]">
                {urlValidation?.valid ? (
                  <GalleryMediaPlayer
                    key={`${mediaType}-${url}-${thumbnailUrl}`}
                    mediaType={mediaType}
                    url={url.trim()}
                    embedUrl={urlValidation.embedUrl}
                    thumbnailUrl={thumbnailUrl.trim() || urlValidation.autoThumbnailUrl}
                    title={title || 'Preview'}
                    altText={altText || title || 'Media preview'}
                    interactive
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-[#8B7567] gap-2">
                    {isImage ? (
                      <ImageIcon className="w-9 h-9 text-[#D4A64A]" />
                    ) : (
                      <Film className="w-9 h-9 text-[#D4A64A]" />
                    )}
                    <p className="text-xs max-w-xs">
                      Paste a valid {isImage ? 'image URL' : 'YouTube, Vimeo, or MP4 URL'} to preview it here before saving.
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-1 text-xs">
                <p className="font-semibold text-[#35251D]">{title || 'Untitled Media Item'}</p>
                {description && <p className="text-[#665045] line-clamp-3">{description}</p>}
                <p className="text-[11px] text-[#8B7567]">
                  Stored as URL reference only — no files uploaded or saved locally.
                </p>
              </div>
            </section>
          </div>
        </div>
      </form>
    </>
  );
}
