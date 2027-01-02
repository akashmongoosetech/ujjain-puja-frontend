import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  FolderKanban,
  Hash,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  X,
  FileText,
  Globe,
} from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { useAppContext } from '../../context/AppContext';
import { galleryApi } from '../../services/galleryApi';
import {
  formatGalleryApiError,
  formatGalleryDate,
  generateGallerySlug,
  isValidGallerySlug,
} from '../../utils/galleryHelpers';
import type { GalleryCategoryRecord, GalleryCategorySeo } from '../../types/gallery';

export function AdminGalleryCategoriesPage() {
  const { showToast } = useAppContext();
  const [categories, setCategories] = useState<GalleryCategoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [apiDisabled, setApiDisabled] = useState(false);

  // Add / Edit Form
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugManual, setSlugManual] = useState(false);
  const [description, setDescription] = useState('');
  const [displayOrder, setDisplayOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // SEO Fields
  const [seo, setSeo] = useState<GalleryCategorySeo>({
    metaTitle: '',
    metaDescription: '',
    canonicalUrl: '',
    ogTitle: '',
    ogDescription: '',
    ogImageUrl: '',
    twitterTitle: '',
    twitterDescription: '',
    twitterImageUrl: '',
    focusKeyword: '',
    secondaryKeywords: [],
    schemaType: 'CollectionPage',
    noIndex: false,
    noFollow: false,
  });
  const [showSeo, setShowSeo] = useState(false);

  // Safe Delete + Reassign Modal
  const [deleteTarget, setDeleteTarget] = useState<GalleryCategoryRecord | null>(null);
  const [reassignTo, setReassignTo] = useState('');
  const [deleting, setDeleting] = useState(false);

  const fetchCategories = useCallback(async () => {
    if (!galleryApi.isEnabled()) {
      setApiDisabled(true);
      setLoading(false);
      return;
    }
    setApiDisabled(false);
    setLoading(true);
    setError(null);
    try {
      const res = await galleryApi.listAdminCategories();
      setCategories(res.data ?? []);
    } catch (err) {
      setError(formatGalleryApiError(err, 'Unable to load gallery categories.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchCategories();
  }, [fetchCategories]);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setSlug('');
    setSlugManual(false);
    setDescription('');
    setDisplayOrder(0);
    setIsActive(true);
    setFormError(null);
    setSeo({
      metaTitle: '',
      metaDescription: '',
      canonicalUrl: '',
      ogTitle: '',
      ogDescription: '',
      ogImageUrl: '',
      twitterTitle: '',
      twitterDescription: '',
      twitterImageUrl: '',
      focusKeyword: '',
      secondaryKeywords: [],
      schemaType: 'CollectionPage',
      noIndex: false,
      noFollow: false,
    });
    setShowSeo(false);
  };

  const startEdit = (cat: GalleryCategoryRecord) => {
    setEditingId(cat.id);
    setName(cat.name);
    setSlug(cat.slug);
    setSlugManual(true);
    setDescription(cat.description || '');
    setDisplayOrder(cat.displayOrder ?? 0);
    setIsActive(Boolean(cat.isActive));
    setFormError(null);
    if (cat.seo) {
      setSeo({
        metaTitle: cat.seo.metaTitle || '',
        metaDescription: cat.seo.metaDescription || '',
        canonicalUrl: cat.seo.canonicalUrl || '',
        ogTitle: cat.seo.ogTitle || '',
        ogDescription: cat.seo.ogDescription || '',
        ogImageUrl: cat.seo.ogImageUrl || '',
        twitterTitle: cat.seo.twitterTitle || '',
        twitterDescription: cat.seo.twitterDescription || '',
        twitterImageUrl: cat.seo.twitterImageUrl || '',
        focusKeyword: cat.seo.focusKeyword || '',
        secondaryKeywords: cat.seo.secondaryKeywords || [],
        schemaType: cat.seo.schemaType || 'CollectionPage',
        noIndex: cat.seo.noIndex || false,
        noFollow: cat.seo.noFollow || false,
      });
    } else {
      setSeo({
        metaTitle: '',
        metaDescription: '',
        canonicalUrl: '',
        ogTitle: '',
        ogDescription: '',
        ogImageUrl: '',
        twitterTitle: '',
        twitterDescription: '',
        twitterImageUrl: '',
        focusKeyword: '',
        secondaryKeywords: [],
        schemaType: 'CollectionPage',
        noIndex: false,
        noFollow: false,
      });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!galleryApi.isEnabled()) {
      setFormError('Backend API is not connected. Configure VITE_API_BASE_URL to save categories.');
      return;
    }

    const cleanName = name.trim();
    const cleanSlug = generateGallerySlug(slug || cleanName);
    if (!cleanName) {
      setFormError('Category name is required.');
      return;
    }
    if (!cleanSlug || !isValidGallerySlug(cleanSlug)) {
      setFormError('Please provide a valid lowercase slug (letters, numbers, hyphens).');
      return;
    }

    const payload = {
      name: cleanName,
      slug: cleanSlug,
      description: description.trim(),
      isActive,
      displayOrder: Math.max(0, Number(displayOrder) || 0),
      seo: {
        metaTitle: seo.metaTitle?.trim() || '',
        metaDescription: seo.metaDescription?.trim() || '',
        canonicalUrl: seo.canonicalUrl?.trim() || '',
        ogTitle: seo.ogTitle?.trim() || '',
        ogDescription: seo.ogDescription?.trim() || '',
        ogImageUrl: seo.ogImageUrl?.trim() || '',
        twitterTitle: seo.twitterTitle?.trim() || '',
        twitterDescription: seo.twitterDescription?.trim() || '',
        twitterImageUrl: seo.twitterImageUrl?.trim() || '',
        focusKeyword: seo.focusKeyword?.trim() || '',
        secondaryKeywords: seo.secondaryKeywords?.filter(k => k.trim()) || [],
        schemaType: seo.schemaType || 'CollectionPage',
        noIndex: seo.noIndex || false,
        noFollow: seo.noFollow || false,
      },
    };

    setSaving(true);
    try {
      if (editingId) {
        await galleryApi.updateCategory(editingId, payload);
        showToast({ type: 'success', title: 'Category Updated', description: `"${cleanName}" saved.` });
      } else {
        await galleryApi.createCategory(payload);
        showToast({ type: 'success', title: 'Category Created', description: `"${cleanName}" added.` });
      }
      resetForm();
      void fetchCategories();
    } catch (err) {
      setFormError(formatGalleryApiError(err, 'Failed to save category.'));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (cat: GalleryCategoryRecord) => {
    try {
      await galleryApi.updateCategoryStatus(cat.id, !cat.isActive);
      showToast({
        type: 'success',
        title: !cat.isActive ? 'Category Activated' : 'Category Deactivated',
        description: `"${cat.name}" updated.`,
      });
      void fetchCategories();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Status Update Failed',
        description: formatGalleryApiError(err, 'Could not update category status.'),
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    if ((deleteTarget.itemCount ?? 0) > 0 && !reassignTo) {
      showToast({
        type: 'error',
        title: 'Reassignment Required',
        description: 'Select a target category to move existing items before deleting.',
      });
      return;
    }
    setDeleting(true);
    try {
      await galleryApi.deleteCategory(
        deleteTarget.id,
        (deleteTarget.itemCount ?? 0) > 0 ? reassignTo : undefined
      );
      showToast({
        type: 'info',
        title: 'Category Deleted',
        description: `"${deleteTarget.name}" removed safely.`,
      });
      setDeleteTarget(null);
      setReassignTo('');
      void fetchCategories();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Delete Failed',
        description: formatGalleryApiError(err, 'Could not delete category.'),
      });
    } finally {
      setDeleting(false);
    }
  };

  const inputCls =
    'w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2]/60 text-sm text-[#35251D] focus:outline-none focus:border-[#E87516] focus:bg-white';
  const labelCls = 'block text-xs font-semibold text-[#35251D] mb-1';

  const otherCategories = deleteTarget
    ? categories.filter((c) => c.id !== deleteTarget.id)
    : [];

  return (
    <>
      <Seo
        title="Gallery Categories | Admin | Ujjain Puja"
        description="Manage dynamic gallery categories with unique slugs, active toggles, and safe reassignment on delete."
        path="/admin/gallery/categories"
      />

      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              to="/admin/gallery"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#701F27] hover:text-[#E87516] mb-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Gallery Management
            </Link>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
              Gallery Categories
            </h1>
            <p className="text-sm text-[#665045] mt-1">
              Categories power both the public Gallery filters and the Admin add/edit media dropdown.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void fetchCategories()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-white hover:bg-[#FAF7F2] text-xs font-semibold text-[#35251D] cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>

        <div className="grid xl:grid-cols-12 gap-6 items-start">
          {/* Add / Edit Form */}
          <form
            onSubmit={(e) => void handleSubmit(e)}
            noValidate
            className="xl:col-span-4 bg-white border border-[#E5DDD0] rounded-2xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-[#701F27] flex items-center gap-1.5">
                {editingId ? <Pencil className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {editingId ? 'Edit Category' : 'Add New Category'}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs text-[#665045] hover:text-[#35251D] underline cursor-pointer"
                >
                  Cancel edit
                </button>
              )}
            </div>

            {formError && (
              <div role="alert" className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
                {formError}
              </div>
            )}

            <div>
              <label htmlFor="gcat-name" className={labelCls}>
                Category Name <span className="text-rose-700">*</span>
              </label>
              <input
                id="gcat-name"
                type="text"
                required
                maxLength={100}
                value={name}
                onChange={(e) => {
                  const val = e.target.value;
                  setName(val);
                  if (!slugManual) setSlug(generateGallerySlug(val));
                }}
                placeholder="e.g., Temples, Sacred Ghats, Rituals"
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="gcat-slug" className={labelCls}>
                Slug <span className="text-rose-700">*</span>
              </label>
              <input
                id="gcat-slug"
                type="text"
                required
                maxLength={120}
                value={slug}
                onChange={(e) => {
                  setSlugManual(true);
                  setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-'));
                }}
                placeholder="sacred-ghats"
                className={`${inputCls} font-mono text-xs`}
              />
              <p className="text-[11px] text-[#665045] mt-1">
                Auto-generated from name until edited manually.
              </p>
            </div>

            <div>
              <label htmlFor="gcat-desc" className={labelCls}>Description</label>
              <textarea
                id="gcat-desc"
                rows={2}
                maxLength={400}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional short description..."
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="gcat-order" className={labelCls}>Display Order</label>
              <input
                id="gcat-order"
                type="number"
                min={0}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                className={`${inputCls} tabular-nums`}
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-[#35251D] cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="accent-[#E87516]"
              />
              Active (visible in public gallery filter pills)
            </label>

            <details className="group">
              <summary className="flex items-center gap-2 text-xs font-medium text-[#701F27] cursor-pointer">
                <FileText className="w-3.5 h-3.5" /> Advanced SEO Settings
              </summary>
              <div className="mt-4 space-y-3 pt-3 border-t border-[#E5DDD0]">
                <div>
                  <label htmlFor="gcat-meta-title" className={labelCls}>Meta Title</label>
                  <input
                    id="gcat-meta-title"
                    type="text"
                    maxLength={160}
                    value={seo.metaTitle}
                    onChange={(e) => setSeo({ ...seo, metaTitle: e.target.value })}
                    placeholder="Default: Category Name | Ujjain Puja"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="gcat-meta-desc" className={labelCls}>Meta Description</label>
                  <textarea
                    id="gcat-meta-desc"
                    rows={2}
                    maxLength={320}
                    value={seo.metaDescription}
                    onChange={(e) => setSeo({ ...seo, metaDescription: e.target.value })}
                    placeholder="Short description for search results..."
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="gcat-canonical" className={labelCls}>Canonical URL</label>
                  <input
                    id="gcat-canonical"
                    type="url"
                    value={seo.canonicalUrl}
                    onChange={(e) => setSeo({ ...seo, canonicalUrl: e.target.value })}
                    placeholder="https://ujjayini-pooja.sosapient.in/puja-categories/slug"
                    className={`${inputCls} font-mono text-xs`}
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="gcat-focus" className={labelCls}>Focus Keyword</label>
                    <input
                      id="gcat-focus"
                      type="text"
                      maxLength={120}
                      value={seo.focusKeyword}
                      onChange={(e) => setSeo({ ...seo, focusKeyword: e.target.value })}
                      placeholder="e.g., temple gallery Ujjain"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label htmlFor="gcat-schema" className={labelCls}>Schema Type</label>
                    <select
                      id="gcat-schema"
                      value={seo.schemaType}
                      onChange={(e) => setSeo({ ...seo, schemaType: e.target.value })}
                      className={inputCls}
                    >
                      <option value="CollectionPage">CollectionPage</option>
                      <option value="WebPage">WebPage</option>
                      <option value="ImageGallery">ImageGallery</option>
                    </select>
                  </div>
                </div>
                <details className="group">
                  <summary className="flex items-center gap-2 text-xs font-medium text-[#665045] cursor-pointer">
                    <Globe className="w-3.5 h-3.5" /> Open Graph &amp; Twitter
                  </summary>
                  <div className="mt-3 space-y-3 pt-3 border-t border-[#E5DDD0]">
                    <div>
                      <label htmlFor="gcat-og-title" className={labelCls}>OG Title</label>
                      <input
                        id="gcat-og-title"
                        type="text"
                        maxLength={160}
                        value={seo.ogTitle}
                        onChange={(e) => setSeo({ ...seo, ogTitle: e.target.value })}
                        placeholder="Same as Meta Title"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label htmlFor="gcat-og-desc" className={labelCls}>OG Description</label>
                      <textarea
                        id="gcat-og-desc"
                        rows={2}
                        maxLength={320}
                        value={seo.ogDescription}
                        onChange={(e) => setSeo({ ...seo, ogDescription: e.target.value })}
                        placeholder="Same as Meta Description"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label htmlFor="gcat-og-image" className={labelCls}>OG Image URL</label>
                      <input
                        id="gcat-og-image"
                        type="url"
                        value={seo.ogImageUrl}
                        onChange={(e) => setSeo({ ...seo, ogImageUrl: e.target.value })}
                        placeholder="Featured image for social shares"
                        className={`${inputCls} font-mono text-xs`}
                      />
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="gcat-tw-title" className={labelCls}>Twitter Title</label>
                        <input
                          id="gcat-tw-title"
                          type="text"
                          maxLength={160}
                          value={seo.twitterTitle}
                          onChange={(e) => setSeo({ ...seo, twitterTitle: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label htmlFor="gcat-tw-desc" className={labelCls}>Twitter Description</label>
                        <input
                          id="gcat-tw-desc"
                          type="text"
                          maxLength={320}
                          value={seo.twitterDescription}
                          onChange={(e) => setSeo({ ...seo, twitterDescription: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="gcat-tw-image" className={labelCls}>Twitter Image URL</label>
                      <input
                        id="gcat-tw-image"
                        type="url"
                        value={seo.twitterImageUrl}
                        onChange={(e) => setSeo({ ...seo, twitterImageUrl: e.target.value })}
                        className={`${inputCls} font-mono text-xs`}
                      />
                    </div>
                  </div>
                </details>
                <details className="group">
                  <summary className="flex items-center gap-2 text-xs font-medium text-[#665045] cursor-pointer">
                    <Hash className="w-3.5 h-3.5" /> Keywords &amp; Robots
                  </summary>
                  <div className="mt-3 space-y-3 pt-3 border-t border-[#E5DDD0]">
                    <div>
                      <label htmlFor="gcat-sec-keywords" className={labelCls}>Secondary Keywords (comma-separated)</label>
                      <input
                        id="gcat-sec-keywords"
                        type="text"
                        value={seo.secondaryKeywords?.join(', ') || ''}
                        onChange={(e) => setSeo({ ...seo, secondaryKeywords: e.target.value.split(',').map(k => k.trim()).filter(Boolean) })}
                        placeholder="ujjain temple photos, sacred ghats, rituals"
                        className={inputCls}
                      />
                    </div>
                    <div className="flex flex-wrap gap-6 text-xs">
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={seo.noIndex}
                          onChange={(e) => setSeo({ ...seo, noIndex: e.target.checked })}
                          className="accent-[#701F27]"
                        />
                        noindex
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={seo.noFollow}
                          onChange={(e) => setSeo({ ...seo, noFollow: e.target.checked })}
                          className="accent-[#701F27]"
                        />
                        nofollow
                      </label>
                    </div>
                  </div>
                </details>
              </div>
            </details>

            <button
              type="submit"
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {editingId ? 'Save Category' : 'Add Category'}
            </button>
          </form>

          {/* Category Listing Table */}
          <div className="xl:col-span-8 bg-white border border-[#E5DDD0] rounded-2xl p-4 sm:p-5">
            {apiDisabled ? (
              <div className="py-12 text-center space-y-2">
                <AlertCircle className="w-9 h-9 text-[#E87516] mx-auto" />
                <p className="text-sm font-semibold text-[#35251D]">Backend API Not Connected</p>
                <p className="text-xs text-[#665045]">
                  Connect the Express + MongoDB server (VITE_API_BASE_URL) to manage gallery categories.
                </p>
              </div>
            ) : loading ? (
              <div className="py-14 flex flex-col items-center gap-2 text-[#665045]">
                <Loader2 className="w-6 h-6 animate-spin text-[#E87516]" />
                <p className="text-sm">Loading categories...</p>
              </div>
            ) : error ? (
              <div className="py-12 text-center space-y-3">
                <AlertCircle className="w-9 h-9 text-rose-700 mx-auto" />
                <p className="text-sm text-rose-800 max-w-md mx-auto">{error}</p>
                <button
                  type="button"
                  onClick={() => void fetchCategories()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#701F27] text-white text-xs font-semibold cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Retry
                </button>
              </div>
            ) : categories.length === 0 ? (
              <div className="py-14 text-center space-y-2">
                <FolderKanban className="w-9 h-9 text-[#D4A64A] mx-auto" />
                <p className="font-display text-lg font-semibold text-[#35251D]">No categories yet</p>
                <p className="text-xs text-[#665045]">
                  Create your first category using the form to organize images and videos.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="border-b border-[#EFE6D8] text-xs text-[#665045]">
                      <th className="py-2.5 pr-4 font-medium">Category</th>
                      <th className="py-2.5 pr-4 font-medium">Items</th>
                      <th className="py-2.5 pr-4 font-medium">Order</th>
                      <th className="py-2.5 pr-4 font-medium">Status</th>
                      <th className="py-2.5 pr-4 font-medium">Updated</th>
                      <th className="py-2.5 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F5EFE6]">
                    {categories.map((cat) => (
                      <tr key={cat.id}>
                        <td className="py-3 pr-4">
                          <p className="font-semibold text-[#35251D]">{cat.name}</p>
                          <p className="text-[11px] font-mono text-[#665045]">{cat.slug}</p>
                          {cat.description && (
                            <p className="text-[11px] text-[#8B7567] line-clamp-1">{cat.description}</p>
                          )}
                        </td>
                        <td className="py-3 pr-4 text-xs font-semibold text-[#35251D] tabular-nums">
                          {cat.itemCount ?? 0}
                        </td>
                        <td className="py-3 pr-4 text-xs text-[#665045] tabular-nums">
                          {cat.displayOrder}
                        </td>
                        <td className="py-3 pr-4 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => void handleToggleStatus(cat)}
                            className={`px-2.5 py-1 rounded-md border text-[11px] font-semibold cursor-pointer ${
                              cat.isActive
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : 'bg-stone-100 text-stone-700 border-stone-200'
                            }`}
                          >
                            {cat.isActive ? 'Active' : 'Inactive'}
                          </button>
                        </td>
                        <td className="py-3 pr-4 text-[11px] text-[#665045] whitespace-nowrap">
                          {formatGalleryDate(cat.updatedAt)}
                        </td>
                        <td className="py-3 text-right whitespace-nowrap space-x-1.5">
                          <button
                            type="button"
                            onClick={() => startEdit(cat)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-xs font-medium text-[#35251D] hover:bg-[#FBF2E4] cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteTarget(cat);
                              setReassignTo(categories.find((c) => c.id !== cat.id)?.id || '');
                            }}
                            aria-label={`Delete ${cat.name}`}
                            className="inline-flex items-center p-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Safe Delete + Reassign Modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[90] bg-black/50 flex items-center justify-center p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="bg-white border border-[#E5DDD0] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <h2 className="font-display text-xl font-bold text-[#35251D]">
                Delete Gallery Category
              </h2>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="p-1 text-[#665045] hover:text-[#35251D] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {(deleteTarget.itemCount ?? 0) > 0 ? (
              <div className="space-y-3 text-sm text-[#35251D]">
                <p>
                  <strong>{deleteTarget.itemCount}</strong> gallery item(s) belong to{' '}
                  <strong>"{deleteTarget.name}"</strong>. Reassign them to another category before deleting:
                </p>
                {otherCategories.length === 0 ? (
                  <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3">
                    Create another category first before deleting this one so no media references break.
                  </p>
                ) : (
                  <select
                    value={reassignTo}
                    onChange={(e) => setReassignTo(e.target.value)}
                    className={inputCls}
                  >
                    <option value="">Select destination category...</option>
                    {otherCategories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            ) : (
              <p className="text-sm text-[#665045]">
                Are you sure you want to delete <strong>"{deleteTarget.name}"</strong>?
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg border border-[#E5DDD0] text-xs font-semibold text-[#35251D] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={
                  deleting ||
                  ((deleteTarget.itemCount ?? 0) > 0 && (otherCategories.length === 0 || !reassignTo))
                }
                onClick={() => void handleConfirmDelete()}
                className="px-4 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
              >
                {deleting ? 'Deleting...' : (deleteTarget.itemCount ?? 0) > 0 ? 'Reassign & Delete' : 'Delete Category'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
