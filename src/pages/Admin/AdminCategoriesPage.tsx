import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { FolderTree, ImageIcon, Pencil, Plus, Trash2, Upload, X, Search, Globe, Twitter, Hash } from 'lucide-react';
import type { PujaCategory } from '../../types';
import { Seo } from '../../components/common/Seo';
import { ConfirmModal } from '../../components/dashboard/ConfirmModal';
import { useDataStore } from '../../context/DataStoreContext';
import { useAppContext } from '../../context/AppContext';
import { IMAGES } from '../../data/images';
import { isSafeImageSrc, isValidSlug, slugifyText, validateProfileImage } from '../../utils/validation';

export function AdminCategoriesPage() {
  const { categories, pujas, addCategory, updateCategory, deleteCategory } = useDataStore();
  const { showToast } = useAppContext();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [sanskritName, setSanskritName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugEditedManually, setSlugEditedManually] = useState(false);
  const [shortDescription, setShortDescription] = useState('');
  const [keyDeities, setKeyDeities] = useState('');
  const [image, setImage] = useState('');
  const [imageName, setImageName] = useState('');
  const [formError, setFormError] = useState('');
  const [imageError, setImageError] = useState('');
  const [formOpen, setFormOpen] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<PujaCategory | null>(null);
  const [reassignToId, setReassignToId] = useState('');

  // SEO fields
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [canonicalUrl, setCanonicalUrl] = useState('');
  const [ogTitle, setOgTitle] = useState('');
  const [ogDescription, setOgDescription] = useState('');
  const [ogImageUrl, setOgImageUrl] = useState('');
  const [twitterTitle, setTwitterTitle] = useState('');
  const [twitterDescription, setTwitterDescription] = useState('');
  const [twitterImageUrl, setTwitterImageUrl] = useState('');
  const [focusKeyword, setFocusKeyword] = useState('');
  const [secondaryKeywords, setSecondaryKeywords] = useState('');
  const [schemaType, setSchemaType] = useState('CollectionPage');
  const [noIndex, setNoIndex] = useState(false);
  const [noFollow, setNoFollow] = useState(false);

  const pujaCountMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const cat of categories) {
      const catId = cat.id ?? `cat-${cat.slug}`;
      const count = pujas.filter((p) => p.categoryId === catId || p.category === cat.slug).length;
      map.set(catId, count);
    }
    return map;
  }, [categories, pujas]);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setSanskritName('');
    setSlug('');
    setSlugEditedManually(false);
    setShortDescription('');
    setKeyDeities('');
    setImage('');
    setImageName('');
    setMetaTitle('');
    setMetaDescription('');
    setCanonicalUrl('');
    setOgTitle('');
    setOgDescription('');
    setOgImageUrl('');
    setTwitterTitle('');
    setTwitterDescription('');
    setTwitterImageUrl('');
    setFocusKeyword('');
    setSecondaryKeywords('');
    setSchemaType('CollectionPage');
    setNoIndex(false);
    setNoFollow(false);
    setFormError('');
    setImageError('');
    setFormOpen(false);
  };

  const openAddForm = () => {
    resetForm();
    setFormOpen(true);
  };

  const openEditForm = (cat: PujaCategory) => {
    const seo = cat.seo || {};
    setEditingId(cat.id ?? `cat-${cat.slug}`);
    setName(cat.name);
    setSanskritName(cat.sanskritName);
    setSlug(cat.slug);
    setSlugEditedManually(true);
    setShortDescription(cat.shortDescription);
    setKeyDeities(cat.keyDeities);
    setImage(cat.image);
    setImageName('');
    setMetaTitle(seo.metaTitle || '');
    setMetaDescription(seo.metaDescription || '');
    setCanonicalUrl(seo.canonicalUrl || '');
    setOgTitle(seo.ogTitle || '');
    setOgDescription(seo.ogDescription || '');
    setOgImageUrl(seo.ogImageUrl || '');
    setTwitterTitle(seo.twitterTitle || '');
    setTwitterDescription(seo.twitterDescription || '');
    setTwitterImageUrl(seo.twitterImageUrl || '');
    setFocusKeyword(seo.focusKeyword || '');
    setSecondaryKeywords(Array.isArray(seo.secondaryKeywords) ? seo.secondaryKeywords.join(', ') : '');
    setSchemaType(seo.schemaType || 'CollectionPage');
    setNoIndex(seo.noIndex || false);
    setNoFollow(seo.noFollow || false);
    setFormError('');
    setImageError('');
    setFormOpen(true);
  };

  const handleNameChange = (value: string) => {
    setName(value);
    if (!slugEditedManually) {
      setSlug(slugifyText(value));
    }
  };

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    setImageError('');
    const file = e.target.files?.[0];
    if (!file) return;
    const validation = validateProfileImage(file);
    if (!validation.valid) {
      setImageError(validation.error ?? 'Invalid image file.');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!isSafeImageSrc(result)) {
        setImageError('Could not load image.');
        return;
      }
      setImage(result);
      setImageName(file.name);
    };
    reader.onerror = () => setImageError('Could not read the selected image file.');
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    const cleanName = name.trim();
    const cleanSlug = slugifyText(slug || cleanName);
    const cleanDesc = shortDescription.trim();

    if (!cleanName) {
      setFormError('Category name is required.');
      return;
    }
    if (!isValidSlug(cleanSlug)) {
      setFormError('Slug must use lowercase letters, numbers, and hyphens only.');
      return;
    }
    if (!cleanDesc) {
      setFormError('Description is required.');
      return;
    }

    const safeImg = image && isSafeImageSrc(image) ? image : IMAGES.heroTemple;

    const seoPayload = {
      metaTitle: metaTitle.trim(),
      metaDescription: metaDescription.trim(),
      canonicalUrl: canonicalUrl.trim(),
      ogTitle: ogTitle.trim(),
      ogDescription: ogDescription.trim(),
      ogImageUrl: ogImageUrl.trim(),
      twitterTitle: twitterTitle.trim(),
      twitterDescription: twitterDescription.trim(),
      twitterImageUrl: twitterImageUrl.trim(),
      focusKeyword: focusKeyword.trim(),
      secondaryKeywords: secondaryKeywords.split(',').map(k => k.trim()).filter(Boolean),
      schemaType,
      noIndex,
      noFollow,
    };

    if (editingId) {
      const res = await updateCategory(editingId, {
        name: cleanName,
        sanskritName: sanskritName.trim() || cleanName,
        slug: cleanSlug,
        shortDescription: cleanDesc,
        overview: cleanDesc,
        keyDeities: keyDeities.trim() || 'Lord Mahakaleshwar',
        image: safeImg,
        imageAlt: `${cleanName} rituals in Ujjain`,
        seo: seoPayload,
      });
      if (!res.ok) {
        setFormError(res.error ?? 'Could not update category.');
        return;
      }
      showToast({
        type: 'success',
        title: 'Category Updated',
        description: `${cleanName} has been updated across the catalog.`,
      });
      resetForm();
    } else {
      const created: PujaCategory = {
        id: `cat-${cleanSlug}-${Date.now().toString().slice(-4)}`,
        name: cleanName,
        sanskritName: sanskritName.trim() || cleanName,
        slug: cleanSlug,
        shortDescription: cleanDesc,
        overview: cleanDesc,
        keyDeities: keyDeities.trim() || 'Lord Mahakaleshwar',
        image: safeImg,
        imageAlt: `${cleanName} rituals in Ujjain`,
        iconKey: 'flame',
        seo: seoPayload,
      };
      const res = await addCategory(created);
      if (!res.ok) {
        setFormError(res.error ?? 'Could not create category.');
        return;
      }
      showToast({
        type: 'success',
        title: 'Category Created',
        description: `${cleanName} is now available in Puja Management and on the public site.`,
      });
      resetForm();
    }
  };

  const openDeleteModal = (cat: PujaCategory) => {
    setDeleteTarget(cat);
    const catId = cat.id ?? `cat-${cat.slug}`;
    const others = categories.filter((c) => (c.id ?? `cat-${c.slug}`) !== catId);
    setReassignToId(others[0]?.id ?? (others[0] ? `cat-${others[0].slug}` : ''));
  };

  const deleteTargetId = deleteTarget ? (deleteTarget.id ?? `cat-${deleteTarget.slug}`) : '';
  const deleteTargetCount = deleteTarget ? (pujaCountMap.get(deleteTargetId) ?? 0) : 0;
  const reassignOptions = categories.filter((c) => (c.id ?? `cat-${c.slug}`) !== deleteTargetId);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const catId = deleteTarget.id ?? `cat-${deleteTarget.slug}`;
    const associated = pujaCountMap.get(catId) ?? 0;

    if (associated > 0 && !reassignToId) {
      showToast({
        type: 'error',
        title: 'Cannot Delete Category',
        description: 'Select another category to reassign existing pujas first.',
      });
      return;
    }

    const res = await deleteCategory(catId, associated > 0 ? reassignToId : undefined);
    if (!res.ok) {
      showToast({
        type: 'error',
        title: 'Deletion Blocked',
        description: res.error ?? 'Could not delete this category.',
      });
      return;
    }

    showToast({
      type: 'info',
      title: 'Category Deleted',
      description:
        associated > 0
          ? `"${deleteTarget.name}" removed and ${associated} puja(s) reassigned safely.`
          : `"${deleteTarget.name}" has been deleted.`,
    });
    setDeleteTarget(null);
    setReassignToId('');
  };

  return (
    <>
      <Seo
        title="Category Management | Admin | Ujjain Puja"
        description="Create, edit, and manage dynamic puja categories for Ujjain Puja."
        path="/admin/categories"
      />

      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
              Category Management
            </h1>
            <p className="text-sm text-[#665045] mt-1 tabular-nums">
              {categories.length} dynamic categories synced with Puja Management & public catalog
            </p>
          </div>
          {!formOpen && (
            <button
              type="button"
              onClick={openAddForm}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-sm font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add Category
            </button>
          )}
        </div>

        {/* Add / Edit Form Card */}
        {formOpen && (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="bg-white border border-[#E5DDD0] rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#EFE6D8] pb-3">
              <h2 className="font-display text-xl font-semibold text-[#35251D]">
                {editingId ? 'Edit Category' : 'Add New Category'}
              </h2>
              <button
                type="button"
                onClick={resetForm}
                aria-label="Close form"
                className="p-1.5 rounded-lg hover:bg-[#FAF7F2] text-[#665045] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div
                role="alert"
                className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800"
              >
                {formError}
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cat-name" className="block text-xs font-medium text-[#35251D] mb-1">
                  Category Name <span className="text-rose-700">*</span>
                </label>
                <input
                  id="cat-name"
                  required
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="Vastu & Home Shanti"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                />
              </div>
              <div>
                <label htmlFor="cat-slug" className="block text-xs font-medium text-[#35251D] mb-1">
                  Category Slug <span className="text-rose-700">*</span>
                </label>
                <input
                  id="cat-slug"
                  required
                  value={slug}
                  onChange={(e) => {
                    setSlugEditedManually(true);
                    setSlug(e.target.value.toLowerCase().replace(/\s+/g, '-'));
                  }}
                  placeholder="vastu-home-shanti"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm font-mono"
                />
                <p className="text-[11px] text-[#665045] mt-1">
                  URL preview: /puja-categories/{slugifyText(slug || name) || 'your-slug'}
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cat-sanskrit" className="block text-xs font-medium text-[#35251D] mb-1">
                  Sanskrit / Hindi Name (Optional)
                </label>
                <input
                  id="cat-sanskrit"
                  value={sanskritName}
                  onChange={(e) => setSanskritName(e.target.value)}
                  placeholder="वास्तु शांति पूजा"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm font-devanagari"
                />
              </div>
              <div>
                <label htmlFor="cat-deities" className="block text-xs font-medium text-[#35251D] mb-1">
                  Primary Deities (Optional)
                </label>
                <input
                  id="cat-deities"
                  value={keyDeities}
                  onChange={(e) => setKeyDeities(e.target.value)}
                  placeholder="Vastu Purush, Lord Ganesha"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="cat-desc" className="block text-xs font-medium text-[#35251D] mb-1">
                Description <span className="text-rose-700">*</span>
              </label>
              <textarea
                id="cat-desc"
                rows={3}
                required
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="Describe the spiritual purpose and rituals grouped under this category..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
              />
            </div>

            <div>
              <label htmlFor="cat-image" className="block text-xs font-medium text-[#35251D] mb-2">
                Category Image (Optional)
              </label>
              <div className="flex flex-wrap items-center gap-4">
                <div className="w-24 h-16 rounded-lg overflow-hidden border border-[#E5DDD0] bg-[#FAF7F2] flex items-center justify-center shrink-0">
                  {image && isSafeImageSrc(image) ? (
                    <img src={image} alt="Category preview" className="w-full h-full object-cover" />
                  ) : (
                    <ImageIcon className="w-5 h-5 text-[#9B8575]" />
                  )}
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <label
                      htmlFor="cat-image"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] hover:bg-[#FBF2E4] text-xs font-semibold text-[#701F27] cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      {image ? 'Replace Image' : 'Upload Image'}
                    </label>
                    {image && (
                      <button
                        type="button"
                        onClick={() => {
                          setImage('');
                          setImageName('');
                        }}
                        className="text-xs text-[#665045] hover:text-rose-700 cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <input
                    id="cat-image"
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    onChange={handleImageChange}
                    className="sr-only"
                  />
                  <p className="text-[11px] text-[#665045]">
                    {imageName ? `Selected: ${imageName}` : 'JPG, JPEG, PNG, or WEBP (max 2 MB)'}
                  </p>
                  {imageError && <p className="text-xs text-rose-700">{imageError}</p>}
                </div>
              </div>
            </div>

            {/* SEO Settings */}
            <fieldset className="border border-[#E5DDD0] rounded-xl p-4 space-y-4 bg-[#FAF7F2]">
              <legend className="font-display text-sm font-semibold text-[#35251D] flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#E87516]" />
                SEO Settings (Optional)
              </legend>
              <p className="text-[11px] text-[#665045]">Leave blank to auto-generate from category name and description.</p>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cat-meta-title" className="block text-xs font-medium text-[#35251D] mb-1">
                    Meta Title
                  </label>
                  <input
                    id="cat-meta-title"
                    value={metaTitle}
                    onChange={(e) => setMetaTitle(e.target.value)}
                    placeholder="Auto: {name} in Ujjain"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-white text-sm"
                    maxLength={160}
                  />
                  <p className="text-[11px] text-[#665045] mt-1">Max 160 chars</p>
                </div>
                <div>
                  <label htmlFor="cat-canonical" className="block text-xs font-medium text-[#35251D] mb-1">
                    Canonical URL
                  </label>
                  <input
                    id="cat-canonical"
                    value={canonicalUrl}
                    onChange={(e) => setCanonicalUrl(e.target.value)}
                    placeholder="Auto: /puja-categories/{slug}"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-white text-sm font-mono"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="cat-meta-desc" className="block text-xs font-medium text-[#35251D] mb-1">
                  Meta Description
                </label>
                <textarea
                  id="cat-meta-desc"
                  rows={2}
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  placeholder="Auto: {shortDescription}"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-white text-sm"
                  maxLength={320}
                />
                <p className="text-[11px] text-[#665045] mt-1">Max 320 chars</p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cat-focus-kw" className="block text-xs font-medium text-[#35251D] mb-1">
                    Primary Focus Keyword
                  </label>
                  <input
                    id="cat-focus-kw"
                    value={focusKeyword}
                    onChange={(e) => setFocusKeyword(e.target.value)}
                    placeholder="e.g., vastu shanti puja ujjain"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-white text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="cat-secondary-kw" className="block text-xs font-medium text-[#35251D] mb-1">
                    Secondary Keywords (comma-separated)
                  </label>
                  <input
                    id="cat-secondary-kw"
                    value={secondaryKeywords}
                    onChange={(e) => setSecondaryKeywords(e.target.value)}
                    placeholder="vastu puja, home shanti, ujjain rituals"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-white text-sm"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4 pt-2 border-t border-[#E5DDD0]">
                <div>
                  <label htmlFor="cat-schema" className="block text-xs font-medium text-[#35251D] mb-1">
                    Schema Type
                  </label>
                  <select
                    id="cat-schema"
                    value={schemaType}
                    onChange={(e) => setSchemaType(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-white text-sm"
                  >
                    <option value="CollectionPage">CollectionPage</option>
                    <option value="ItemList">ItemList</option>
                    <option value="WebPage">WebPage</option>
                  </select>
                </div>
                <div className="flex items-end gap-4">
                  <label className="inline-flex items-center gap-2 cursor-pointer flex-1">
                    <input
                      type="checkbox"
                      checked={noIndex}
                      onChange={(e) => setNoIndex(e.target.checked)}
                      className="accent-[#701F27]"
                    />
                    <span className="text-xs text-[#35251D]">noindex</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer flex-1">
                    <input
                      type="checkbox"
                      checked={noFollow}
                      onChange={(e) => setNoFollow(e.target.checked)}
                      className="accent-[#701F27]"
                    />
                    <span className="text-xs text-[#35251D]">nofollow</span>
                  </label>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-[#E5DDD0]">
                <div>
                  <label htmlFor="cat-og-title" className="block text-xs font-medium text-[#35251D] mb-1 flex items-center gap-1">
                    <Search className="w-3 h-3" />
                    Open Graph Title
                  </label>
                  <input
                    id="cat-og-title"
                    value={ogTitle}
                    onChange={(e) => setOgTitle(e.target.value)}
                    placeholder="Auto: {metaTitle}"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-white text-sm"
                    maxLength={160}
                  />
                </div>
                <div>
                  <label htmlFor="cat-twitter-title" className="block text-xs font-medium text-[#35251D] mb-1 flex items-center gap-1">
                    <Twitter className="w-3 h-3" />
                    Twitter Title
                  </label>
                  <input
                    id="cat-twitter-title"
                    value={twitterTitle}
                    onChange={(e) => setTwitterTitle(e.target.value)}
                    placeholder="Auto: {metaTitle}"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-white text-sm"
                    maxLength={160}
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cat-og-desc" className="block text-xs font-medium text-[#35251D] mb-1 flex items-center gap-1">
                    <Search className="w-3 h-3" />
                    Open Graph Description
                  </label>
                  <textarea
                    id="cat-og-desc"
                    rows={2}
                    value={ogDescription}
                    onChange={(e) => setOgDescription(e.target.value)}
                    placeholder="Auto: {metaDescription}"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-white text-sm"
                    maxLength={320}
                  />
                </div>
                <div>
                  <label htmlFor="cat-twitter-desc" className="block text-xs font-medium text-[#35251D] mb-1 flex items-center gap-1">
                    <Twitter className="w-3 h-3" />
                    Twitter Description
                  </label>
                  <textarea
                    id="cat-twitter-desc"
                    rows={2}
                    value={twitterDescription}
                    onChange={(e) => setTwitterDescription(e.target.value)}
                    placeholder="Auto: {metaDescription}"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-white text-sm"
                    maxLength={320}
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cat-og-image" className="block text-xs font-medium text-[#35251D] mb-1 flex items-center gap-1">
                    <Search className="w-3 h-3" />
                    Open Graph Image URL
                  </label>
                  <input
                    id="cat-og-image"
                    value={ogImageUrl}
                    onChange={(e) => setOgImageUrl(e.target.value)}
                    placeholder="Auto: category image"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-white text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="cat-twitter-image" className="block text-xs font-medium text-[#35251D] mb-1 flex items-center gap-1">
                    <Twitter className="w-3 h-3" />
                    Twitter Image URL
                  </label>
                  <input
                    id="cat-twitter-image"
                    value={twitterImageUrl}
                    onChange={(e) => setTwitterImageUrl(e.target.value)}
                    placeholder="Auto: category image"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-white text-sm"
                  />
                </div>
              </div>
            </fieldset>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-sm font-semibold cursor-pointer"
              >
                {editingId ? 'Save Category' : 'Create Category'}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="px-5 py-2.5 rounded-lg border border-[#E5DDD0] text-sm font-medium text-[#35251D] hover:bg-[#FAF7F2] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Category Table */}
        <div className="bg-white border border-[#E5DDD0] rounded-2xl p-4 sm:p-5">
          {categories.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <FolderTree className="w-8 h-8 mx-auto text-[#D4A64A]" />
              <p className="text-sm text-[#665045]">No categories configured yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-[#EFE6D8] text-xs text-[#665045]">
                    <th className="py-2.5 pr-4 font-medium">Category</th>
                    <th className="py-2.5 pr-4 font-medium">Slug</th>
                    <th className="py-2.5 pr-4 font-medium">Description</th>
                    <th className="py-2.5 pr-4 font-medium text-center">Pujas</th>
                    <th className="py-2.5 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5EFE6]">
                  {categories.map((cat) => {
                    const catId = cat.id ?? `cat-${cat.slug}`;
                    const count = pujaCountMap.get(catId) ?? 0;
                    return (
                      <tr key={catId}>
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={isSafeImageSrc(cat.image) ? cat.image : IMAGES.heroTemple}
                              alt={cat.imageAlt}
                              className="w-12 h-9 rounded-lg object-cover border border-[#E5DDD0] shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="font-semibold text-[#35251D] truncate">{cat.name}</p>
                              <p className="text-xs text-[#665045] font-devanagari">
                                {cat.sanskritName}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 pr-4 text-xs font-mono text-[#701F27] whitespace-nowrap">
                          {cat.slug}
                        </td>
                        <td className="py-3 pr-4 text-xs text-[#665045] max-w-xs">
                          <p className="line-clamp-2">{cat.shortDescription}</p>
                        </td>
                        <td className="py-3 pr-4 text-center tabular-nums">
                          <span className="inline-flex px-2.5 py-0.5 rounded-md bg-[#FBF2E4] border border-[#E5DDD0] text-xs font-semibold text-[#701F27]">
                            {count}
                          </span>
                        </td>
                        <td className="py-3 text-right whitespace-nowrap space-x-2">
                          <button
                            type="button"
                            onClick={() => openEditForm(cat)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-xs font-medium text-[#35251D] hover:bg-[#FBF2E4] cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => openDeleteModal(cat)}
                            aria-label={`Delete ${cat.name}`}
                            className="inline-flex items-center px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-xs font-medium text-rose-800 hover:bg-rose-100 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Category"
        description={
          deleteTargetCount > 0
            ? `"${deleteTarget?.name ?? ''}" currently has ${deleteTargetCount} associated puja(s). To prevent broken catalog references, choose a target category to reassign them before deleting.`
            : `Are you sure you want to permanently delete "${deleteTarget?.name ?? ''}"?`
        }
        confirmLabel={deleteTargetCount > 0 ? 'Reassign & Delete' : 'Delete Category'}
        danger
        onClose={() => {
          setDeleteTarget(null);
          setReassignToId('');
        }}
        onConfirm={handleConfirmDelete}
      >
        {deleteTargetCount > 0 && (
          <div className="space-y-1.5">
            <label htmlFor="cat-reassign" className="block text-xs font-medium text-[#35251D]">
              Reassign {deleteTargetCount} puja(s) to:
            </label>
            {reassignOptions.length === 0 ? (
              <p className="text-xs text-rose-700">
                Create another category first so these pujas can be reassigned safely.
              </p>
            ) : (
              <select
                id="cat-reassign"
                value={reassignToId}
                onChange={(e) => setReassignToId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
              >
                {reassignOptions.map((c) => {
                  const id = c.id ?? `cat-${c.slug}`;
                  return (
                    <option key={id} value={id}>
                      {c.name}
                    </option>
                  );
                })}
              </select>
            )}
          </div>
        )}
      </ConfirmModal>
    </>
  );
}
