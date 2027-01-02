import { useState, type FormEvent } from 'react';
import { Loader2, RefreshCw, Save, Send, ShieldCheck, Zap, Image } from 'lucide-react';
import { seoApi } from '../../../services/seoApi';
import { useAppContext } from '../../../context/AppContext';
import type { SearchEngineProviderStatus, SeoSettings } from '../../../types/seo';

interface ProvidersSettingsTabProps {
  backendEnabled: boolean;
  settings: SeoSettings;
  setSettings: React.Dispatch<React.SetStateAction<SeoSettings>>;
  serviceAreasText: string;
  setServiceAreasText: (val: string) => void;
  providers: SearchEngineProviderStatus[];
  saving: boolean;
  onSave: (e?: FormEvent) => void;
  onMutated: () => void;
}

const PROVIDER_BADGE: Record<string, string> = {
  CONNECTED: 'bg-emerald-100 text-emerald-800',
  PARTIALLY_CONFIGURED: 'bg-amber-100 text-amber-800',
  NOT_CONNECTED: 'bg-stone-100 text-stone-700',
  UNSUPPORTED: 'bg-rose-100 text-rose-800',
};

export function ProvidersSettingsTab({
  backendEnabled,
  settings,
  setSettings,
  serviceAreasText,
  setServiceAreasText,
  providers,
  saving,
  onSave,
  onMutated,
}: ProvidersSettingsTabProps) {
  const { showToast } = useAppContext();
  const [busyOp, setBusyOp] = useState<string | null>(null);

  const automation = settings.automation ?? {
    autoSyncEnabled: true,
    autoSitemapEnabled: true,
    autoAeoGeoEnabled: true,
    autoSubmitOnPublish: false,
    autoAuditEnabled: false,
    jobBatchSize: 10,
    maxJobRetries: 3,
  };

  const updateAutomation = (patch: Partial<typeof automation>) => {
    setSettings((prev) => ({
      ...prev,
      automation: {
        ...automation,
        ...patch,
      },
    }));
  };

  const runAction = async (key: string, fn: () => Promise<{ message?: string }>) => {
    setBusyOp(key);
    try {
      const res = await fn();
      showToast({ type: 'success', title: 'Completed', description: res.message || 'Operation succeeded.' });
      onMutated();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Action Failed',
        description: err instanceof Error ? err.message : 'Check backend status.',
      });
    } finally {
      setBusyOp(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Real Search Engine Providers Status */}
      <div className="grid lg:grid-cols-4 gap-4">
        {providers.map((p) => (
          <div key={p.provider} className="bg-white border border-[#E5DDD0] rounded-2xl p-5 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-display text-sm font-semibold text-[#35251D]">{p.name}</h3>
              <span className={`px-2 py-0.5 rounded text-[10px] font-semibold shrink-0 ${PROVIDER_BADGE[p.status] || 'bg-stone-100'}`}>
                {p.status.replace(/_/g, ' ')}
              </span>
            </div>
            <p className="text-xs text-[#665045] leading-relaxed">{p.note}</p>
            {p.configuredProperty && (
              <p className="font-mono text-[11px] text-[#701F27] truncate">Property: {p.configuredProperty}</p>
            )}
          </div>
        ))}
      </div>

      {/* IndexNow Protocol Status */}
      <div className="bg-white border border-[#E5DDD0] rounded-2xl p-5 space-y-3">
        <h3 className="font-display text-base font-semibold text-[#35251D] inline-flex items-center gap-2">
          <Zap className="w-4 h-4 text-[#E87516]" />
          IndexNow Protocol (Instant Indexing)
        </h3>
        <div className="grid lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${providers.find(p => p.provider === 'INDEXNOW')?.status === 'CONNECTED' ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-100 text-stone-700'}`}>
                {providers.find(p => p.provider === 'INDEXNOW')?.status === 'CONNECTED' ? 'CONNECTED' : 'NOT CONNECTED'}
              </span>
            </div>
            <p className="text-xs text-[#665045] mt-2 leading-relaxed">
              {providers.find(p => p.provider === 'INDEXNOW')?.note || 'Set INDEXNOW_KEY and INDEXNOW_HOST in backend environment variables.'}
            </p>
            {providers.find(p => p.provider === 'INDEXNOW')?.configuredProperty && (
              <p className="font-mono text-[11px] text-[#701F27] truncate mt-1">Host: {providers.find(p => p.provider === 'INDEXNOW')?.configuredProperty}</p>
            )}
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              disabled={!backendEnabled || busyOp === 'indexnow-status'}
              onClick={async () => {
                setBusyOp('indexnow-status');
                try {
                  const res = await seoApi.getIndexNowStatus();
                  onMutated();
                  showToast({ type: 'success', title: 'Refreshed', description: 'IndexNow status updated.' });
                } catch (err) {
                  showToast({ type: 'error', title: 'Failed', description: err instanceof Error ? err.message : 'Could not refresh IndexNow status.' });
                } finally {
                  setBusyOp(null);
                }
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] hover:border-[#E87516] text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${busyOp === 'indexnow-status' ? 'animate-spin' : ''}`} />
              Refresh Status
            </button>
          </div>
        </div>
      </div>

      {/* Discovery & Deployment Sync Actions */}
      <div className="bg-white border border-[#E5DDD0] rounded-2xl p-5 space-y-3">
        <h3 className="font-display text-base font-semibold text-[#35251D] inline-flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#701F27]" />
          Manual Feed, Sitemap &amp; Build Sync Actions
        </h3>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            disabled={!backendEnabled || busyOp !== null}
            onClick={() => void runAction('regen-sitemap', () => seoApi.regenerateSitemap())}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] hover:border-[#E87516] text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${busyOp === 'regen-sitemap' ? 'animate-spin' : ''}`} />
            Regenerate Sitemap
          </button>
          <button
            type="button"
            disabled={!backendEnabled || busyOp !== null}
            onClick={() => void runAction('regen-image-sitemap', () => seoApi.regenerateImageSitemap())}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] hover:border-[#E87516] text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            <Image className={`w-3.5 h-3.5 ${busyOp === 'regen-image-sitemap' ? 'animate-spin' : ''}`} />
            Regenerate Image Sitemap
          </button>
          <button
            type="button"
            disabled={!backendEnabled || busyOp !== null}
            onClick={() => void runAction('submit-sitemap', () => seoApi.submitSitemap('ALL'))}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            Submit Sitemap to Providers
          </button>
          <button
            type="button"
            disabled={!backendEnabled || busyOp !== null}
            onClick={() => void runAction('llms', () => seoApi.syncLlmsTxt())}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] hover:border-[#E87516] text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            Sync llms.txt
          </button>
          <button
            type="button"
            disabled={!backendEnabled || busyOp !== null}
            onClick={() => void runAction('build', () => seoApi.triggerBuildSync())}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            Run Build / Deployment Sync
          </button>
        </div>

        {/* IndexNow Manual Submission */}
        <div className="border-t border-[#EFE6D8] pt-3">
          <h4 className="font-display text-sm font-semibold text-[#35251D] inline-flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-[#E87516]" />
            IndexNow Instant Submission
          </h4>
          <p className="text-[11px] text-[#665045] mt-1 mb-3">
            Submit specific URLs instantly to Bing, Yandex, Seznam, Yep, Naver & other participating engines.
          </p>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={!backendEnabled || busyOp === 'indexnow-all'}
              onClick={async () => {
                setBusyOp('indexnow-all');
                try {
                  // Get all published URLs from the website URL registry
                  const res = await seoApi.submitIndexNowUrls({});
                  showToast({ type: 'success', title: 'Submitted', description: res.message });
                  onMutated();
                } catch (err) {
                  showToast({ type: 'error', title: 'Failed', description: err instanceof Error ? err.message : 'IndexNow submission failed.' });
                } finally {
                  setBusyOp(null);
                }
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {busyOp === 'indexnow-all' ? (
                <>
                  <svg className="w-3.5 h-3.5 animate-spin" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" fill="none"/><path className="opacity-75" d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round"/></svg>
                  Submitting...
                </>
              ) : (
                <>
                  <Zap className="w-3.5 h-3.5" />
                  Submit All Published URLs
                </>
              )}
            </button>
            <button
              type="button"
              disabled={!backendEnabled || busyOp === 'indexnow-home'}
              onClick={async () => {
                setBusyOp('indexnow-home');
                try {
                  const res = await seoApi.submitIndexNowUrls({ path: '/' });
                  showToast({ type: 'success', title: 'Submitted', description: res.message });
                  onMutated();
                } catch (err) {
                  showToast({ type: 'error', title: 'Failed', description: err instanceof Error ? err.message : 'IndexNow submission failed.' });
                } finally {
                  setBusyOp(null);
                }
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] hover:border-[#E87516] text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              <Zap className="w-3.5 h-3.5" />
              Submit Homepage Only
            </button>
          </div>
        </div>

        <p className="text-[11px] text-[#665045] mt-3">
          API keys and service account credentials are strictly stored in server-side environment variables and are never exposed in this dashboard.
        </p>
      </div>

      {/* Settings Form */}
      <form onSubmit={onSave} className="bg-white border border-[#E5DDD0] rounded-2xl p-6 space-y-5">
        <h3 className="font-display text-lg font-semibold text-[#35251D]">
          Global Defaults, Provider Properties &amp; Automation Toggles
        </h3>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="seo-site-name" className="block text-xs font-medium text-[#35251D] mb-1">Site / Brand Name</label>
            <input
              id="seo-site-name"
              value={settings.siteName}
              onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
            />
          </div>
          <div>
            <label htmlFor="seo-site-url" className="block text-xs font-medium text-[#35251D] mb-1">Canonical Production URL (HTTPS)</label>
            <input
              id="seo-site-url"
              value={settings.siteUrl}
              onChange={(e) => setSettings({ ...settings, siteUrl: e.target.value })}
              placeholder="https://ujjayini-pooja.sosapient.in"
              className="w-full px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
            />
          </div>
          <div>
            <label htmlFor="seo-gsc-prop" className="block text-xs font-medium text-[#35251D] mb-1">Google Search Console Property URL</label>
            <input
              id="seo-gsc-prop"
              value={settings.gscPropertyUrl ?? ''}
              onChange={(e) => setSettings({ ...settings, gscPropertyUrl: e.target.value })}
              placeholder="sc-domain:ujjayini-pooja.sosapient.in or https://ujjayini-pooja.sosapient.in/"
              className="w-full px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
            />
          </div>
          <div>
            <label htmlFor="seo-bing-url" className="block text-xs font-medium text-[#35251D] mb-1">Bing Webmaster Site URL</label>
            <input
              id="seo-bing-url"
              value={settings.bingSiteUrl ?? ''}
              onChange={(e) => setSettings({ ...settings, bingSiteUrl: e.target.value })}
              placeholder="https://ujjayini-pooja.sosapient.in"
              className="w-full px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
            />
          </div>
          <div>
            <label htmlFor="seo-title-suffix" className="block text-xs font-medium text-[#35251D] mb-1">Default Title Suffix</label>
            <input
              id="seo-title-suffix"
              value={settings.defaultTitleSuffix}
              onChange={(e) => setSettings({ ...settings, defaultTitleSuffix: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
            />
          </div>
          <div>
            <label htmlFor="seo-default-og" className="block text-xs font-medium text-[#35251D] mb-1">Default OG Image URL</label>
            <input
              id="seo-default-og"
              value={settings.defaultOgImage}
              onChange={(e) => setSettings({ ...settings, defaultOgImage: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
            />
          </div>
          <div>
            <label htmlFor="seo-phone" className="block text-xs font-medium text-[#35251D] mb-1">Verified Public Phone (optional)</label>
            <input
              id="seo-phone"
              value={settings.contactPhone}
              onChange={(e) => setSettings({ ...settings, contactPhone: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
            />
          </div>
          <div>
            <label htmlFor="seo-email" className="block text-xs font-medium text-[#35251D] mb-1">Verified Public Email (optional)</label>
            <input
              id="seo-email"
              value={settings.contactEmail}
              onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="seo-areas" className="block text-xs font-medium text-[#35251D] mb-1">Service Areas (comma-separated)</label>
            <input
              id="seo-areas"
              value={serviceAreasText}
              onChange={(e) => setServiceAreasText(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="seo-default-desc" className="block text-xs font-medium text-[#35251D] mb-1">Default Meta Description</label>
            <textarea
              id="seo-default-desc"
              rows={2}
              value={settings.defaultDescription}
              onChange={(e) => setSettings({ ...settings, defaultDescription: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
            />
          </div>
        </div>

        {/* Automation Toggles */}
        <div className="border-t border-[#EFE6D8] pt-4 space-y-3">
          <h4 className="font-semibold text-sm text-[#35251D]">Automatic Event-Driven Workflows</h4>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs text-[#35251D]">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={automation.autoSyncEnabled}
                onChange={(e) => updateAutomation({ autoSyncEnabled: e.target.checked })}
                className="accent-[#701F27]"
              />
              Auto-sync URLs on content changes
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={automation.autoSitemapEnabled}
                onChange={(e) => updateAutomation({ autoSitemapEnabled: e.target.checked })}
                className="accent-[#701F27]"
              />
              Auto-regenerate sitemap
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={automation.autoAeoGeoEnabled}
                onChange={(e) => updateAutomation({ autoAeoGeoEnabled: e.target.checked })}
                className="accent-[#701F27]"
              />
              Auto-refresh AEO/GEO analysis
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={automation.autoSubmitOnPublish}
                onChange={(e) => updateAutomation({ autoSubmitOnPublish: e.target.checked })}
                className="accent-[#701F27]"
              />
              Auto-submit sitemap on publish
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={automation.autoAuditEnabled}
                onChange={(e) => updateAutomation({ autoAuditEnabled: e.target.checked })}
                className="accent-[#701F27]"
              />
              Auto-run SEO audit after changes
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving || !backendEnabled}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#701F27] hover:bg-[#54151B] disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Settings &amp; Automation Rules
        </button>
      </form>
    </div>
  );
}
