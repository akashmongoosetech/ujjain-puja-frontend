import { useState, type FormEvent } from 'react';
import { RotateCcw } from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { ConfirmModal } from '../../components/dashboard/ConfirmModal';
import { AdminChatbotSettingsSection } from '../../components/admin/AdminChatbotSettingsSection';
import { useDataStore } from '../../context/DataStoreContext';
import { useAppContext } from '../../context/AppContext';

export function AdminSettingsPage() {
  const { settings, updateSettings, resetDemoStore } = useDataStore();
  const { showToast } = useAppContext();

  const [platformName, setPlatformName] = useState(settings.platformName);
  const [supportPhone, setSupportPhone] = useState(settings.supportPhone);
  const [supportEmail, setSupportEmail] = useState(settings.supportEmail);
  const [taxRatePercent, setTaxRatePercent] = useState(settings.taxRatePercent);
  const [arrangementFeeInr, setArrangementFeeInr] = useState(settings.arrangementFeeInr);
  const [announcementBanner, setAnnouncementBanner] = useState(settings.announcementBanner);
  const [allowNewRegistrations, setAllowNewRegistrations] = useState(settings.allowNewRegistrations);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const result = await updateSettings({
      platformName: platformName.trim(),
      supportPhone: supportPhone.trim(),
      supportEmail: supportEmail.trim(),
      taxRatePercent: Number(taxRatePercent) || 0,
      arrangementFeeInr: Number(arrangementFeeInr) || 0,
      announcementBanner: announcementBanner.trim(),
      allowNewRegistrations,
    });
    if (!result.ok) {
      showToast({
        type: 'error',
        title: 'Settings Save Failed',
        description: result.error ?? 'Could not persist platform settings.',
      });
      return;
    }
    showToast({
      type: 'success',
      title: 'Settings Saved',
      description: 'Platform configuration updated on the server.',
    });
  };

  const handleReset = () => {
    resetDemoStore();
    setConfirmReset(false);
    showToast({
      type: 'info',
      title: 'Demo Data Reset',
      description: 'Users, bookings, pandits, and pujas restored to initial seed values.',
    });
  };

  return (
    <>
      <Seo
        title="Settings | Admin | Ujjain Puja"
        description="Configure platform contact info, demo tax/fee settings, and reset seed data."
        path="/admin/settings"
      />

      <div className="max-w-2xl space-y-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
            Platform Settings
          </h1>
          <p className="text-sm text-[#665045] mt-1">
            Manage platform metadata and booking fee defaults for this demo environment.
          </p>
        </div>

        <form
          onSubmit={handleSave}
          className="bg-white border border-[#E5DDD0] rounded-2xl p-6 space-y-4"
        >
          <div>
            <label htmlFor="set-name" className="block text-xs font-medium text-[#35251D] mb-1">
              Platform Name
            </label>
            <input
              id="set-name"
              value={platformName}
              onChange={(e) => setPlatformName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="set-phone" className="block text-xs font-medium text-[#35251D] mb-1">
                Support Phone
              </label>
              <input
                id="set-phone"
                value={supportPhone}
                onChange={(e) => setSupportPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="set-email" className="block text-xs font-medium text-[#35251D] mb-1">
                Support Email
              </label>
              <input
                id="set-email"
                type="email"
                value={supportEmail}
                onChange={(e) => setSupportEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="set-tax" className="block text-xs font-medium text-[#35251D] mb-1">
                Sample Tax Rate (%)
              </label>
              <input
                id="set-tax"
                type="number"
                min={0}
                max={28}
                value={taxRatePercent}
                onChange={(e) => setTaxRatePercent(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="set-fee" className="block text-xs font-medium text-[#35251D] mb-1">
                Arrangement Fee (INR)
              </label>
              <input
                id="set-fee"
                type="number"
                min={0}
                value={arrangementFeeInr}
                onChange={(e) => setArrangementFeeInr(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm tabular-nums"
              />
            </div>
          </div>

          <div>
            <label htmlFor="set-banner" className="block text-xs font-medium text-[#35251D] mb-1">
              Announcement Banner Text
            </label>
            <input
              id="set-banner"
              value={announcementBanner}
              onChange={(e) => setAnnouncementBanner(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
            />
          </div>

          <label className="flex items-center gap-2.5 text-sm text-[#35251D] cursor-pointer">
            <input
              type="checkbox"
              checked={allowNewRegistrations}
              onChange={(e) => setAllowNewRegistrations(e.target.checked)}
              className="rounded border-[#D9C6AA] accent-[#701F27]"
            />
            Allow new devotee account registrations
          </label>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-sm font-semibold cursor-pointer"
          >
            Save Settings
          </button>
        </form>

        <AdminChatbotSettingsSection />

        <div className="bg-white border border-rose-200 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#701F27]">Reset Demo Data</h2>
            <p className="text-xs text-[#665045] mt-0.5">
              Restore the initial 10 devotees, 20 bookings, 10 pandits, 20 pujas, and 15 notifications.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-rose-300 bg-rose-50 hover:bg-rose-100 text-xs font-semibold text-rose-900 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Reset Demo Store
          </button>
        </div>
      </div>

      <ConfirmModal
        open={confirmReset}
        title="Reset All Demo Data?"
        description="This will overwrite any new local bookings, edits, or devotee accounts with the original seed dataset."
        confirmLabel="Yes, Reset Data"
        danger
        onClose={() => setConfirmReset(false)}
        onConfirm={handleReset}
      />
    </>
  );
}
