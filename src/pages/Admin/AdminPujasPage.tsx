import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Plus, Trash2 } from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { ConfirmModal } from '../../components/dashboard/ConfirmModal';
import { PujaModeBadge } from '../../components/puja/PujaModeBadge';
import { useDataStore } from '../../context/DataStoreContext';
import { useAppContext } from '../../context/AppContext';
import { formatCurrency } from '../../utils/format';
import { getEffectiveModeConfig } from '../../utils/pujaMode';

export function AdminPujasPage() {
  const { pujas, categories, deletePuja, updatePuja } = useDataStore();
  const { showToast } = useAppContext();
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);

  const categoryNameFor = (categoryId?: string, slug?: string) =>
    categories.find((c) => (c.id ?? `cat-${c.slug}`) === categoryId || c.slug === slug)?.name ?? slug ?? '—';

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    deletePuja(deleteTarget.id);
    showToast({
      type: 'info',
      title: 'Puja Removed',
      description: `${deleteTarget.name} has been removed from the catalog.`,
    });
    setDeleteTarget(null);
  };

  const handleTogglePuja = async (id: string, name: string, current: boolean) => {
    const next = !current;
    const result = await updatePuja(id, { isActive: next });
    if (!result.ok) {
      showToast({
        type: 'error',
        title: 'Update Failed',
        description: result.error || `Could not ${next ? 'publish' : 'unpublish'} ${name}.`,
      });
      return;
    }
    showToast({
      type: 'success',
      title: `Puja ${next ? 'Published' : 'Unpublished'}`,
      description: `${name} is now ${next ? 'visible' : 'hidden'} to devotees.`,
    });
  };

  return (
    <>
      <Seo
        title="Puja Management | Admin | Ujjain Puja"
        description="Manage the Ujjain Puja catalog, starting pricing, durations, and categories."
        path="/admin/pujas"
      />

      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
              Puja Management
            </h1>
            <p className="text-sm text-[#665045] mt-1 tabular-nums">
              {pujas.length} sacred pujas listed in the platform catalog
            </p>
          </div>
          <Link
            to="/admin/pujas/add"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" /> Add Puja
          </Link>
        </div>

        <div className="bg-white border border-[#E5DDD0] rounded-2xl p-4 sm:p-5">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#EFE6D8] text-xs text-[#665045]">
                  <th className="py-2.5 pr-4 font-medium">Puja</th>
                  <th className="py-2.5 pr-4 font-medium">Category</th>
                  <th className="py-2.5 pr-4 font-medium">Participation Modes</th>
                  <th className="py-2.5 pr-4 font-medium">Mode Pricing</th>
                  <th className="py-2.5 pr-4 font-medium">Duration</th>
                  <th className="py-2.5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5EFE6]">
                {pujas.map((p) => {
                  const cfg = getEffectiveModeConfig(p);
                  return (
                  <tr key={p.id}>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.image}
                          alt={p.imageAlt}
                          className="w-12 h-9 rounded-lg object-cover border border-[#E5DDD0] shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-[#35251D] truncate">{p.name}</p>
                          <p className="text-[11px] text-[#665045] font-mono truncate">/{p.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-xs text-[#665045]">
                      {categoryNameFor(p.categoryId, p.category)}
                    </td>
                    <td className="py-3 pr-4">
                      <div className="flex flex-wrap gap-1.5">
                        {cfg.onlineEnabled && <PujaModeBadge mode="ONLINE" compact />}
                        {cfg.offlineEnabled && <PujaModeBadge mode="OFFLINE" compact />}
                        {!cfg.onlineEnabled && !cfg.offlineEnabled && (
                          <span className="inline-flex px-2 py-0.5 rounded-md border border-rose-200 bg-rose-50 text-[11px] font-medium text-rose-800">
                            Closed
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-xs tabular-nums whitespace-nowrap space-y-0.5">
                      {cfg.onlineEnabled && (
                        <p className="text-indigo-800 font-medium">
                          Online: {formatCurrency(cfg.onlinePrice)}
                        </p>
                      )}
                      {cfg.offlineEnabled && (
                        <p className="text-[#701F27] font-medium">
                          Offline: {formatCurrency(cfg.offlinePrice)}
                        </p>
                      )}
                      {!cfg.onlineEnabled && !cfg.offlineEnabled && (
                        <p className="text-[#665045]">{formatCurrency(p.startingPrice)}</p>
                      )}
                    </td>
                    <td className="py-3 pr-4 text-xs text-[#35251D] whitespace-nowrap">
                      {p.duration}
                    </td>
                    <td className="py-3 text-right whitespace-nowrap space-x-2">
                      <Link
                        to={`/pujas/${encodeURIComponent(p.slug)}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E5DDD0] bg-white text-xs font-medium text-[#701F27] hover:bg-[#FBF2E4]"
                      >
                        <ExternalLink className="w-3 h-3" /> View
                      </Link>
                      <Link
                        to={`/admin/pujas/${encodeURIComponent(p.id)}/edit`}
                        className="inline-flex px-3 py-1.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-xs font-medium text-[#35251D] hover:bg-[#FBF2E4]"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleTogglePuja(p.id, p.name, Boolean(p.isActive))}
                        aria-label={Boolean(p.isActive) ? `Unpublish ${p.name}` : `Publish ${p.name}`}
                        className="inline-flex items-center px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors"
                      >
                        {Boolean(p.isActive) ? (
                          <span className="border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100">Unpublish</span>
                        ) : (
                          <span className="border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100">Publish</span>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget({ id: p.id, name: p.name })}
                        aria-label={`Delete ${p.name}`}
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
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Remove Puja from Catalog"
        description={`Are you sure you want to remove "${deleteTarget?.name ?? ''}"? Existing historical bookings will remain intact.`}
        confirmLabel="Remove"
        danger
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
