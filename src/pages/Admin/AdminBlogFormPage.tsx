import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Eye,
  EyeOff,
  Globe,
  Loader2,
  Plus,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { SafeImage } from '../../components/common/SafeImage';
import { RichTextEditor } from '../../components/blog/RichTextEditor';
import { SafeRichContent } from '../../components/blog/SafeRichContent';
import { useAppContext } from '../../context/AppContext';
import { blogApi } from '../../services/blogApi';
import { seoApi } from '../../services/seoApi';
import { ApiClientError } from '../../services/apiClient';
import {
  emptyBlogSeo,
  generateBlogSlug,
  isSafeHttpOrRelativeUrl,
  isValidBlogSlug,
  parseCommaSeparatedList,
  resolveBlogSeo,
} from '../../utils/blogHelpers';
import type { BlogSection, BlogSeoSettings, BlogStatus } from '../../types/blog';

interface SectionDraft extends BlogSection {
  clientKey: string;
  previewOpen?: boolean;
}

function makeKey() {
  return `sec-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function AdminBlogFormPage() {
  const { id } = useParams<{ id?: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useAppContext();

  const [loading, setLoading] = useState(isEditing);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Basic Info
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('Vedic Knowledge');
  const [author, setAuthor] = useState('Ujjain Puja Editorial');

  // Featured Image
  const [featuredImage, setFeaturedImage] = useState('');
  const [featuredImageAltText, setFeaturedImageAltText] = useState('');

  // Tags & Publication
  const [tagsInput, setTagsInput] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [status, setStatus] = useState<BlogStatus>('DRAFT');
  const [publishedAt, setPublishedAt] = useState<string | null>(null);

  // Dynamic Sections
  const [sections, setSections] = useState<SectionDraft[]>([]);

  // SEO Settings
  const [seo, setSeo] = useState<BlogSeoSettings>(emptyBlogSeo());
  const [keywordsInput, setKeywordsInput] = useState('');

  // AI SEO Generation State
  const [aiSeoLoading, setAiSeoLoading] = useState(false);
  const [aiSeoError, setAiSeoError] = useState('');

  useEffect(() => {
    if (!isEditing || !id) return;
    if (!blogApi.isEnabled()) {
      setLoadError('Backend API is not connected (VITE_API_BASE_URL is not configured).');
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setLoadError(null);

    blogApi
      .getAdminBlogById(id)
      .then((res) => {
        if (cancelled) return;
        const b = res.data;
        if (!b) {
          setLoadError('Blog post not found.');
          return;
        }
        setTitle(b.title);
        setSlug(b.slug);
        setSlugManuallyEdited(true);
        setExcerpt(b.excerpt || '');
        setContent(b.content || '');
        setCategory(b.category || 'Vedic Knowledge');
        setAuthor(b.author || 'Ujjain Puja Editorial');
        setFeaturedImage(b.featuredImage || '');
        setFeaturedImageAltText(b.featuredImageAltText || '');
        setTagsInput((b.tags || []).join(', '));
        setIsFeatured(Boolean(b.isFeatured));
        setStatus(b.status);
        setPublishedAt(b.publishedAt);
        setSections(
          (b.sections || []).map((sec) => ({
            ...sec,
            clientKey: sec.id || makeKey(),
            previewOpen: false,
          }))
        );
        const s = b.seo || emptyBlogSeo();
        setSeo({
          metaTitle: s.metaTitle || '',
          metaDescription: s.metaDescription || '',
          canonicalUrl: s.canonicalUrl || '',
          ogTitle: s.ogTitle || '',
          ogDescription: s.ogDescription || '',
          ogImageUrl: s.ogImageUrl || '',
          twitterTitle: s.twitterTitle || '',
          twitterDescription: s.twitterDescription || '',
          twitterImageUrl: s.twitterImageUrl || '',
          keywords: s.keywords || [],
        });
        setKeywordsInput((s.keywords || []).join(', '));
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err instanceof Error ? err.message : 'Unable to load blog post.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, isEditing]);

  const handleTitleChange = (nextTitle: string) => {
    setTitle(nextTitle);
    if (!slugManuallyEdited) {
      setSlug(generateBlogSlug(nextTitle));
    }
  };

  const handleSlugChange = (nextSlug: string) => {
    setSlugManuallyEdited(true);
    setSlug(nextSlug.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-'));
  };

  const parsedTags = useMemo(() => parseCommaSeparatedList(tagsInput), [tagsInput]);
  const parsedKeywords = useMemo(() => parseCommaSeparatedList(keywordsInput), [keywordsInput]);

  const resolvedSeoPreview = useMemo(
    () =>
      resolveBlogSeo({
        title: title || 'Untitled Blog Post',
        slug: slug || 'your-blog-slug',
        excerpt: excerpt || 'Add an excerpt or meta description to preview how this article appears in search results.',
        featuredImage,
        seo: { ...seo, keywords: parsedKeywords },
      }),
    [title, slug, excerpt, featuredImage, seo, parsedKeywords]
  );

  // Dynamic Sections CRUD
  const addSection = () => {
    setSections((prev) => [
      ...prev,
      {
        clientKey: makeKey(),
        heading: '',
        content: '',
        imageUrl: '',
        imageAltText: '',
        previewOpen: false,
      },
    ]);
  };

  const updateSection = (clientKey: string, patch: Partial<SectionDraft>) => {
    setSections((prev) =>
      prev.map((sec) => (sec.clientKey === clientKey ? { ...sec, ...patch } : sec))
    );
  };

  const removeSection = (clientKey: string) => {
    setSections((prev) => prev.filter((sec) => sec.clientKey !== clientKey));
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    setSections((prev) => {
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(targetIndex, 0, item);
      return copy;
    });
  };

  const updateSeoField = (key: keyof Omit<BlogSeoSettings, 'keywords'>, value: string) => {
    setSeo((prev) => ({ ...prev, [key]: value }));
  };

  const handleGenerateAiSeo = async () => {
    if (!title.trim() || !slug.trim()) return;
    setAiSeoLoading(true);
    setAiSeoError('');
    try {
      const res = await seoApi.generateBlogSeo({
        title: title.trim(),
        slug: slug.trim(),
        excerpt: excerpt.trim(),
        content,
        category,
        tags: parsedTags,
        author,
      });
      if (res.data) {
        setSeo((prev) => ({
          ...prev,
          metaTitle: res.data.metaTitle || prev.metaTitle,
          metaDescription: res.data.metaDescription || prev.metaDescription,
          canonicalUrl: res.data.canonicalUrl || prev.canonicalUrl,
          ogTitle: res.data.ogTitle || prev.ogTitle,
          ogDescription: res.data.ogDescription || prev.ogDescription,
          ogImageUrl: res.data.ogImageUrl || prev.ogImageUrl,
          twitterTitle: res.data.twitterTitle || prev.twitterTitle,
          twitterDescription: res.data.twitterDescription || prev.twitterDescription,
          twitterImageUrl: res.data.twitterImageUrl || prev.twitterImageUrl,
        }));
        setKeywordsInput((res.data.secondaryKeywords || []).join(', '));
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!blogApi.isEnabled()) {
      setFormError('Backend API is not connected. Configure VITE_API_BASE_URL to save blogs to MongoDB.');
      return;
    }

    const cleanTitle = title.trim();
    const cleanSlug = generateBlogSlug(slug || cleanTitle);
    if (!cleanTitle) {
      setFormError('Blog title is required.');
      return;
    }
    if (!cleanSlug || !isValidBlogSlug(cleanSlug)) {
      setFormError('Please enter a valid URL slug (lowercase letters, numbers, and hyphens).');
      return;
    }
    if (featuredImage.trim() && !isSafeHttpOrRelativeUrl(featuredImage.trim())) {
      setFormError('Featured Image URL must start with https://, http://, or /.');
      return;
    }

    for (let i = 0; i < sections.length; i++) {
      const sec = sections[i];
      if (!sec.heading.trim()) {
        setFormError(`Section #${i + 1} requires a heading.`);
        return;
      }
      if (sec.imageUrl && sec.imageUrl.trim() && !isSafeHttpOrRelativeUrl(sec.imageUrl.trim())) {
        setFormError(`Section #${i + 1} image URL must start with https://, http://, or /.`);
        return;
      }
    }

    const optionalUrlChecks: Array<[string, string]> = [
      ['Canonical URL', seo.canonicalUrl],
      ['OG Image URL', seo.ogImageUrl],
      ['Twitter Image URL', seo.twitterImageUrl],
    ];
    for (const [label, url] of optionalUrlChecks) {
      if (url.trim() && !isSafeHttpOrRelativeUrl(url.trim())) {
        setFormError(`${label} must start with https://, http://, or /.`);
        return;
      }
    }

    const payload = {
      title: cleanTitle,
      slug: cleanSlug,
      excerpt: excerpt.trim(),
      content,
      sections: sections.map((sec) => ({
        heading: sec.heading.trim(),
        content: sec.content,
        imageUrl: (sec.imageUrl || '').trim(),
        imageAltText: (sec.imageAltText || '').trim(),
      })),
      featuredImage: featuredImage.trim(),
      featuredImageAltText: featuredImageAltText.trim(),
      tags: parsedTags,
      category: category.trim() || 'Vedic Knowledge',
      author: author.trim() || 'Ujjain Puja Editorial',
      isFeatured,
      status,
      seo: {
        metaTitle: seo.metaTitle.trim(),
        metaDescription: seo.metaDescription.trim(),
        canonicalUrl: seo.canonicalUrl.trim(),
        ogTitle: seo.ogTitle.trim(),
        ogDescription: seo.ogDescription.trim(),
        ogImageUrl: seo.ogImageUrl.trim(),
        twitterTitle: seo.twitterTitle.trim(),
        twitterDescription: seo.twitterDescription.trim(),
        twitterImageUrl: seo.twitterImageUrl.trim(),
        keywords: parsedKeywords,
      },
    };

    setSaving(true);
    try {
      if (isEditing && id) {
        await blogApi.updateBlog(id, payload);
        showToast({
          type: 'success',
          title: 'Blog Updated',
          description: `"${cleanTitle}" changes have been saved to MongoDB.`,
        });
      } else {
        await blogApi.createBlog(payload);
        showToast({
          type: 'success',
          title: 'Blog Created',
          description: `"${cleanTitle}" has been created successfully.`,
        });
      }
      navigate('/admin/blogs');
    } catch (err) {
      const msg =
        err instanceof ApiClientError
          ? err.message
          : 'Failed to save blog post. Please try again.';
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
        <p className="text-sm">Loading blog editor...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-rose-700 mx-auto" />
        <h1 className="font-display text-2xl font-bold text-[#35251D]">Unable to Open Blog Editor</h1>
        <p className="text-sm text-[#665045]">{loadError}</p>
        <Link
          to="/admin/blogs"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#701F27] text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Blogs
        </Link>
      </div>
    );
  }

  const inputCls =
    'w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2]/60 text-sm text-[#35251D] focus:outline-none focus:border-[#E87516] focus:bg-white';
  const labelCls = 'block text-xs font-semibold text-[#35251D] mb-1';

  return (
    <>
      <Seo
        title={`${isEditing ? 'Edit Blog' : 'Add Blog'} | Admin | Ujjain Puja`}
        description="Create or edit dynamic blog articles with custom sections, featured imagery, tags, and complete SEO settings."
        path={isEditing && id ? `/admin/blogs/${id}/edit` : '/admin/blogs/add'}
      />

      <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-6 pb-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              to="/admin/blogs"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#701F27] hover:text-[#E87516] mb-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Blog Management
            </Link>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
              {isEditing ? 'Edit Blog Post' : 'Create New Blog Post'}
            </h1>
          </div>
          <div className="flex items-center gap-2.5">
            <Link
              to="/admin/blogs"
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
              {isEditing ? 'Save Changes' : 'Create Blog'}
            </button>
          </div>
        </div>

        {formError && (
          <div role="alert" className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{formError}</span>
          </div>
        )}

        <div className="grid xl:grid-cols-12 gap-6 items-start">
          {/* Left Primary Column */}
          <div className="xl:col-span-8 space-y-6">
            {/* 1. Basic Blog Information */}
            <section className="bg-white border border-[#E5DDD0] rounded-2xl p-5 sm:p-6 space-y-4">
              <h2 className="font-display text-xl font-semibold text-[#701F27]">
                1. Basic Blog Information
              </h2>

              <div>
                <label htmlFor="blog-title" className={labelCls}>
                  Title <span className="text-rose-700">*</span>
                </label>
                <input
                  id="blog-title"
                  type="text"
                  required
                  maxLength={220}
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="e.g., Complete Guide to Mangal Dosh Puja in Ujjain"
                  className={inputCls}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="blog-slug" className="text-xs font-semibold text-[#35251D]">
                    URL Slug <span className="text-rose-700">*</span>
                  </label>
                  {slugManuallyEdited && (
                    <button
                      type="button"
                      onClick={() => {
                        setSlugManuallyEdited(false);
                        setSlug(generateBlogSlug(title));
                      }}
                      className="text-[11px] font-medium text-[#701F27] hover:underline cursor-pointer"
                    >
                      Auto-regenerate from title
                    </button>
                  )}
                </div>
                <div className="flex items-center rounded-lg border border-[#E5DDD0] bg-[#FAF7F2]/60 overflow-hidden focus-within:border-[#E87516]">
                  <span className="px-3 text-xs text-[#665045] bg-[#EFE6D8]/60 self-stretch flex items-center border-r border-[#E5DDD0]">
                    /blog/
                  </span>
                  <input
                    id="blog-slug"
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => handleSlugChange(e.target.value)}
                    placeholder="complete-guide-to-mangal-dosh-puja"
                    className="flex-1 px-3 py-2.5 text-sm font-mono text-[#35251D] bg-transparent focus:outline-none"
                  />
                </div>
                <p className="text-[11px] text-[#665045] mt-1">
                  Auto-generated from title until manually edited. Must be unique across all blogs.
                </p>
              </div>

              <div>
                <label htmlFor="blog-excerpt" className={labelCls}>
                  Excerpt / Short Summary
                </label>
                <textarea
                  id="blog-excerpt"
                  rows={3}
                  maxLength={600}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="Concise summary displayed on the blog listing page and used as SEO description fallback."
                  className={inputCls}
                />
                <p className="text-[11px] text-[#8B7567] mt-1 text-right tabular-nums">
                  {excerpt.length}/600
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="blog-category" className={labelCls}>Category</label>
                  <input
                    id="blog-category"
                    type="text"
                    maxLength={100}
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="Vedic Knowledge"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="blog-author" className={labelCls}>Author</label>
                  <input
                    id="blog-author"
                    type="text"
                    maxLength={120}
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="Ujjain Puja Editorial"
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="blog-content" className={labelCls}>
                  Main Blog Content (Rich Text)
                </label>
                <RichTextEditor
                  id="blog-content"
                  value={content}
                  onChange={setContent}
                  placeholder="Compose your complete article with headings, bold/italic text, lists, quotes, links, tables, and inline images..."
                />
                <p className="text-[11px] text-[#665045] mt-1.5">
                  HTML is strictly sanitized on save and before rendering to protect readers against XSS.
                </p>
              </div>
            </section>

            {/* 2. Dynamic Blog Sections */}
            <section className="bg-white border border-[#E5DDD0] rounded-2xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#701F27]">
                    2. Dynamic Content Sections
                  </h2>
                  <p className="text-xs text-[#665045] mt-0.5">
                    Add, reorder, preview, or remove unlimited custom sections stored in exact order.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addSection}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#701F27] hover:bg-[#5A181F] text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Section
                </button>
              </div>

              {sections.length === 0 ? (
                <div className="p-6 rounded-xl border border-dashed border-[#E5DDD0] bg-[#FAF7F2]/60 text-center text-xs text-[#665045]">
                  No custom sections yet. Click <strong>Add Section</strong> to build structured chapters with headings, rich content, and images.
                </div>
              ) : (
                <div className="space-y-4">
                  {sections.map((sec, idx) => (
                    <div
                      key={sec.clientKey}
                      className="rounded-xl border border-[#E5DDD0] bg-[#FAF7F2]/50 p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E5DDD0]">
                        <span className="text-xs font-bold text-[#701F27] uppercase tracking-wide">
                          Section #{idx + 1}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveSection(idx, -1)}
                            aria-label={`Move section ${idx + 1} up`}
                            className="p-1.5 rounded-md border border-[#E5DDD0] bg-white hover:bg-[#FBF2E4] disabled:opacity-35 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === sections.length - 1}
                            onClick={() => moveSection(idx, 1)}
                            aria-label={`Move section ${idx + 1} down`}
                            className="p-1.5 rounded-md border border-[#E5DDD0] bg-white hover:bg-[#FBF2E4] disabled:opacity-35 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => updateSection(sec.clientKey, { previewOpen: !sec.previewOpen })}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#E5DDD0] bg-white hover:bg-[#FBF2E4] text-xs font-medium text-[#35251D] cursor-pointer"
                          >
                            {sec.previewOpen ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                            {sec.previewOpen ? 'Hide Preview' : 'Preview'}
                          </button>
                          <button
                            type="button"
                            onClick={() => removeSection(sec.clientKey)}
                            aria-label={`Remove section ${idx + 1}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-rose-200 bg-rose-50 hover:bg-rose-100 text-xs font-medium text-rose-800 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Remove
                          </button>
                        </div>
                      </div>

                      {sec.previewOpen ? (
                        <div className="p-4 rounded-lg bg-white border border-[#E5DDD0] space-y-3">
                          <h3 className="font-display text-xl font-semibold text-[#701F27]">
                            {sec.heading || 'Untitled Section'}
                          </h3>
                          {sec.imageUrl && isSafeHttpOrRelativeUrl(sec.imageUrl) && (
                            <div className="rounded-xl overflow-hidden border border-[#E8D9C3] max-h-72">
                              <SafeImage
                                src={sec.imageUrl}
                                alt={sec.imageAltText || sec.heading}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          )}
                          <SafeRichContent html={sec.content} />
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <div>
                            <label className={labelCls}>
                              Section Heading <span className="text-rose-700">*</span>
                            </label>
                            <input
                              type="text"
                              value={sec.heading}
                              onChange={(e) => updateSection(sec.clientKey, { heading: e.target.value })}
                              placeholder="e.g., Benefits of Performing This Puja"
                              className={inputCls}
                            />
                          </div>

                          <div>
                            <label className={labelCls}>Section Content</label>
                            <RichTextEditor
                              value={sec.content}
                              onChange={(html) => updateSection(sec.clientKey, { content: html })}
                              minHeightClass="min-h-[160px]"
                              placeholder="Write formatted section content..."
                            />
                          </div>

                          <div className="grid sm:grid-cols-2 gap-3">
                            <div>
                              <label className={labelCls}>Image URL (optional)</label>
                              <input
                                type="url"
                                value={sec.imageUrl || ''}
                                onChange={(e) => updateSection(sec.clientKey, { imageUrl: e.target.value })}
                                placeholder="https://ujjayini-pooja.sosapient.in/assets/images/hero_mahakaleshwar_ujjain.jpg"
                                className={inputCls}
                              />
                            </div>
                            <div>
                              <label className={labelCls}>Image Alt Text</label>
                              <input
                                type="text"
                                value={sec.imageAltText || ''}
                                onChange={(e) => updateSection(sec.clientKey, { imageAltText: e.target.value })}
                                placeholder="Describe the section image"
                                className={inputCls}
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* 3. Dedicated SEO Settings */}
            <section className="bg-white border border-[#E5DDD0] rounded-2xl p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <Globe className="w-5 h-5 text-[#E87516] mt-0.5 shrink-0" />
                  <div>
                    <h2 className="font-display text-xl font-semibold text-[#701F27]">
                      3. SEO Settings (Dynamic Metadata)
                    </h2>
                    <p className="text-xs text-[#665045] mt-0.5">
                      Leave any field blank to automatically apply smart fallbacks from the blog title, excerpt, featured image, and public URL.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleGenerateAiSeo}
                  disabled={aiSeoLoading || !title.trim() || !slug.trim()}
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

              {/* Search Snippet Preview */}
              <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E5DDD0] space-y-1">
                <p className="text-[11px] font-semibold text-[#665045] uppercase tracking-wider mb-1">
                  Search Result Preview
                </p>
                <p className="text-xs text-emerald-800 truncate">{resolvedSeoPreview.canonicalUrl}</p>
                <p className="text-base font-medium text-[#1a0dab] truncate">{resolvedSeoPreview.metaTitle}</p>
                <p className="text-xs text-[#4d5156] line-clamp-2">{resolvedSeoPreview.metaDescription}</p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="seo-meta-title" className={labelCls}>Meta Title</label>
                  <input
                    id="seo-meta-title"
                    type="text"
                    maxLength={160}
                    value={seo.metaTitle}
                    onChange={(e) => updateSeoField('metaTitle', e.target.value)}
                    placeholder={`Fallback: ${title || 'Blog Title'}`}
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="seo-meta-desc" className={labelCls}>Meta Description</label>
                  <textarea
                    id="seo-meta-desc"
                    rows={2}
                    maxLength={320}
                    value={seo.metaDescription}
                    onChange={(e) => updateSeoField('metaDescription', e.target.value)}
                    placeholder="Fallback: Blog excerpt"
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="seo-canonical" className={labelCls}>Canonical URL</label>
                  <input
                    id="seo-canonical"
                    type="url"
                    value={seo.canonicalUrl}
                    onChange={(e) => updateSeoField('canonicalUrl', e.target.value)}
                    placeholder={`Fallback: /blog/${slug || 'your-slug'}`}
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="seo-keywords" className={labelCls}>SEO Keywords (comma-separated)</label>
                  <input
                    id="seo-keywords"
                    type="text"
                    value={keywordsInput}
                    onChange={(e) => setKeywordsInput(e.target.value)}
                    placeholder="Puja in Ujjain, Online Puja Booking, Hindu Rituals"
                    className={inputCls}
                  />
                  {parsedKeywords.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {parsedKeywords.map((kw) => (
                        <span key={kw} className="px-2 py-0.5 rounded bg-[#FBF2E4] border border-[#E5DDD0] text-[11px] text-[#701F27]">
                          {kw}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Open Graph */}
                <div className="sm:col-span-2 pt-3 border-t border-[#EFE6D8]">
                  <p className="text-xs font-bold text-[#701F27] uppercase tracking-wide mb-3">
                    Open Graph (Facebook / LinkedIn / WhatsApp)
                  </p>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="seo-og-title" className={labelCls}>OG Title</label>
                      <input
                        id="seo-og-title"
                        type="text"
                        maxLength={160}
                        value={seo.ogTitle}
                        onChange={(e) => updateSeoField('ogTitle', e.target.value)}
                        placeholder="Fallback: Meta Title"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label htmlFor="seo-og-image" className={labelCls}>OG Image URL</label>
                      <input
                        id="seo-og-image"
                        type="url"
                        value={seo.ogImageUrl}
                        onChange={(e) => updateSeoField('ogImageUrl', e.target.value)}
                        placeholder="Fallback: Featured Image URL"
                        className={inputCls}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="seo-og-desc" className={labelCls}>OG Description</label>
                      <textarea
                        id="seo-og-desc"
                        rows={2}
                        maxLength={320}
                        value={seo.ogDescription}
                        onChange={(e) => updateSeoField('ogDescription', e.target.value)}
                        placeholder="Fallback: Meta Description"
                        className={inputCls}
                      />
                    </div>
                  </div>
                </div>

                {/* Twitter Card */}
                <div className="sm:col-span-2 pt-3 border-t border-[#EFE6D8]">
                  <p className="text-xs font-bold text-[#701F27] uppercase tracking-wide mb-3">
                    Twitter Card Metadata
                  </p>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="seo-tw-title" className={labelCls}>Twitter Title</label>
                      <input
                        id="seo-tw-title"
                        type="text"
                        maxLength={160}
                        value={seo.twitterTitle}
                        onChange={(e) => updateSeoField('twitterTitle', e.target.value)}
                        placeholder="Fallback: Meta Title"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label htmlFor="seo-tw-image" className={labelCls}>Twitter Image URL</label>
                      <input
                        id="seo-tw-image"
                        type="url"
                        value={seo.twitterImageUrl}
                        onChange={(e) => updateSeoField('twitterImageUrl', e.target.value)}
                        placeholder="Fallback: OG Image or Featured Image"
                        className={inputCls}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="seo-tw-desc" className={labelCls}>Twitter Description</label>
                      <textarea
                        id="seo-tw-desc"
                        rows={2}
                        maxLength={320}
                        value={seo.twitterDescription}
                        onChange={(e) => updateSeoField('twitterDescription', e.target.value)}
                        placeholder="Fallback: Meta Description"
                        className={inputCls}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Right Sidebar Settings Column */}
          <div className="xl:col-span-4 space-y-6 xl:sticky xl:top-24">
            {/* Publication Settings */}
            <section className="bg-white border border-[#E5DDD0] rounded-2xl p-5 space-y-4">
              <h2 className="font-display text-lg font-semibold text-[#701F27]">
                Publication Settings
              </h2>

              <div>
                <label htmlFor="blog-status" className={labelCls}>Status</label>
                <select
                  id="blog-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as BlogStatus)}
                  className={inputCls}
                >
                  <option value="DRAFT">Draft (Hidden from public)</option>
                  <option value="PUBLISHED">Published (Visible publicly)</option>
                  <option value="UNPUBLISHED">Unpublished (Hidden from public)</option>
                </select>
              </div>

              <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FAF7F2] border border-[#E5DDD0] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="mt-0.5 accent-[#E87516]"
                />
                <span className="text-xs">
                  <strong className="text-[#35251D] block">Featured Post</strong>
                  <span className="text-[#665045]">
                    Highlights this article in the featured blog section.
                  </span>
                </span>
              </label>

              {publishedAt && (
                <p className="text-[11px] text-[#665045]">
                  Original published date preserved: <strong>{new Date(publishedAt).toLocaleString('en-IN')}</strong>
                </p>
              )}

              <button
                type="submit"
                disabled={saving}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {isEditing ? 'Update Blog' : 'Save Blog'}
              </button>
            </section>

            {/* Featured Image */}
            <section className="bg-white border border-[#E5DDD0] rounded-2xl p-5 space-y-3">
              <h2 className="font-display text-lg font-semibold text-[#701F27]">
                Featured Image
              </h2>

              <div className="aspect-[16/10] rounded-xl overflow-hidden border border-[#E5DDD0] bg-[#FAF7F2]">
                <SafeImage
                  src={featuredImage && isSafeHttpOrRelativeUrl(featuredImage) ? featuredImage : ''}
                  alt={featuredImageAltText || title || 'Featured image preview'}
                  className="w-full h-full object-cover"
                  fallbackLabel="Image preview appears here"
                />
              </div>

              <div>
                <label htmlFor="blog-featured-img" className={labelCls}>Featured Image URL</label>
                <input
                  id="blog-featured-img"
                  type="url"
                  value={featuredImage}
                  onChange={(e) => setFeaturedImage(e.target.value)}
                  placeholder="https://ujjayini-pooja.sosapient.in/assets/images/hero_mahakaleshwar_ujjain.jpg"
                  className={inputCls}
                />
              </div>

              <div>
                <label htmlFor="blog-featured-alt" className={labelCls}>Featured Image Alt Text</label>
                <input
                  id="blog-featured-alt"
                  type="text"
                  maxLength={240}
                  value={featuredImageAltText}
                  onChange={(e) => setFeaturedImageAltText(e.target.value)}
                  placeholder="Describe the cover image for accessibility & SEO"
                  className={inputCls}
                />
              </div>
            </section>

            {/* Tags */}
            <section className="bg-white border border-[#E5DDD0] rounded-2xl p-5 space-y-3">
              <h2 className="font-display text-lg font-semibold text-[#701F27]">Tags</h2>
              <div>
                <label htmlFor="blog-tags" className={labelCls}>Comma-separated Tags</label>
                <input
                  id="blog-tags"
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="Puja, Spirituality, Hindu Rituals, Ujjain"
                  className={inputCls}
                />
                <p className="text-[11px] text-[#665045] mt-1">
                  Automatically trimmed, deduplicated, and stored as an array.
                </p>
              </div>
              {parsedTags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {parsedTags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 rounded-md bg-[#FBF2E4] border border-[#E5DDD0] text-xs font-medium text-[#701F27]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </form>
    </>
  );
}
