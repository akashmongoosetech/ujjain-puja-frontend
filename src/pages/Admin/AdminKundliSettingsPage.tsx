import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Loader2, RefreshCw, Save } from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { kundliApi } from '../../services/kundliApi';
import { useAppContext } from '../../context/AppContext';
import { FALLBACK_KUNDLI_SETTINGS } from '../../data/kundliContent';
import { formatKundliApiError } from '../../utils/kundliRules';
import type { KundliServiceSettings } from '../../types/kundli';

export function AdminKundliSettingsPage() {
  const { showToast } = useAppContext();
  const [form, setForm] = useState<KundliServiceSettings>(FALLBACK_KUNDLI_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await kundliApi.getAdminSettings();
      if (res.data) {
        setForm({ ...FALLBACK_KUNDLI_SETTINGS, ...res.data });
      }
    } catch (err) {
      setLoadError(formatKundliApiError(err, 'Unable to load Kundli service settings.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!Number.isFinite(Number(form.priceInr)) || Number(form.priceInr) < 1) {
      showToast({
        type: 'error',
        title: 'Invalid Price',
        description: 'Kundli price must be at least ₹1 INR.',
      });
      return;
    }

    setSaving(true);
    try {
      const res = await kundliApi.updateAdminSettings({
        enabled: form.enabled,
        priceInr: Number(form.priceInr),
        heroHeading: form.heroHeading.trim(),
        heroSubheading: form.heroSubheading.trim(),
        heroDescription: form.heroDescription.trim(),
        ctaText: form.ctaText.trim(),
        expectedDeliveryMessage: form.expectedDeliveryMessage.trim(),
        supportPhone: form.supportPhone.trim(),
        supportEmail: form.supportEmail.trim(),
        serviceDescription: form.serviceDescription.trim(),
      });
      if (res.data) {
        setForm({ ...FALLBACK_KUNDLI_SETTINGS, ...res.data });
      }
      showToast({
        type: 'success',
        title: 'Settings Saved',
        description: 'New price and copy apply immediately to future Kundli requests.',
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Save Failed',
        description: formatKundliApiError(err, 'Unable to save Kundli settings.'),
      });
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    'w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2]/50 text-sm text-[#35251D] focus:outline-none focus:border-[#E87516] focus:bg-white';
  const labelCls = 'block text-xs font-semibold text-[#35251D] mb-1';

  return (
    <>
      <Seo
        title="Kundli Service Settings | Admin | Ujjain Puja"
        description="Configure dynamic Kundli Making pricing, availability, hero content, and support details."
        path="/admin/kundli/settings"
      />

      <div className="max-w-4xl space-y-6 pb-12">
        <div>
          <Link
            to="/admin/kundli"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#701F27] hover:text-[#E87516] mb-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Kundli Management
          </Link>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
            Kundli Service Settings
          </h1>
          <p className="text-xs sm:text-sm text-[#665045] mt-1">
            Price changes apply strictly to new requests; existing requests always keep their original agreed price.
          </p>
        </div>

        {loadError && (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center justify-between gap-3">
            <span className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
              <span>{loadError}</span>
            </span>
            <button
              type="button"
              onClick={() => void loadSettings()}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-white border border-amber-300 font-semibold text-[#701F27] cursor-pointer shrink-0"
            >
              <RefreshCw className="w-3 h-3" /> Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="bg-white border border-[#E5DDD0] rounded-2xl p-14 text-center">
            <Loader2 className="w-6 h-6 animate-spin text-[#E87516] mx-auto mb-2" />
            <p className="text-sm text-[#665045]">Loading service settings...</p>
          </div>
        ) : (
          <form
            onSubmit={(e) => void handleSubmit(e)}
            className="bg-white border border-[#E5DDD0] rounded-2xl p-6 space-y-5"
          >
            <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-[#FAF7F2] border border-[#E5DDD0]">
              <div>
                <p className="text-sm font-semibold text-[#35251D]">Kundli Making Service Status</p>
                <p className="text-xs text-[#665045]">
                  When paused, new submissions are blocked while existing requests remain manageable.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#35251D] cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={form.enabled}
                  onChange={(e) => setForm((p) => ({ ...p, enabled: e.target.checked }))}
                  className="w-4 h-4 accent-[#E87516]"
                />
                {form.enabled ? 'Enabled' : 'Disabled'}
              </label>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="kundli-price" className={labelCls}>
                  Current Service Price (INR) *
                </label>
                <input
                  id="kundli-price"
                  type="number"
                  min={1}
                  max={100000}
                  required
                  value={form.priceInr}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, priceInr: Number(e.target.value) }))
                  }
                  className={`${inputCls} tabular-nums font-semibold`}
                />
              </div>
              <div>
                <label htmlFor="kundli-cta" className={labelCls}>
                  Primary CTA Text
                </label>
                <input
                  id="kundli-cta"
                  type="text"
                  maxLength={60}
                  value={form.ctaText}
                  onChange={(e) => setForm((p) => ({ ...p, ctaText: e.target.value }))}
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label htmlFor="kundli-hero-heading" className={labelCls}>Hero Heading</label>
              <input
                id="kundli-hero-heading"
                type="text"
                maxLength={140}
                value={form.heroHeading}
                onChange={(e) => setForm((p) => ({ ...p, heroHeading: e.target.value }))}
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="kundli-hero-sub" className={labelCls}>Hero Subheading</label>
              <input
                id="kundli-hero-sub"
                type="text"
                maxLength={180}
                value={form.heroSubheading}
                onChange={(e) => setForm((p) => ({ ...p, heroSubheading: e.target.value }))}
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="kundli-hero-desc" className={labelCls}>Hero Description</label>
              <textarea
                id="kundli-hero-desc"
                rows={3}
                maxLength={600}
                value={form.heroDescription}
                onChange={(e) => setForm((p) => ({ ...p, heroDescription: e.target.value }))}
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="kundli-delivery-msg" className={labelCls}>
                Expected Delivery Timeline Message
              </label>
              <textarea
                id="kundli-delivery-msg"
                rows={2}
                maxLength={500}
                value={form.expectedDeliveryMessage}
                onChange={(e) =>
                  setForm((p) => ({ ...p, expectedDeliveryMessage: e.target.value }))
                }
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="kundli-service-desc" className={labelCls}>
                Service Description (used for SEO & summaries)
              </label>
              <textarea
                id="kundli-service-desc"
                rows={2}
                maxLength={1000}
                value={form.serviceDescription}
                onChange={(e) => setForm((p) => ({ ...p, serviceDescription: e.target.value }))}
                className={inputCls}
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="kundli-phone" className={labelCls}>Support Phone</label>
                <input
                  id="kundli-phone"
                  type="text"
                  maxLength={40}
                  value={form.supportPhone}
                  onChange={(e) => setForm((p) => ({ ...p, supportPhone: e.target.value }))}
                  className={inputCls}
                />
              </div>
              <div>
                <label htmlFor="kundli-email" className={labelCls}>Support Email</label>
                <input
                  id="kundli-email"
                  type="email"
                  maxLength={120}
                  value={form.supportEmail}
                  onChange={(e) => setForm((p) => ({ ...p, supportEmail: e.target.value }))}
                  className={inputCls}
                />
              </div>
            </div>

            <div className="pt-3 border-t border-[#E5DDD0] flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save Settings
              </button>
            </div>
          </form>
        )}
      </div>
    </>
  );
}
