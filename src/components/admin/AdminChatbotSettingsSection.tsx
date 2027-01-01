import { useEffect, useState, type FormEvent } from 'react';
import { RefreshCw, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import { useDataStore } from '../../context/DataStoreContext';
import { useAppContext } from '../../context/AppContext';
import { chatApi } from '../../services/chatApi';
import { onKnowledgeSyncUpdate, onKnowledgeSyncProgress } from '../../services/socketClient';
import type { KnowledgeSyncStatus } from '../../types/chat';
import { BUSINESS } from '../../config/business';

export function AdminChatbotSettingsSection() {
  const { chatbotSettings, updateChatbotSettings, pujas, categories, pandits } = useDataStore();
  const { showToast } = useAppContext();

  const [backendOnline, setBackendOnline] = useState(false);
  const backendEnabled = backendOnline;

  useEffect(() => {
    if (!chatApi.isEnabled()) return;
    let active = true;
    chatApi.probeAvailability().then(({ online }) => {
      if (active) setBackendOnline(online);
    });
    return () => {
      active = false;
    };
  }, []);

  const [enabled, setEnabled] = useState(chatbotSettings.enabled);
  const [assistantName, setAssistantName] = useState(chatbotSettings.assistantName);
  const [welcomeMessage, setWelcomeMessage] = useState(chatbotSettings.welcomeMessage);
  const [fallbackMessage, setFallbackMessage] = useState(chatbotSettings.fallbackMessage);
  const [contactNumber, setContactNumber] = useState(chatbotSettings.contactNumber);
  const [whatsappNumber, setWhatsappNumber] = useState(chatbotSettings.whatsappNumber);
  const [supportEmail, setSupportEmail] = useState(chatbotSettings.supportEmail);
  const [businessInfo, setBusinessInfo] = useState(chatbotSettings.businessInfo);
  const [suggestedText, setSuggestedText] = useState(
    chatbotSettings.suggestedQuestions.join('\n')
  );
  const [syncStatus, setSyncStatus] = useState<KnowledgeSyncStatus | null>(null);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState<string | null>(null);
  const [syncStage, setSyncStage] = useState<string | null>(null);

  // Listen for real-time knowledge sync updates
  useEffect(() => {
    if (!backendEnabled) return;

    const unsubUpdate = onKnowledgeSyncUpdate((data) => {
      if (data.status) {
        setSyncStatus(data.status);
        setSyncing(false);
        setSyncProgress(null);
        setSyncStage(null);
      }
    });

    const unsubProgress = onKnowledgeSyncProgress((data) => {
      setSyncStage(data.stage || null);
      setSyncProgress(data.message || null);
      if (data.stage === 'embedding') {
        setSyncing(true);
      } else if (data.stage === 'complete' || data.stage === 'error') {
        setSyncing(false);
      }
    });

    return () => {
      unsubUpdate();
      unsubProgress();
    };
  }, [backendEnabled]);

  useEffect(() => {
    if (!backendEnabled) return;
    chatApi
      .getSettingsAdmin()
      .then((res) => {
        const s = res.data;
        setEnabled(s.enabled);
        setAssistantName(s.assistantName);
        setWelcomeMessage(s.welcomeMessage);
        setFallbackMessage(s.fallbackMessage);
        setContactNumber(s.contactNumber);
        setWhatsappNumber(s.whatsappNumber);
        setSupportEmail(s.supportEmail);
        setBusinessInfo(s.businessInfo);
        setSuggestedText((s.suggestedQuestions || []).join('\n'));
      })
      .catch(() => {});

    chatApi
      .getKnowledgeStatus()
      .then((res) => setSyncStatus(res.data))
      .catch(() => {});
  }, [backendEnabled]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const suggestedQuestions = suggestedText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 12);

    const patch = {
      enabled,
      assistantName: assistantName.trim() || 'Poojan Assistant',
      welcomeMessage: welcomeMessage.trim(),
      fallbackMessage: fallbackMessage.trim(),
      contactNumber: contactNumber.trim(),
      whatsappNumber: whatsappNumber.trim(),
      supportEmail: supportEmail.trim(),
      businessInfo: businessInfo.trim(),
      suggestedQuestions,
    };

    setSaving(true);
    try {
      if (backendEnabled) {
        await chatApi.updateSettingsAdmin(patch);
      }
      updateChatbotSettings(patch);
      showToast({
        type: 'success',
        title: 'Chatbot Settings Saved',
        description: backendEnabled
          ? 'Settings saved in MongoDB and knowledge re-sync queued.'
          : 'Chatbot settings updated for live preview.',
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Save Failed',
        description: err instanceof Error ? err.message : 'Unable to save chatbot settings.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSyncKnowledge = async () => {
    setSyncing(true);
    try {
      if (backendEnabled) {
        const res = await chatApi.triggerKnowledgeSync(false);
        const latest = await chatApi.getKnowledgeStatus();
        setSyncStatus(latest.data);
        showToast({
          type: 'success',
          title: 'Knowledge Sync Complete',
          description: res.data.summaryText,
        });
      } else {
        const activePandits = pandits.filter((p) => p.status === 'ACTIVE').length;
        updateChatbotSettings({
          syncMeta: {
            lastFullSyncAt: new Date().toISOString(),
            lastSyncStatus: 'COMPLETED',
            lastSyncSummary: `Live catalog ready: ${pujas.length} pujas, ${categories.length} categories, ${activePandits} active pandits.`,
          },
        });
        showToast({
          type: 'success',
          title: 'Preview Catalog Verified',
          description: `${pujas.length} pujas, ${categories.length} categories, and ${activePandits} active pandits are searchable.`,
        });
      }
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Sync Failed',
        description: err instanceof Error ? err.message : 'Could not synchronize knowledge base.',
      });
    } finally {
      setSyncing(false);
    }
  };

  const activePanditCount = pandits.filter((p) => p.status === 'ACTIVE').length;

  return (
    <div className="space-y-6 pt-4 border-t border-[#E5DDD0]">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#35251D]">
          Poojan Assistant & Knowledge Base
        </h2>
        <p className="text-sm text-[#665045] mt-1">
          Configure the AI chatbot greeting, fallback contact details, suggested prompts, and live RAG knowledge synchronization.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white border border-[#E5DDD0] rounded-2xl p-6 space-y-4"
      >
        <label className="flex items-center gap-2.5 text-sm font-medium text-[#35251D] cursor-pointer">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => setEnabled(e.target.checked)}
            className="rounded border-[#D9C6AA] accent-[#701F27]"
          />
          Enable floating Poojan Assistant chatbot on public pages
        </label>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="cb-name" className="block text-xs font-medium text-[#35251D] mb-1">
              Assistant Display Name
            </label>
            <input
              id="cb-name"
              value={assistantName}
              onChange={(e) => setAssistantName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
            />
          </div>
          <div>
            <label htmlFor="cb-email" className="block text-xs font-medium text-[#35251D] mb-1">
              Fallback Support Email
            </label>
            <input
              id="cb-email"
              type="email"
              value={supportEmail}
              onChange={(e) => setSupportEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="cb-phone" className="block text-xs font-medium text-[#35251D] mb-1">
              Fallback Contact Number
            </label>
            <input
              id="cb-phone"
              value={contactNumber}
              onChange={(e) => setContactNumber(e.target.value)}
              placeholder={BUSINESS.phone.display}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="cb-whatsapp" className="block text-xs font-medium text-[#35251D] mb-1">
              WhatsApp Number (digits with country code)
            </label>
            <input
              id="cb-whatsapp"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder={BUSINESS.whatsapp.number}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm tabular-nums"
            />
          </div>
        </div>

        <div>
          <label htmlFor="cb-welcome" className="block text-xs font-medium text-[#35251D] mb-1">
            Welcome Message
          </label>
          <textarea
            id="cb-welcome"
            rows={2}
            value={welcomeMessage}
            onChange={(e) => setWelcomeMessage(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm resize-none"
          />
        </div>

        <div>
          <label htmlFor="cb-fallback" className="block text-xs font-medium text-[#35251D] mb-1">
            Fallback Message (when answer is unavailable)
          </label>
          <textarea
            id="cb-fallback"
            rows={2}
            value={fallbackMessage}
            onChange={(e) => setFallbackMessage(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm resize-none"
          />
        </div>

        <div>
          <label htmlFor="cb-suggested" className="block text-xs font-medium text-[#35251D] mb-1">
            Suggested Questions (one per line)
          </label>
          <textarea
            id="cb-suggested"
            rows={4}
            value={suggestedText}
            onChange={(e) => setSuggestedText(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
          />
        </div>

        <div>
          <label htmlFor="cb-info" className="block text-xs font-medium text-[#35251D] mb-1">
            Public Business & Booking Information (indexed into RAG)
          </label>
          <textarea
            id="cb-info"
            rows={3}
            value={businessInfo}
            onChange={(e) => setBusinessInfo(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 rounded-lg bg-[#701F27] hover:bg-[#54151B] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
        >
          {saving ? 'Saving...' : 'Save Chatbot Settings'}
        </button>
      </form>

      {/* Knowledge Base Synchronization Status Card */}
      <div className="bg-white border border-[#E5DDD0] rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-[#35251D]">
              Knowledge Synchronization Status
            </h3>
            <p className="text-xs text-[#665045] mt-0.5">
              {backendEnabled
                ? `Engine: ${syncStatus?.searchEngine || 'atlas_vector_search'} · Provider: ${syncStatus?.ai.provider || 'gemini'} (${syncStatus?.ai.embeddingModel || 'gemini-embedding-2'})`
                : 'Preview retrieval active over live catalog state. Connect MongoDB backend via VITE_API_BASE_URL for Atlas Vector Search + Gemini/OpenAI streaming.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleSyncKnowledge()}
            disabled={syncing}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E87516] hover:bg-[#C8600D] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
          >
            {syncing ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                Syncing...
              </>
            ) : (
              <>
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                Sync Knowledge Now
              </>
            )}
          </button>
        </div>

        {/* Real-time sync progress indicator */}
        {(syncing || syncStage) && (
          <div className="rounded-lg bg-[#FAF7F2] border border-[#E87516]/30 p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm">
              {syncStage === 'error' ? (
                <AlertCircle className="w-4 h-4 text-[#E87516]" />
              ) : syncStage === 'complete' ? (
                <CheckCircle className="w-4 h-4 text-[#228B22]" />
              ) : (
                <Loader2 className="w-4 h-4 animate-spin text-[#E87516]" />
              )}
              <span className="font-medium text-[#35251D]">
                {syncStage === 'starting' && 'Initializing...'}
                {syncStage === 'collecting' && 'Collecting documents...'}
                {syncStage === 'cleaning' && 'Cleaning orphaned vectors...'}
                {syncStage === 'embedding' && 'Generating embeddings...'}
                {syncStage === 'complete' && 'Sync completed successfully'}
                {syncStage === 'error' && 'Sync failed'}
              </span>
            </div>
            {syncProgress && (
              <p className="text-xs text-[#665045] ml-6">{syncProgress}</p>
            )}
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
          <div className="rounded-xl bg-[#FAF7F2] border border-[#E5DDD0] p-3">
            <p className="text-[11px] text-[#665045]">Indexed Pujas</p>
            <p className="font-display text-xl font-bold text-[#35251D] tabular-nums">
              {backendEnabled ? (syncStatus?.byType?.PUJA ?? 0) : pujas.length}
            </p>
          </div>
          <div className="rounded-xl bg-[#FAF7F2] border border-[#E5DDD0] p-3">
            <p className="text-[11px] text-[#665045]">Categories</p>
            <p className="font-display text-xl font-bold text-[#35251D] tabular-nums">
              {backendEnabled ? (syncStatus?.byType?.CATEGORY ?? 0) : categories.length}
            </p>
          </div>
          <div className="rounded-xl bg-[#FAF7F2] border border-[#E5DDD0] p-3">
            <p className="text-[11px] text-[#665045]">Active Pandits</p>
            <p className="font-display text-xl font-bold text-[#35251D] tabular-nums">
              {backendEnabled ? (syncStatus?.byType?.PANDIT ?? 0) : activePanditCount}
            </p>
          </div>
          <div className="rounded-xl bg-[#FAF7F2] border border-[#E5DDD0] p-3">
            <p className="text-[11px] text-[#665045]">Total Vectors</p>
            <p className="font-display text-xl font-bold text-[#701F27] tabular-nums">
              {backendEnabled
                ? (syncStatus?.byStatus?.INDEXED ?? 0)
                : pujas.length + categories.length + activePanditCount}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm pt-2 border-t border-[#E5DDD0]">
          <div className="rounded-xl bg-[#FAF7F2] border border-[#E5DDD0] p-3">
            <p className="text-[11px] text-[#665045]">Indexed</p>
            <p className="font-display text-xl font-bold text-[#228B22] tabular-nums">
              {backendEnabled ? (syncStatus?.byStatus?.INDEXED ?? 0) : pujas.length + categories.length + activePanditCount}
            </p>
          </div>
          <div className="rounded-xl bg-[#FAF7F2] border border-[#E5DDD0] p-3">
            <p className="text-[11px] text-[#665045]">Pending</p>
            <p className="font-display text-xl font-bold text-[#E87516] tabular-nums">
              {backendEnabled ? (syncStatus?.byStatus?.PENDING ?? 0) : 0}
            </p>
          </div>
          <div className="rounded-xl bg-[#FAF7F2] border border-[#E5DDD0] p-3">
            <p className="text-[11px] text-[#665045]">Failed</p>
            <p className="font-display text-xl font-bold text-[#DC2626] tabular-nums">
              {backendEnabled ? (syncStatus?.byStatus?.FAILED ?? 0) : 0}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm pt-2">
          <div className="rounded-xl bg-[#FAF7F2] border border-[#E5DDD0] p-3">
            <p className="text-[11px] text-[#665045]">Queue Depth</p>
            <p className="font-display text-xl font-bold text-[#35251D] tabular-nums">
              {backendEnabled ? (syncStatus?.queueDepth ?? 0) : 0}
            </p>
          </div>
          <div className="rounded-xl bg-[#FAF7F2] border border-[#E5DDD0] p-3">
            <p className="text-[11px] text-[#665045]">Last Sync Status</p>
            <p className="font-display text-lg font-bold text-[#701F27] tabular-nums">
              {backendEnabled ? (syncStatus?.syncMeta?.lastSyncStatus ?? 'IDLE') : 'N/A'}
            </p>
          </div>
          <div className="rounded-xl bg-[#FAF7F2] border border-[#E5DDD0] p-3">
            <p className="text-[11px] text-[#665045]">Last Sync</p>
            <p className="font-display text-lg font-bold text-[#701F27] tabular-nums">
              {backendEnabled && syncStatus?.syncMeta?.lastFullSyncAt
                ? new Date(syncStatus.syncMeta.lastFullSyncAt).toLocaleString()
                : 'Never'}
            </p>
          </div>
        </div>

        {(syncStatus?.syncMeta?.lastSyncSummary || chatbotSettings.syncMeta?.lastSyncSummary) && (
          <p className="text-xs text-[#665045]">
            Last sync: {syncStatus?.syncMeta?.lastSyncSummary || chatbotSettings.syncMeta?.lastSyncSummary}
          </p>
        )}
      </div>
    </div>
  );
}
