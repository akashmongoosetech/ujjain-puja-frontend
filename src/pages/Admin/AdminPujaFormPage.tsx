import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, ImageIcon, Landmark, Sparkles, Upload, Video } from 'lucide-react';
import type { Puja, PujaModeConfig, TimeSlot } from '../../types';
import { Seo } from '../../components/common/Seo';
import { useDataStore } from '../../context/DataStoreContext';
import { useAppContext } from '../../context/AppContext';
import { buildStandardPackages } from '../../data/packages';
import { IMAGES } from '../../data/images';
import { DEFAULT_ONLINE_INSTRUCTIONS, getEffectiveModeConfig } from '../../utils/pujaMode';
import { isSafeImageSrc, isValidSlug, slugifyText, validateProfileImage } from '../../utils/validation';
import { seoApi } from '../../services/seoApi';

const ALL_TIME_SLOTS: TimeSlot[] = ['Morning', 'Afternoon', 'Evening'];

export function AdminPujaFormPage() {
  const { pujaId } = useParams<{ pujaId?: string }>();
  const { pujas, categories, addPuja, updatePuja } = useDataStore();
  const { showToast } = useAppContext();
  const navigate = useNavigate();

  const existing = pujaId ? pujas.find((p) => p.id === pujaId) : undefined;
  const isEdit = Boolean(existing);

  const initialCategory =
    categories.find(
      (c) => c.id === existing?.categoryId || c.slug === existing?.category
    ) ?? categories[0];

  const [name, setName] = useState(existing?.name ?? '');
  const [slug, setSlug] = useState(existing?.slug ?? '');
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(Boolean(existing?.slug));
  const [sanskritName, setSanskritName] = useState(existing?.sanskritName ?? '');
  const [categoryId, setCategoryId] = useState(
    initialCategory?.id ?? (initialCategory ? `cat-${initialCategory.slug}` : '')
  );
  const [startingPrice, setStartingPrice] = useState(existing?.startingPrice ?? 3100);
  const [duration, setDuration] = useState(existing?.duration ?? '2–3 Hours');
  const [location, setLocation] = useState(existing?.location ?? 'Ujjain Temple Pavilion');
  const [shortDescription, setShortDescription] = useState(existing?.shortDescription ?? '');
  const [significance, setSignificance] = useState(existing?.significance ?? '');
  const [image, setImage] = useState(existing?.image ?? '');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageName, setImageName] = useState('');
  const [formError, setFormError] = useState('');
  const [imageError, setImageError] = useState('');
  const [imageAlt, setImageAlt] = useState(existing?.imageAlt ?? '');
  const [seoMetaTitle, setSeoMetaTitle] = useState(existing?.seo?.metaTitle ?? '');
  const [seoMetaDescription, setSeoMetaDescription] = useState(existing?.seo?.metaDescription ?? '');
  const [seoFocusKeyword, setSeoFocusKeyword] = useState(existing?.seo?.focusKeyword ?? '');
  const [seoSecondaryKeywords, setSeoSecondaryKeywords] = useState(
    (existing?.seo?.secondaryKeywords ?? []).join(', ')
  );
  const [seoCanonicalUrl, setSeoCanonicalUrl] = useState(existing?.seo?.canonicalUrl ?? '');
  const [seoNoIndex, setSeoNoIndex] = useState(Boolean(existing?.seo?.noIndex));

  // AI SEO Generation State
  const [aiSeoLoading, setAiSeoLoading] = useState(false);
  const [aiSeoError, setAiSeoError] = useState('');

  const initialModeCfg: PujaModeConfig = existing
    ? getEffectiveModeConfig(existing)
    : {
        onlineEnabled: true,
        offlineEnabled: true,
        onlinePrice: 2400,
        offlinePrice: 3100,
        onlineCapacity: 15,
        offlineCapacity: 6,
        offlineLocation: 'Ujjain Temple Pavilion',
        onlineInstructions: DEFAULT_ONLINE_INSTRUCTIONS,
        availableTimeSlots: ['Morning', 'Afternoon', 'Evening'],
      };

  const [onlineEnabled, setOnlineEnabled] = useState(initialModeCfg.onlineEnabled);
  const [offlineEnabled, setOfflineEnabled] = useState(initialModeCfg.offlineEnabled);
  const [onlinePrice, setOnlinePrice] = useState(initialModeCfg.onlinePrice);
  const [offlinePrice, setOfflinePrice] = useState(initialModeCfg.offlinePrice);
  const [onlineCapacity, setOnlineCapacity] = useState(initialModeCfg.onlineCapacity);
  const [offlineCapacity, setOfflineCapacity] = useState(initialModeCfg.offlineCapacity);
  const [offlineLocation, setOfflineLocation] = useState(initialModeCfg.offlineLocation);
  const [onlineInstructions, setOnlineInstructions] = useState(initialModeCfg.onlineInstructions);
  const [availableTimeSlots, setAvailableTimeSlots] = useState<TimeSlot[]>(
    initialModeCfg.availableTimeSlots
  );

  const handleNameChange = (value: string) => {
    setName(value);
    if (!slugManuallyEdited) {
      setSlug(slugifyText(value));
    }
  };

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    setImageError('');
    setFormError('');
    const file = e.target.files?.[0];
    if (!file) return;
    const validation = validateProfileImage(file);
    if (!validation.valid) {
      setImageError(validation.error ?? 'Invalid feature image.');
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
      setImageFile(file);
    };
    reader.onerror = () => setImageError('Could not read the selected image file.');
    reader.readAsDataURL(file);
  };

  const toggleTimeSlot = (slot: TimeSlot) => {
    setAvailableTimeSlots((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot]
    );
  };

  const handleGenerateAiSeo = async () => {
    if (!name.trim() || !slug.trim()) return;
    setAiSeoLoading(true);
    setAiSeoError('');
    try {
      const selectedCat = categories.find((c) => (c.id ?? `cat-${c.slug}`) === categoryId);
      const res = await seoApi.generatePujaSeo({
        name: name.trim(),
        slug: slug.trim(),
        category: selectedCat?.name || '',
        shortDescription: shortDescription.trim(),
        significance: significance.trim(),
        location: location.trim(),
        packages: [
          { name: 'Standard', price: Number(onlinePrice) || 2400 },
          { name: 'Premium', price: Number(offlinePrice) || 3100 },
        ],
        faqs: [
          { question: 'Is puja samagri included?', answer: 'Yes, authentic samagri is arranged for standard and premium packages in Ujjain.' },
          { question: 'Can I book online?', answer: 'Yes, online puja booking is available with live video streaming.' },
        ],
      });
      if (res.data) {
        setSeoMetaTitle(res.data.metaTitle || '');
        setSeoMetaDescription(res.data.metaDescription || '');
        setSeoFocusKeyword(res.data.focusKeyword || '');
        setSeoSecondaryKeywords((res.data.secondaryKeywords || []).join(', '));
        setSeoCanonicalUrl(res.data.canonicalUrl || '');
      }
      showToast({
        type: 'success',
        title: 'AI SEO Generated',
        description: 'Review and adjust the generated SEO fields before saving.',
      });
    } catch (err) {
      setAiSeoError(err instanceof Error ? err.message : 'Failed to generate SEO. Please try again.');
    } finally {
      setAiSeoLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    const cleanName = name.trim();
    const cleanSlug = slugifyText(slug || cleanName);

    if (!cleanName) {
      setFormError('Puja name is required.');
      return;
    }
    if (!isValidSlug(cleanSlug)) {
      setFormError('Puja slug must contain lowercase letters, numbers, and hyphens only.');
      return;
    }

    const duplicateSlug = pujas.find(
      (p) => p.slug.toLowerCase() === cleanSlug.toLowerCase() && p.id !== existing?.id
    );
    if (duplicateSlug) {
      setFormError(`The slug "${cleanSlug}" is already used by "${duplicateSlug.name}". Please enter a unique slug.`);
      return;
    }

    const selectedCat = categories.find((c) => (c.id ?? `cat-${c.slug}`) === categoryId);
    if (!selectedCat) {
      setFormError('Please select a valid category.');
      return;
    }

    if (!shortDescription.trim()) {
      setFormError('Short description is required.');
      return;
    }

    const resolvedImage = image && isSafeImageSrc(image) ? image : (existing?.image ?? IMAGES.pujaSamagri);
    const priceNum = Math.max(500, Number(startingPrice) || 2100);
    const modeConfig: PujaModeConfig = {
      onlineEnabled,
      offlineEnabled,
      onlinePrice: Math.max(500, Number(onlinePrice) || priceNum),
      offlinePrice: Math.max(500, Number(offlinePrice) || priceNum),
      onlineCapacity: Math.max(1, Number(onlineCapacity) || 1),
      offlineCapacity: Math.max(1, Number(offlineCapacity) || 1),
      offlineLocation: offlineLocation.trim() || location.trim() || 'Ujjain Temple Pavilion',
      onlineInstructions: onlineInstructions.trim() || DEFAULT_ONLINE_INSTRUCTIONS,
      availableTimeSlots:
        availableTimeSlots.length > 0 ? availableTimeSlots : ['Morning', 'Afternoon', 'Evening'],
    };

    const seoPayload = {
      metaTitle: seoMetaTitle.trim(),
      metaDescription: seoMetaDescription.trim(),
      focusKeyword: seoFocusKeyword.trim(),
      secondaryKeywords: seoSecondaryKeywords
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
      canonicalUrl: seoCanonicalUrl.trim(),
      noIndex: seoNoIndex,
      schemaType: 'Service',
    };
    const resolvedImageAlt = imageAlt.trim() || `${cleanName} ritual arrangement in Ujjain`;

    if (isEdit && existing) {
      const result = await updatePuja(existing.id, {
        name: cleanName,
        slug: cleanSlug,
        sanskritName: sanskritName.trim() || existing.sanskritName,
        category: selectedCat.slug,
        categoryId: selectedCat.id ?? `cat-${selectedCat.slug}`,
        startingPrice: priceNum,
        duration: duration.trim(),
        location: location.trim(),
        shortDescription: shortDescription.trim(),
        significance: significance.trim() || existing.significance,
        image: resolvedImage,
        imageAlt: resolvedImageAlt,
        modeConfig,
        seo: seoPayload,
        isActive: true,
      }, imageFile ?? undefined);
      if (!result.ok) {
        setFormError(result.error || 'Could not update puja.');
        return;
      }
      showToast({
        type: 'success',
        title: 'Puja Updated',
        description: `${cleanName} changes are live across the site.`,
      });
      navigate('/admin/pujas');
      return;
    }
    const created: Puja = {
      id: cleanSlug || `puja-${Date.now()}`,
      slug: cleanSlug,
      name: cleanName,
      sanskritName: sanskritName.trim() || cleanName,
      category: selectedCat.slug,
      categoryId: selectedCat.id ?? `cat-${selectedCat.slug}`,
      shortDescription: shortDescription.trim(),
      intro: shortDescription.trim(),
      image: resolvedImage,
      imageAlt: resolvedImageAlt,
      startingPrice: priceNum,
      duration: duration.trim(),
      popularity: 75,
      location: location.trim(),
      recommendedDays: 'All auspicious days',
      muhuratNote: 'Best scheduled during morning abhijit or sunrise Muhurat.',
      about: [shortDescription.trim()],
      significance: significance.trim() || shortDescription.trim(),
      whyPerformed: ['Traditional Vedic observance performed in Ujjain.'],
      whoShouldConsider: ['Devotees seeking blessings, harmony, and spiritual grounding.'],
      traditionalBenefits: ['Mental peace, devotional clarity, and family well-being.'],
      vidhiSteps: [
        { title: 'Sankalp & Kalash Sthapan', detail: 'Invocation of deities with devotee gotra and name.' },
        { title: 'Mantra Jaap & Havan', detail: 'Vedic chanting and sacred fire offerings.' },
      ],
      samagri: ['Fresh flowers', 'Saffron & sandalwood', 'Pure ghee & havan samagri', 'Kalash & coconut'],
      includedInBooking: ['Experienced Vedic Pandit', 'Traditional Puja Samagri', 'Coordinator Support'],
      packages: buildStandardPackages(priceNum, duration.trim()),
      faqs: [
        {
          question: 'Is puja samagri included?',
          answer: 'Yes, authentic samagri is arranged for standard and premium packages in Ujjain.',
        },
      ],
      reviews: [],
      relatedSlugs: ['mangal-dosh-puja', 'rudrabhishek-puja'],
      modeConfig,
      seo: seoPayload,
    };
    const result = await addPuja(created, imageFile ?? undefined);
    if (!result.ok) {
      setFormError(result.error || 'Could not add puja.');
      return;
    }
    showToast({
      type: 'success',
      title: 'Puja Added',
      description: `${cleanName} is now available in the catalog.`,
    });
    navigate('/admin/pujas');
  };

  return (
    <>
      <Seo
        title={`${isEdit ? 'Edit' : 'Add'} Puja | Admin | Ujjain Puja`}
        description="Add or edit a sacred puja service in the Ujjain Puja catalog."
        path={isEdit && existing ? `/admin/pujas/${existing.id}/edit` : '/admin/pujas/add'}
      />

      <div className="max-w-4xl space-y-5">
        <Link
          to="/admin/pujas"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#701F27] hover:text-[#E87516]"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Pujas
        </Link>

        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
          {isEdit ? `Edit ${existing?.name}` : 'Add New Puja'}
        </h1>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-white border border-[#E5DDD0] rounded-2xl p-6 space-y-4"
        >
          {formError && (
            <div
              role="alert"
              className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800"
            >
              {formError}
            </div>
          )}

          {/* Feature Image Upload */}
          <div>
            <label htmlFor="puja-image" className="block text-xs font-medium text-[#35251D] mb-2">
              Feature Image
            </label>
            <div className="flex flex-wrap items-center gap-4">
              <div className="w-32 h-20 rounded-xl overflow-hidden border border-[#E5DDD0] bg-[#FAF7F2] flex items-center justify-center shrink-0">
                {image && isSafeImageSrc(image) ? (
                  <img
                    src={image}
                    alt={name || 'Puja feature preview'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ImageIcon className="w-6 h-6 text-[#9B8575]" />
                )}
              </div>
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <label
                    htmlFor="puja-image"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] hover:bg-[#FBF2E4] text-xs font-semibold text-[#701F27] cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    {image ? 'Replace Feature Image' : 'Upload Feature Image'}
                  </label>
                </div>
                <input
                  id="puja-image"
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  onChange={handleImageChange}
                  className="sr-only"
                />
                <p className="text-[11px] text-[#665045]">
                  {imageName
                    ? `Selected: ${imageName}`
                    : 'JPG, JPEG, PNG, or WEBP (max 2 MB). Defaults to sacred samagri image if omitted.'}
                </p>
                {imageError && <p className="text-xs text-rose-700">{imageError}</p>}
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="puja-name" className="block text-xs font-medium text-[#35251D] mb-1">
                Puja Name <span className="text-rose-700">*</span>
              </label>
              <input
                id="puja-name"
                required
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="Vastu Shanti Puja"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
              />
            </div>
            <div>
              <label htmlFor="puja-slug" className="block text-xs font-medium text-[#35251D] mb-1">
                Puja Slug <span className="text-rose-700">*</span>
              </label>
              <input
                id="puja-slug"
                required
                value={slug}
                onChange={(e) => {
                  setSlugManuallyEdited(true);
                  setSlug(e.target.value.toLowerCase().replace(/\s+/g, '-'));
                }}
                placeholder="vastu-shanti-puja"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm font-mono"
              />
              <p className="text-[11px] text-[#665045] mt-1">
                URL preview: /pujas/{slugifyText(slug || name) || 'your-puja-slug'}
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="puja-sanskrit" className="block text-xs font-medium text-[#35251D] mb-1">
                Sanskrit / Hindi Name
              </label>
              <input
                id="puja-sanskrit"
                value={sanskritName}
                onChange={(e) => setSanskritName(e.target.value)}
                placeholder="वास्तु शांति पूजा"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm font-devanagari"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="puja-cat" className="block text-xs font-medium text-[#35251D]">
                  Category <span className="text-rose-700">*</span>
                </label>
                <Link
                  to="/admin/categories"
                  className="text-[11px] font-semibold text-[#E87516] hover:text-[#701F27]"
                >
                  Manage Categories
                </Link>
              </div>
              <select
                id="puja-cat"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
              >
                {categories.map((c) => {
                  const id = c.id ?? `cat-${c.slug}`;
                  return (
                    <option key={id} value={id}>
                      {c.name}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="puja-price" className="block text-xs font-medium text-[#35251D] mb-1">
                Starting Price (INR)
              </label>
              <input
                id="puja-price"
                type="number"
                min={500}
                required
                value={startingPrice}
                onChange={(e) => setStartingPrice(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="puja-dur" className="block text-xs font-medium text-[#35251D] mb-1">
                Duration
              </label>
              <input
                id="puja-dur"
                required
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
              />
            </div>
            <div>
              <label htmlFor="puja-loc" className="block text-xs font-medium text-[#35251D] mb-1">
                Primary Ujjain Location
              </label>
              <input
                id="puja-loc"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="puja-desc" className="block text-xs font-medium text-[#35251D] mb-1">
              Short Description <span className="text-rose-700">*</span>
            </label>
            <textarea
              id="puja-desc"
              rows={3}
              required
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
            />
          </div>

          <div>
            <label htmlFor="puja-sig" className="block text-xs font-medium text-[#35251D] mb-1">
              Spiritual Significance
            </label>
            <textarea
              id="puja-sig"
              rows={3}
              value={significance}
              onChange={(e) => setSignificance(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
            />
          </div>

          {/* Puja Participation Options */}
          <div className="pt-4 border-t border-[#EFE6D8] space-y-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#35251D]">
                Puja Participation Options
              </h2>
              <p className="text-xs text-[#665045] mt-0.5">
                Configure whether devotees can book this puja Online, Offline, or both, along with mode pricing and daily slot limits.
              </p>
            </div>

            {!onlineEnabled && !offlineEnabled && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 flex items-start gap-2.5 text-xs text-amber-900">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Both modes are currently disabled. Devotees will see this puja as unavailable for booking until at least one mode is enabled.
                </span>
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              {/* Online Mode Card */}
              <div
                className={`rounded-xl border p-4 space-y-3 ${
                  onlineEnabled ? 'border-indigo-200 bg-indigo-50/40' : 'border-[#E5DDD0] bg-[#FAF7F2]'
                }`}
              >
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#35251D]">
                    <Video className="w-4 h-4 text-indigo-700" /> Online Puja
                  </span>
                  <input
                    type="checkbox"
                    checked={onlineEnabled}
                    onChange={(e) => setOnlineEnabled(e.target.checked)}
                    className="w-4 h-4 accent-indigo-700"
                  />
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="puja-on-price" className="block text-[11px] font-medium text-[#665045] mb-1">
                      Online Price (INR)
                    </label>
                    <input
                      id="puja-on-price"
                      type="number"
                      min={500}
                      disabled={!onlineEnabled}
                      value={onlinePrice}
                      onChange={(e) => setOnlinePrice(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg border border-[#E5DDD0] bg-white text-sm tabular-nums disabled:opacity-50"
                    />
                  </div>
                  <div>
                    <label htmlFor="puja-on-cap" className="block text-[11px] font-medium text-[#665045] mb-1">
                      Daily Capacity
                    </label>
                    <input
                      id="puja-on-cap"
                      type="number"
                      min={1}
                      max={100}
                      disabled={!onlineEnabled}
                      value={onlineCapacity}
                      onChange={(e) => setOnlineCapacity(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg border border-[#E5DDD0] bg-white text-sm tabular-nums disabled:opacity-50"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="puja-on-inst" className="block text-[11px] font-medium text-[#665045] mb-1">
                    Online Instructions
                  </label>
                  <textarea
                    id="puja-on-inst"
                    rows={2}
                    disabled={!onlineEnabled}
                    value={onlineInstructions}
                    onChange={(e) => setOnlineInstructions(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#E5DDD0] bg-white text-xs disabled:opacity-50"
                  />
                </div>
              </div>

              {/* Offline Mode Card */}
              <div
                className={`rounded-xl border p-4 space-y-3 ${
                  offlineEnabled ? 'border-[#E87516]/40 bg-[#FFF2E6]/50' : 'border-[#E5DDD0] bg-[#FAF7F2]'
                }`}
              >
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#35251D]">
                    <Landmark className="w-4 h-4 text-[#E87516]" /> Offline Puja
                  </span>
                  <input
                    type="checkbox"
                    checked={offlineEnabled}
                    onChange={(e) => setOfflineEnabled(e.target.checked)}
                    className="w-4 h-4 accent-[#E87516]"
                  />
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="puja-off-price" className="block text-[11px] font-medium text-[#665045] mb-1">
                      Offline Price (INR)
                    </label>
                    <input
                      id="puja-off-price"
                      type="number"
                      min={500}
                      disabled={!offlineEnabled}
                      value={offlinePrice}
                      onChange={(e) => setOfflinePrice(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg border border-[#E5DDD0] bg-white text-sm tabular-nums disabled:opacity-50"
                    />
                  </div>
                  <div>
                    <label htmlFor="puja-off-cap" className="block text-[11px] font-medium text-[#665045] mb-1">
                      Daily Capacity
                    </label>
                    <input
                      id="puja-off-cap"
                      type="number"
                      min={1}
                      max={100}
                      disabled={!offlineEnabled}
                      value={offlineCapacity}
                      onChange={(e) => setOfflineCapacity(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg border border-[#E5DDD0] bg-white text-sm tabular-nums disabled:opacity-50"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="puja-off-loc" className="block text-[11px] font-medium text-[#665045] mb-1">
                    Designated Temple / Venue
                  </label>
                  <input
                    id="puja-off-loc"
                    type="text"
                    disabled={!offlineEnabled}
                    value={offlineLocation}
                    onChange={(e) => setOfflineLocation(e.target.value)}
                    placeholder="Temple campus & gate details"
                    className="w-full px-3 py-2 rounded-lg border border-[#E5DDD0] bg-white text-xs disabled:opacity-50"
                  />
                </div>
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-[#35251D] mb-2">Available Time Slots</p>
              <div className="flex flex-wrap gap-2">
                {ALL_TIME_SLOTS.map((slot) => {
                  const checked = availableTimeSlots.includes(slot);
                  return (
                    <label
                      key={slot}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                        checked
                          ? 'bg-[#701F27] text-white border-[#701F27]'
                          : 'bg-[#FAF7F2] text-[#35251D] border-[#E5DDD0]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleTimeSlot(slot)}
                        className="sr-only"
                      />
                      {slot}
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          {/* SEO & Discovery Settings */}
          <div className="pt-4 border-t border-[#EFE6D8] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#35251D]">
                  SEO &amp; Search Visibility
                </h2>
                <p className="text-xs text-[#665045] mt-0.5">
                  Optional overrides. Safe defaults are automatically generated from the puja name and description if left blank.
                </p>
              </div>
              <button
                type="button"
                onClick={handleGenerateAiSeo}
                disabled={aiSeoLoading || !name.trim() || !slug.trim()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E87516] hover:bg-[#C8600D] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold cursor-pointer"
              >
                {aiSeoLoading ? (
                  <>
                    <svg className="w-3.5 h-3.5 animate-spin" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" fill="none"/><path className="opacity-75" d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round"/></svg>
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    Generate SEO with AI
                  </>
                )}
              </button>
            </div>

            {aiSeoError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-800">
                {aiSeoError}
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="puja-img-alt" className="block text-xs font-medium text-[#35251D] mb-1">
                  Image Alt Text
                </label>
                <input
                  id="puja-img-alt"
                  value={imageAlt}
                  onChange={(e) => setImageAlt(e.target.value)}
                  placeholder={`${name || 'Puja'} ritual arrangement in Ujjain`}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                />
              </div>
              <div>
                <label htmlFor="puja-seo-canonical" className="block text-xs font-medium text-[#35251D] mb-1">
                  Custom Canonical URL (optional)
                </label>
                <input
                  id="puja-seo-canonical"
                  value={seoCanonicalUrl}
                  onChange={(e) => setSeoCanonicalUrl(e.target.value)}
                  placeholder={`/pujas/${slug || 'your-puja-slug'}`}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="puja-seo-title" className="block text-xs font-medium text-[#35251D] mb-1">
                  Meta Title ({seoMetaTitle.length}/65 recommended)
                </label>
                <input
                  id="puja-seo-title"
                  maxLength={160}
                  value={seoMetaTitle}
                  onChange={(e) => setSeoMetaTitle(e.target.value)}
                  placeholder={`${name || 'Puja'} in Ujjain – Vidhi, Samagri & Booking`}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                />
              </div>
              <div>
                <label htmlFor="puja-seo-keyword" className="block text-xs font-medium text-[#35251D] mb-1">
                  Focus Keyword
                </label>
                <input
                  id="puja-seo-keyword"
                  maxLength={120}
                  value={seoFocusKeyword}
                  onChange={(e) => setSeoFocusKeyword(e.target.value)}
                  placeholder="e.g., Mangal Dosh Puja in Ujjain"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="puja-seo-desc" className="block text-xs font-medium text-[#35251D] mb-1">
                Meta Description ({seoMetaDescription.length}/160 recommended)
              </label>
              <textarea
                id="puja-seo-desc"
                rows={2}
                maxLength={320}
                value={seoMetaDescription}
                onChange={(e) => setSeoMetaDescription(e.target.value)}
                placeholder="Concise summary for Google search snippets..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4 items-center">
              <div>
                <label htmlFor="puja-seo-secondary" className="block text-xs font-medium text-[#35251D] mb-1">
                  Secondary Keywords (comma-separated)
                </label>
                <input
                  id="puja-seo-secondary"
                  value={seoSecondaryKeywords}
                  onChange={(e) => setSeoSecondaryKeywords(e.target.value)}
                  placeholder="ujjain vidhi, samagri, booking"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#35251D] pt-4 cursor-pointer">
                <input
                  type="checkbox"
                  checked={seoNoIndex}
                  onChange={(e) => setSeoNoIndex(e.target.checked)}
                  className="w-4 h-4 accent-[#701F27]"
                />
                Exclude from search indexing (noindex)
              </label>
            </div>
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-sm font-semibold cursor-pointer"
          >
            {isEdit ? 'Save Changes' : 'Create Puja'}
          </button>
        </form>
      </div>
    </>
  );
}
