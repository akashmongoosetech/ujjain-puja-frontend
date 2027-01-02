import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Globe,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
  Twitter,
} from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { homepageApi } from '../../services/homepageApi';
import {
  ALLOWED_HOMEPAGE_ICON_KEYS,
  DEFAULT_HOMEPAGE_CONFIG,
  SERVICE_ORDER_LABELS,
  formatHomepageError,
  moveArrayItem,
  validateHomepageConfigForAdmin,
} from '../../utils/homepageRules';
import type {
  FeaturedOptionItem,
  HomepageBlogMode,
  HomepageConfig,
  HomepageIconKey,
  HomepageTestimonialStyle,
  HomepageSeo,
} from '../../types/homepage';

type TabKey = 'hero' | 'services' | 'blogs' | 'testimonials' | 'why' | 'how' | 'seo';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'hero', label: 'Hero Section' },
  { key: 'services', label: 'Services & Featured' },
  { key: 'blogs', label: 'Blogs' },
  { key: 'testimonials', label: 'Testimonials' },
  { key: 'why', label: 'Why Choose Us' },
  { key: 'how', label: 'How It Works' },
  { key: 'seo', label: 'SEO Settings' },
];

export function AdminHomepageSettingsPage() {
  const backendEnabled = homepageApi.isEnabled();
  const [activeTab, setActiveTab] = useState<TabKey>('hero');
  const [config, setConfig] = useState<HomepageConfig>(DEFAULT_HOMEPAGE_CONFIG);
  const [featuredOptions, setFeaturedOptions] = useState<FeaturedOptionItem[]>([
    { key: 'service:kundli', label: 'Kundli Making Service', type: 'service' },
    { key: 'service:taxi', label: 'Local Taxi Booking', type: 'service' },
    { key: 'service:cab', label: 'Long-Distance Cab Booking', type: 'service' },
  ]);

  const [loading, setLoading] = useState<boolean>(backendEnabled);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [success, setSuccess] = useState<string | null>(null);

  // SEO state
  const [seo, setSeo] = useState<HomepageSeo>({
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
    schemaType: 'WebSite',
    noIndex: false,
    noFollow: false,
  });

  const loadSettings = useCallback(async () => {
    if (!backendEnabled) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await homepageApi.getAdminHomepage();
      if (res.data) {
        setConfig(res.data);
        if (res.data.seo) setSeo(res.data.seo);
      }
      if (Array.isArray(res.availableFeaturedOptions)) {
        setFeaturedOptions(res.availableFeaturedOptions);
      }
    } catch (err) {
      setError(formatHomepageError(err));
    } finally {
      setLoading(false);
    }
  }, [backendEnabled]);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const handleSave = async () => {
    setSuccess(null);
    setError(null);
    const errs = validateHomepageConfigForAdmin(config);
    setValidationErrors(errs);
    if (errs.length > 0) return;

    if (!backendEnabled) {
      setError('Cannot save settings: VITE_API_BASE_URL is not configured in this environment.');
      return;
    }

    setSaving(true);
    try {
      const payload = { ...config, seo };
      const res = await homepageApi.updateAdminHomepage(payload);
      if (res.data) {
        setConfig(res.data);
        if (res.data.seo) setSeo(res.data.seo);
      }
      setSuccess(res.message || 'Homepage settings saved.');
    } catch (err) {
      setError(formatHomepageError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setSuccess(null);
    setError(null);
    setValidationErrors([]);

    if (!backendEnabled) {
      setConfig(DEFAULT_HOMEPAGE_CONFIG);
      setSuccess('Preview form restored to defaults (backend is not connected).');
      return;
    }

    setResetting(true);
    try {
      const res = await homepageApi.resetAdminHomepage();
      if (res.data) setConfig(res.data);
      setSuccess(res.message || 'Homepage settings reset to defaults.');
    } catch (err) {
      setError(formatHomepageError(err));
    } finally {
      setResetting(false);
    }
  };

  const toggleFeaturedKey = (key: string) => {
    setConfig((prev) => {
      const exists = prev.featuredServices.selectedItems.includes(key);
      return {
        ...prev,
        featuredServices: {
          ...prev.featuredServices,
          selectedItems: exists
            ? prev.featuredServices.selectedItems.filter((k) => k !== key)
            : [...prev.featuredServices.selectedItems, key],
        },
      };
    });
  };

  return (
    <>
      <Seo
        title="Homepage Management"
        description="Manage dynamic homepage hero content, section visibility, featured services, blogs, testimonials, and highlights."
        canonicalPath="/admin/homepage"
        noIndex
      />

      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
              Homepage Management
            </h1>
            <p className="text-sm text-[#665045] mt-1">
              Configure homepage sections, headings, visibility, and curated featured items. Dynamic service, blog, and testimonial records come directly from their respective modules.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => void handleReset()}
              disabled={resetting || saving}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#E8D9C3] bg-white hover:bg-[#FBF2E4] text-[#35251D] text-sm font-medium transition-colors cursor-pointer disabled:opacity-60"
            >
              {resetting ? <Loader2 className="w-4 h-4 animate-spin" /> : <RotateCcw className="w-4 h-4" />}
              Reset Defaults
            </button>
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={saving || resetting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Changes
            </button>
          </div>
        </div>

        {!backendEnabled && (
          <div className="flex items-start gap-2.5 rounded-xl border border-[#D4A64A]/60 bg-[#FFF9F0] p-4 text-sm text-[#35251D]">
            <AlertCircle className="w-5 h-5 text-[#C8600D] shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              Backend API is not connected in this preview (VITE_API_BASE_URL is unset). Showing default configuration fields; saving requires a running backend server and MongoDB database.
            </p>
          </div>
        )}

        {error && (
          <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-[#991B1B]/30 bg-[#FEF2F2] p-4 text-sm text-[#991B1B]">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {validationErrors.length > 0 && (
          <div role="alert" className="rounded-xl border border-[#991B1B]/30 bg-[#FEF2F2] p-4 text-sm text-[#991B1B] space-y-1">
            {validationErrors.map((msg) => (
              <p key={msg}>{msg}</p>
            ))}
          </div>
        )}

        {success && (
          <div role="status" className="flex items-start gap-2.5 rounded-xl border border-[#166534]/30 bg-[#F0FDF4] p-4 text-sm text-[#166534]">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{success}</span>
          </div>
        )}

        {/* Section Tabs */}
        <div
          role="tablist"
          aria-label="Homepage sections"
          className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-[#E8D9C3]"
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.key)}
                className={`px-4 py-2.5 text-sm font-medium rounded-t-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-white border border-b-white border-[#E8D9C3] text-[#701F27] -mb-px'
                    : 'text-[#665045] hover:text-[#35251D] hover:bg-[#FBF2E4]/70'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="bg-white border border-[#E8D9C3] rounded-xl p-10 text-center text-sm text-[#665045]">
            <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-[#701F27]" />
            Loading homepage settings…
          </div>
        ) : (
          <div className="bg-white border border-[#E8D9C3] rounded-xl p-6 space-y-6">
            {activeTab === 'hero' && (
              <div className="space-y-4">
                <label className="flex items-center gap-2.5 text-sm font-medium text-[#35251D]">
                  <input
                    type="checkbox"
                    checked={config.hero.enabled}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, hero: { ...p.hero, enabled: e.target.checked } }))
                    }
                    className="w-4 h-4 accent-[#701F27]"
                  />
                  Show Hero Section
                </label>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#35251D] mb-1">Eyebrow / Location</label>
                    <input
                      type="text"
                      value={config.hero.eyebrow}
                      onChange={(e) =>
                        setConfig((p) => ({ ...p, hero: { ...p.hero, eyebrow: e.target.value } }))
                      }
                      className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#35251D] mb-1">Background Image URL or Path</label>
                    <input
                      type="text"
                      value={config.hero.backgroundImage}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          hero: { ...p.hero, backgroundImage: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#35251D] mb-1">Main Heading</label>
                  <input
                    type="text"
                    value={config.hero.heading}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, hero: { ...p.hero, heading: e.target.value } }))
                    }
                    className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#35251D] mb-1">Subheading</label>
                  <input
                    type="text"
                    value={config.hero.subheading}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, hero: { ...p.hero, subheading: e.target.value } }))
                    }
                    className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#35251D] mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={config.hero.description}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, hero: { ...p.hero, description: e.target.value } }))
                    }
                    className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#35251D] mb-1">Primary CTA Text</label>
                    <input
                      type="text"
                      value={config.hero.primaryCtaText}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          hero: { ...p.hero, primaryCtaText: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#35251D] mb-1">Primary CTA Link</label>
                    <input
                      type="text"
                      value={config.hero.primaryCtaLink}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          hero: { ...p.hero, primaryCtaLink: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#35251D] mb-1">Secondary CTA Text</label>
                    <input
                      type="text"
                      value={config.hero.secondaryCtaText}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          hero: { ...p.hero, secondaryCtaText: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#35251D] mb-1">Secondary CTA Link</label>
                    <input
                      type="text"
                      value={config.hero.secondaryCtaLink}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          hero: { ...p.hero, secondaryCtaLink: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'services' && (
              <div className="space-y-8">
                <div className="space-y-4">
                  <h2 className="font-display text-xl font-semibold text-[#35251D]">Our Services Section</h2>
                  <label className="flex items-center gap-2.5 text-sm font-medium text-[#35251D]">
                    <input
                      type="checkbox"
                      checked={config.services.enabled}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          services: { ...p.services, enabled: e.target.checked },
                        }))
                      }
                      className="w-4 h-4 accent-[#701F27]"
                    />
                    Enable Our Services Section
                  </label>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-[#35251D] mb-1">Heading</label>
                      <input
                        type="text"
                        value={config.services.heading}
                        onChange={(e) =>
                          setConfig((p) => ({
                            ...p,
                            services: { ...p.services, heading: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#35251D] mb-1">
                        Puja Cards to Display (1–8)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={8}
                        value={config.services.pujaLimit}
                        onChange={(e) =>
                          setConfig((p) => ({
                            ...p,
                            services: { ...p.services, pujaLimit: Number(e.target.value) || 4 },
                          }))
                        }
                        className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2.5 text-sm tabular-nums"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#35251D] mb-1">Description</label>
                    <textarea
                      rows={2}
                      value={config.services.description}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          services: { ...p.services, description: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div className="flex flex-wrap gap-6 pt-1">
                    <label className="flex items-center gap-2 text-sm text-[#35251D]">
                      <input
                        type="checkbox"
                        checked={config.services.showKundli}
                        onChange={(e) =>
                          setConfig((p) => ({
                            ...p,
                            services: { ...p.services, showKundli: e.target.checked },
                          }))
                        }
                        className="w-4 h-4 accent-[#701F27]"
                      />
                      Show Kundli Making
                    </label>
                    <label className="flex items-center gap-2 text-sm text-[#35251D]">
                      <input
                        type="checkbox"
                        checked={config.services.showLocalTaxi}
                        onChange={(e) =>
                          setConfig((p) => ({
                            ...p,
                            services: { ...p.services, showLocalTaxi: e.target.checked },
                          }))
                        }
                        className="w-4 h-4 accent-[#701F27]"
                      />
                      Show Local Taxi Booking
                    </label>
                    <label className="flex items-center gap-2 text-sm text-[#35251D]">
                      <input
                        type="checkbox"
                        checked={config.services.showLongDistanceCab}
                        onChange={(e) =>
                          setConfig((p) => ({
                            ...p,
                            services: { ...p.services, showLongDistanceCab: e.target.checked },
                          }))
                        }
                        className="w-4 h-4 accent-[#701F27]"
                      />
                      Show Long-Distance Cab Booking
                    </label>
                  </div>

                  <div className="pt-2">
                    <p className="text-sm font-medium text-[#35251D] mb-2">Service Display Order</p>
                    <div className="divide-y divide-[#E8D9C3] border border-[#E8D9C3] rounded-lg overflow-hidden">
                      {config.services.displayOrder.map((key, idx) => (
                        <div
                          key={key}
                          className="flex items-center justify-between gap-3 px-4 py-2.5 bg-[#FFF9F0]"
                        >
                          <span className="text-sm text-[#35251D]">
                            <span className="tabular-nums text-[#701F27] font-semibold mr-2">
                              {idx + 1}.
                            </span>
                            {SERVICE_ORDER_LABELS[key]}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              aria-label={`Move ${SERVICE_ORDER_LABELS[key]} up`}
                              disabled={idx === 0}
                              onClick={() =>
                                setConfig((p) => ({
                                  ...p,
                                  services: {
                                    ...p.services,
                                    displayOrder: moveArrayItem(p.services.displayOrder, idx, idx - 1),
                                  },
                                }))
                              }
                              className="p-1.5 rounded border border-[#E8D9C3] bg-white hover:bg-[#FBF2E4] disabled:opacity-40 cursor-pointer"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Move ${SERVICE_ORDER_LABELS[key]} down`}
                              disabled={idx === config.services.displayOrder.length - 1}
                              onClick={() =>
                                setConfig((p) => ({
                                  ...p,
                                  services: {
                                    ...p.services,
                                    displayOrder: moveArrayItem(p.services.displayOrder, idx, idx + 1),
                                  },
                                }))
                              }
                              className="p-1.5 rounded border border-[#E8D9C3] bg-white hover:bg-[#FBF2E4] disabled:opacity-40 cursor-pointer"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-[#E8D9C3] space-y-4">
                  <h2 className="font-display text-xl font-semibold text-[#35251D]">Featured Services Strip</h2>
                  <label className="flex items-center gap-2.5 text-sm font-medium text-[#35251D]">
                    <input
                      type="checkbox"
                      checked={config.featuredServices.enabled}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          featuredServices: { ...p.featuredServices, enabled: e.target.checked },
                        }))
                      }
                      className="w-4 h-4 accent-[#701F27]"
                    />
                    Show Featured Services Strip
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-[#35251D] mb-1">Heading</label>
                      <input
                        type="text"
                        value={config.featuredServices.heading}
                        onChange={(e) =>
                          setConfig((p) => ({
                            ...p,
                            featuredServices: { ...p.featuredServices, heading: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#35251D] mb-1">
                        Max Cards (1–8)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={8}
                        value={config.featuredServices.maxItems}
                        onChange={(e) =>
                          setConfig((p) => ({
                            ...p,
                            featuredServices: {
                              ...p.featuredServices,
                              maxItems: Number(e.target.value) || 4,
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2.5 text-sm tabular-nums"
                      />
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[#35251D] mb-2">
                      Select Featured Items (leave empty for automatic active fallback)
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto p-3 border border-[#E8D9C3] rounded-lg bg-[#FFF9F0]">
                      {featuredOptions.map((opt) => (
                        <label key={opt.key} className="flex items-center gap-2 text-sm text-[#35251D]">
                          <input
                            type="checkbox"
                            checked={config.featuredServices.selectedItems.includes(opt.key)}
                            onChange={() => toggleFeaturedKey(opt.key)}
                            className="w-4 h-4 accent-[#701F27]"
                          />
                          <span className="truncate">{opt.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'blogs' && (
              <div className="space-y-4">
                <label className="flex items-center gap-2.5 text-sm font-medium text-[#35251D]">
                  <input
                    type="checkbox"
                    checked={config.blogs.enabled}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, blogs: { ...p.blogs, enabled: e.target.checked } }))
                    }
                    className="w-4 h-4 accent-[#701F27]"
                  />
                  Show Latest Blogs Section
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#35251D] mb-1">Heading</label>
                    <input
                      type="text"
                      value={config.blogs.heading}
                      onChange={(e) =>
                        setConfig((p) => ({ ...p, blogs: { ...p.blogs, heading: e.target.value } }))
                      }
                      className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-[#35251D] mb-1">Count (1–6)</label>
                      <input
                        type="number"
                        min={1}
                        max={6}
                        value={config.blogs.count}
                        onChange={(e) =>
                          setConfig((p) => ({
                            ...p,
                            blogs: { ...p.blogs, count: Number(e.target.value) || 3 },
                          }))
                        }
                        className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2.5 text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#35251D] mb-1">Selection Mode</label>
                      <select
                        value={config.blogs.mode}
                        onChange={(e) =>
                          setConfig((p) => ({
                            ...p,
                            blogs: { ...p.blogs, mode: e.target.value as HomepageBlogMode },
                          }))
                        }
                        className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2.5 text-sm"
                      >
                        <option value="LATEST">Latest Published</option>
                        <option value="FEATURED">Featured First</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#35251D] mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={config.blogs.description}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, blogs: { ...p.blogs, description: e.target.value } }))
                    }
                    className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>
            )}

            {activeTab === 'testimonials' && (
              <div className="space-y-4">
                <label className="flex items-center gap-2.5 text-sm font-medium text-[#35251D]">
                  <input
                    type="checkbox"
                    checked={config.testimonials.enabled}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        testimonials: { ...p.testimonials, enabled: e.target.checked },
                      }))
                    }
                    className="w-4 h-4 accent-[#701F27]"
                  />
                  Show Testimonials Section (Approved entries only)
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#35251D] mb-1">Heading</label>
                    <input
                      type="text"
                      value={config.testimonials.heading}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          testimonials: { ...p.testimonials, heading: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-[#35251D] mb-1">Count (1–12)</label>
                      <input
                        type="number"
                        min={1}
                        max={12}
                        value={config.testimonials.count}
                        onChange={(e) =>
                          setConfig((p) => ({
                            ...p,
                            testimonials: {
                              ...p.testimonials,
                              count: Number(e.target.value) || 6,
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2.5 text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#35251D] mb-1">Display Style</label>
                      <select
                        value={config.testimonials.displayStyle}
                        onChange={(e) =>
                          setConfig((p) => ({
                            ...p,
                            testimonials: {
                              ...p.testimonials,
                              displayStyle: e.target.value as HomepageTestimonialStyle,
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2.5 text-sm"
                      >
                        <option value="CAROUSEL">Carousel</option>
                        <option value="GRID">Grid</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#35251D] mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={config.testimonials.description}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        testimonials: { ...p.testimonials, description: e.target.value },
                      }))
                    }
                    className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>
            )}

            {activeTab === 'why' && (
              <div className="space-y-5">
                <label className="flex items-center gap-2.5 text-sm font-medium text-[#35251D]">
                  <input
                    type="checkbox"
                    checked={config.whyChooseUs.enabled}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        whyChooseUs: { ...p.whyChooseUs, enabled: e.target.checked },
                      }))
                    }
                    className="w-4 h-4 accent-[#701F27]"
                  />
                  Show Why Choose Us Section
                </label>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#35251D] mb-1">Heading</label>
                    <input
                      type="text"
                      value={config.whyChooseUs.heading}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          whyChooseUs: { ...p.whyChooseUs, heading: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#35251D] mb-1">Description</label>
                    <input
                      type="text"
                      value={config.whyChooseUs.description}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          whyChooseUs: { ...p.whyChooseUs, description: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  {config.whyChooseUs.items.map((item, idx) => (
                    <div
                      key={item.id || idx}
                      className="border border-[#E8D9C3] rounded-lg p-4 bg-[#FFF9F0] space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#701F27] tabular-nums">
                          Highlight #{idx + 1}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            aria-label={`Move highlight ${idx + 1} up`}
                            disabled={idx === 0}
                            onClick={() =>
                              setConfig((p) => ({
                                ...p,
                                whyChooseUs: {
                                  ...p.whyChooseUs,
                                  items: moveArrayItem(p.whyChooseUs.items, idx, idx - 1).map(
                                    (row, i) => ({ ...row, order: i + 1 })
                                  ),
                                },
                              }))
                            }
                            className="p-1.5 rounded border border-[#E8D9C3] bg-white disabled:opacity-40 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Move highlight ${idx + 1} down`}
                            disabled={idx === config.whyChooseUs.items.length - 1}
                            onClick={() =>
                              setConfig((p) => ({
                                ...p,
                                whyChooseUs: {
                                  ...p.whyChooseUs,
                                  items: moveArrayItem(p.whyChooseUs.items, idx, idx + 1).map(
                                    (row, i) => ({ ...row, order: i + 1 })
                                  ),
                                },
                              }))
                            }
                            className="p-1.5 rounded border border-[#E8D9C3] bg-white disabled:opacity-40 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Remove highlight ${idx + 1}`}
                            onClick={() =>
                              setConfig((p) => ({
                                ...p,
                                whyChooseUs: {
                                  ...p.whyChooseUs,
                                  items: p.whyChooseUs.items.filter((_, i) => i !== idx),
                                },
                              }))
                            }
                            className="p-1.5 rounded border border-[#E8D9C3] bg-white text-[#991B1B] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <input
                          type="text"
                          value={item.title}
                          placeholder="Title"
                          onChange={(e) =>
                            setConfig((p) => ({
                              ...p,
                              whyChooseUs: {
                                ...p.whyChooseUs,
                                items: p.whyChooseUs.items.map((row, i) =>
                                  i === idx ? { ...row, title: e.target.value } : row
                                ),
                              },
                            }))
                          }
                          className="md:col-span-2 rounded-lg border border-[#E8D9C3] bg-white px-3 py-2 text-sm"
                        />
                        <select
                          value={item.icon}
                          onChange={(e) =>
                            setConfig((p) => ({
                              ...p,
                              whyChooseUs: {
                                ...p.whyChooseUs,
                                items: p.whyChooseUs.items.map((row, i) =>
                                  i === idx
                                    ? { ...row, icon: e.target.value as HomepageIconKey }
                                    : row
                                ),
                              },
                            }))
                          }
                          className="rounded-lg border border-[#E8D9C3] bg-white px-3 py-2 text-sm"
                        >
                          {ALLOWED_HOMEPAGE_ICON_KEYS.map((iconKey) => (
                            <option key={iconKey} value={iconKey}>
                              {iconKey}
                            </option>
                          ))}
                        </select>
                      </div>
                      <textarea
                        rows={2}
                        value={item.description}
                        placeholder="Short factual description"
                        onChange={(e) =>
                          setConfig((p) => ({
                            ...p,
                            whyChooseUs: {
                              ...p.whyChooseUs,
                              items: p.whyChooseUs.items.map((row, i) =>
                                i === idx ? { ...row, description: e.target.value } : row
                              ),
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-[#E8D9C3] bg-white px-3 py-2 text-sm"
                      />
                    </div>
                  ))}
                  {config.whyChooseUs.items.length < 10 && (
                    <button
                      type="button"
                      onClick={() =>
                        setConfig((p) => ({
                          ...p,
                          whyChooseUs: {
                            ...p.whyChooseUs,
                            items: [
                              ...p.whyChooseUs.items,
                              {
                                id: `why-${Date.now()}`,
                                icon: 'shield-check',
                                title: '',
                                description: '',
                                order: p.whyChooseUs.items.length + 1,
                              },
                            ],
                          },
                        }))
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E8D9C3] bg-white hover:bg-[#FBF2E4] text-sm font-medium text-[#701F27] cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      Add Highlight
                    </button>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'how' && (
              <div className="space-y-5">
                <label className="flex items-center gap-2.5 text-sm font-medium text-[#35251D]">
                  <input
                    type="checkbox"
                    checked={config.howItWorks.enabled}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        howItWorks: { ...p.howItWorks, enabled: e.target.checked },
                      }))
                    }
                    className="w-4 h-4 accent-[#701F27]"
                  />
                  Show How It Works Section
                </label>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#35251D] mb-1">Heading</label>
                    <input
                      type="text"
                      value={config.howItWorks.heading}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          howItWorks: { ...p.howItWorks, heading: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#35251D] mb-1">Description</label>
                    <input
                      type="text"
                      value={config.howItWorks.description}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          howItWorks: { ...p.howItWorks, description: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-[#E8D9C3] bg-[#FFF9F0] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  {config.howItWorks.steps.map((step, idx) => (
                    <div
                      key={step.id || idx}
                      className="border border-[#E8D9C3] rounded-lg p-4 bg-[#FFF9F0] space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#701F27] tabular-nums">
                          Step {idx + 1}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            aria-label={`Move step ${idx + 1} up`}
                            disabled={idx === 0}
                            onClick={() =>
                              setConfig((p) => ({
                                ...p,
                                howItWorks: {
                                  ...p.howItWorks,
                                  steps: moveArrayItem(p.howItWorks.steps, idx, idx - 1).map(
                                    (row, i) => ({ ...row, stepNumber: i + 1, order: i + 1 })
                                  ),
                                },
                              }))
                            }
                            className="p-1.5 rounded border border-[#E8D9C3] bg-white disabled:opacity-40 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Move step ${idx + 1} down`}
                            disabled={idx === config.howItWorks.steps.length - 1}
                            onClick={() =>
                              setConfig((p) => ({
                                ...p,
                                howItWorks: {
                                  ...p.howItWorks,
                                  steps: moveArrayItem(p.howItWorks.steps, idx, idx + 1).map(
                                    (row, i) => ({ ...row, stepNumber: i + 1, order: i + 1 })
                                  ),
                                },
                              }))
                            }
                            className="p-1.5 rounded border border-[#E8D9C3] bg-white disabled:opacity-40 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Remove step ${idx + 1}`}
                            onClick={() =>
                              setConfig((p) => ({
                                ...p,
                                howItWorks: {
                                  ...p.howItWorks,
                                  steps: p.howItWorks.steps
                                    .filter((_, i) => i !== idx)
                                    .map((row, i) => ({ ...row, stepNumber: i + 1, order: i + 1 })),
                                },
                              }))
                            }
                            className="p-1.5 rounded border border-[#E8D9C3] bg-white text-[#991B1B] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <input
                        type="text"
                        value={step.title}
                        placeholder="Step title"
                        onChange={(e) =>
                          setConfig((p) => ({
                            ...p,
                            howItWorks: {
                              ...p.howItWorks,
                              steps: p.howItWorks.steps.map((row, i) =>
                                i === idx ? { ...row, title: e.target.value } : row
                              ),
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-[#E8D9C3] bg-white px-3 py-2 text-sm"
                      />
                      <textarea
                        rows={2}
                        value={step.description}
                        placeholder="Step description"
                        onChange={(e) =>
                          setConfig((p) => ({
                            ...p,
                            howItWorks: {
                              ...p.howItWorks,
                              steps: p.howItWorks.steps.map((row, i) =>
                                i === idx ? { ...row, description: e.target.value } : row
                              ),
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-[#E8D9C3] bg-white px-3 py-2 text-sm"
                      />
                    </div>
                  ))}
                  {config.howItWorks.steps.length < 8 && (
                    <button
                      type="button"
                      onClick={() =>
                        setConfig((p) => ({
                          ...p,
                          howItWorks: {
                            ...p.howItWorks,
                            steps: [
                              ...p.howItWorks.steps,
                              {
                                id: `step-${Date.now()}`,
                                stepNumber: p.howItWorks.steps.length + 1,
                                title: '',
                                description: '',
                                order: p.howItWorks.steps.length + 1,
                              },
                            ],
                          },
                        }))
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E8D9C3] bg-white hover:bg-[#FBF2E4] text-sm font-medium text-[#701F27] cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      Add Step
                    </button>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'seo' && (
              <div className="space-y-6">
                <p className="text-sm text-[#665045]">
                  Configure SEO metadata for the homepage. Leave fields blank to use auto-generated defaults based on site settings.
                </p>

                <fieldset className="border border-[#E5DDD0] rounded-xl p-5 space-y-5 bg-[#FAF7F2]">
                  <legend className="font-display text-lg font-semibold text-[#35251D] flex items-center gap-2">
                    <Globe className="w-5 h-5 text-[#E87516]" />
                    Basic SEO
                  </legend>
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="seo-meta-title" className="block text-xs font-medium text-[#35251D] mb-1">
                        Meta Title
                      </label>
                      <input
                        id="seo-meta-title"
                        value={seo.metaTitle}
                        onChange={(e) => setSeo({ ...seo, metaTitle: e.target.value })}
                        placeholder="Auto: Site name + tagline"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-white text-sm"
                        maxLength={160}
                      />
                      <p className="text-[11px] text-[#665045] mt-1">Max 160 characters</p>
                    </div>
                    <div>
                      <label htmlFor="seo-meta-desc" className="block text-xs font-medium text-[#35251D] mb-1">
                        Meta Description
                      </label>
                      <textarea
                        id="seo-meta-desc"
                        rows={2}
                        value={seo.metaDescription}
                        onChange={(e) => setSeo({ ...seo, metaDescription: e.target.value })}
                        placeholder="Auto: Default site description"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-white text-sm"
                        maxLength={320}
                      />
                      <p className="text-[11px] text-[#665045] mt-1">Max 320 characters</p>
                    </div>
                    <div>
                      <label htmlFor="seo-canonical" className="block text-xs font-medium text-[#35251D] mb-1">
                        Canonical URL
                      </label>
                      <input
                        id="seo-canonical"
                        value={seo.canonicalUrl}
                        onChange={(e) => setSeo({ ...seo, canonicalUrl: e.target.value })}
                        placeholder="Auto: /"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-white text-sm font-mono"
                      />
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="seo-focus-kw" className="block text-xs font-medium text-[#35251D] mb-1">
                          Primary Focus Keyword
                        </label>
                        <input
                          id="seo-focus-kw"
                          value={seo.focusKeyword}
                          onChange={(e) => setSeo({ ...seo, focusKeyword: e.target.value })}
                          placeholder="e.g., Ujjain Puja"
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-white text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor="seo-schema" className="block text-xs font-medium text-[#35251D] mb-1">
                          Schema Type
                        </label>
                        <select
                          id="seo-schema"
                          value={seo.schemaType}
                          onChange={(e) => setSeo({ ...seo, schemaType: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-white text-sm"
                        >
                          <option value="WebSite">WebSite</option>
                          <option value="Organization">Organization</option>
                          <option value="LocalBusiness">LocalBusiness</option>
                        </select>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-6 text-xs pt-2 border-t border-[#E5DDD0]">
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
                </fieldset>

                <fieldset className="border border-[#E5DDD0] rounded-xl p-5 space-y-5 bg-[#FAF7F2]">
                  <legend className="font-display text-lg font-semibold text-[#35251D] flex items-center gap-2">
                    <Search className="w-5 h-5 text-[#E87516]" />
                    Open Graph (Facebook, LinkedIn, WhatsApp)
                  </legend>
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="seo-og-title" className="block text-xs font-medium text-[#35251D] mb-1">
                        OG Title
                      </label>
                      <input
                        id="seo-og-title"
                        value={seo.ogTitle}
                        onChange={(e) => setSeo({ ...seo, ogTitle: e.target.value })}
                        placeholder="Auto: Meta title"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-white text-sm"
                        maxLength={160}
                      />
                    </div>
                    <div>
                      <label htmlFor="seo-og-desc" className="block text-xs font-medium text-[#35251D] mb-1">
                        OG Description
                      </label>
                      <textarea
                        id="seo-og-desc"
                        rows={2}
                        value={seo.ogDescription}
                        onChange={(e) => setSeo({ ...seo, ogDescription: e.target.value })}
                        placeholder="Auto: Meta description"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-white text-sm"
                        maxLength={320}
                      />
                    </div>
                    <div>
                      <label htmlFor="seo-og-image" className="block text-xs font-medium text-[#35251D] mb-1">
                        OG Image URL
                      </label>
                      <input
                        id="seo-og-image"
                        value={seo.ogImageUrl}
                        onChange={(e) => setSeo({ ...seo, ogImageUrl: e.target.value })}
                        placeholder="Auto: Hero background image"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-white text-sm"
                      />
                    </div>
                  </div>
                </fieldset>

                <fieldset className="border border-[#E5DDD0] rounded-xl p-5 space-y-5 bg-[#FAF7F2]">
                  <legend className="font-display text-lg font-semibold text-[#35251D] flex items-center gap-2">
                    <Twitter className="w-5 h-5 text-[#1DA1F2]" />
                    Twitter Card
                  </legend>
                  <div className="space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="seo-twitter-title" className="block text-xs font-medium text-[#35251D] mb-1">
                          Twitter Title
                        </label>
                        <input
                          id="seo-twitter-title"
                          value={seo.twitterTitle}
                          onChange={(e) => setSeo({ ...seo, twitterTitle: e.target.value })}
                          placeholder="Auto: Meta title"
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-white text-sm"
                          maxLength={160}
                        />
                      </div>
                      <div>
                        <label htmlFor="seo-twitter-image" className="block text-xs font-medium text-[#35251D] mb-1">
                          Twitter Image URL
                        </label>
                        <input
                          id="seo-twitter-image"
                          value={seo.twitterImageUrl}
                          onChange={(e) => setSeo({ ...seo, twitterImageUrl: e.target.value })}
                          placeholder="Auto: Hero background image"
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-white text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="seo-twitter-desc" className="block text-xs font-medium text-[#35251D] mb-1">
                        Twitter Description
                      </label>
                      <textarea
                        id="seo-twitter-desc"
                        rows={2}
                        value={seo.twitterDescription}
                        onChange={(e) => setSeo({ ...seo, twitterDescription: e.target.value })}
                        placeholder="Auto: Meta description"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-white text-sm"
                        maxLength={320}
                      />
                    </div>
                  </div>
                </fieldset>

                <fieldset className="border border-[#E5DDD0] rounded-xl p-5 space-y-5 bg-[#FAF7F2]">
                  <legend className="font-display text-lg font-semibold text-[#35251D] flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    Secondary Keywords
                  </legend>
                  <div>
                    <label htmlFor="seo-secondary-kw" className="block text-xs font-medium text-[#35251D] mb-1">
                      Comma-separated keywords (auto-populated from site services if empty)
                    </label>
                    <input
                      id="seo-secondary-kw"
                      value={Array.isArray(seo.secondaryKeywords) ? seo.secondaryKeywords.join(', ') : ''}
                      onChange={(e) => setSeo({ ...seo, secondaryKeywords: e.target.value.split(',').map(k => k.trim()).filter(Boolean) })}
                      placeholder="Puja Booking Ujjain, Janam Kundli Making, Local Taxi Booking Ujjain, Long Distance Cab Ujjain"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-white text-sm"
                    />
                  </div>
                </fieldset>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
