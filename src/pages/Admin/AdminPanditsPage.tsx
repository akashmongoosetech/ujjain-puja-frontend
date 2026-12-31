import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Pencil, Plus, Trash2 } from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { ConfirmModal } from '../../components/dashboard/ConfirmModal';
import { AccountStatusBadge } from '../../components/dashboard/StatusBadge';
import { useDataStore } from '../../context/DataStoreContext';
import { useAppContext } from '../../context/AppContext';

export function AdminPanditsPage() {
  const { pandits, bookings, updatePandit, deletePandit } = useDataStore();
  const { showToast } = useAppContext();
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);

  const handleToggleStatus = async (id: string, name: string, current: 'ACTIVE' | 'INACTIVE') => {
    const next = current === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    const result = await updatePandit(id, { status: next });
    if (!result.ok) {
      showToast({
        type: 'error',
        title: 'Update Failed',
        description: result.error || `Could not ${next === 'ACTIVE' ? 'activate' : 'deactivate'} ${name}.`,
      });
      return;
    }
    showToast({
      type: 'info',
      title: `Pandit ${next === 'ACTIVE' ? 'Activated' : 'Deactivated'}`,
      description: `${name} is now ${next.toLowerCase()}.`,
    });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await deletePandit(deleteTarget.id);
    showToast({
      type: 'info',
      title: 'Pandit Deleted',
      description: `${deleteTarget.name} has been removed from the roster.`,
    });
    setDeleteTarget(null);
  };

  return (
    <>
      <Seo
        title="Pandit Management | Admin | Ujjain Puja"
        description="Manage Ujjain Vedic pandits, specializations, availability, and schedules."
        path="/admin/pandits"
      />

      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
              Pandit Management
            </h1>
            <p className="text-sm text-[#665045] mt-1 tabular-nums">
              {pandits.length} registered Vedic pandits in Ujjain
            </p>
          </div>
          <Link
            to="/admin/pandits/add"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" /> Add Pandit
          </Link>
        </div>

        {pandits.length === 0 ? (
          <div className="bg-white border border-[#E5DDD0] rounded-2xl p-10 text-center space-y-3">
            <p className="text-sm text-[#665045]">No pandits registered yet.</p>
            <Link
              to="/admin/pandits/add"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#E87516]"
            >
              <Plus className="w-4 h-4" /> Add your first pandit
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
            {pandits.map((p) => {
              const assignedCount = bookings.filter(
                (b) => b.assignedPanditId === p.id && !['CANCELLED', 'REJECTED'].includes(b.status)
              ).length;
              return (
                <article
                  key={p.id}
                  className="bg-white border border-[#E5DDD0] rounded-2xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start gap-3.5">
                      <img
                        src={p.avatarUrl}
                        alt={p.name}
                        className="w-14 h-14 rounded-xl object-cover border border-[#D4A64A]/60 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <h2 className="font-display text-lg font-bold text-[#701F27] truncate">
                          {p.name}
                        </h2>
                        <p className="text-xs text-[#665045] flex items-center gap-1 mt-0.5">
                          <Award className="w-3.5 h-3.5 text-[#E87516]" /> {p.experienceYears} yrs exp ·{' '}
                          {assignedCount} bookings
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <AccountStatusBadge status={p.status} />
                      <span
                        className={`px-2 py-0.5 rounded-md text-xs font-medium border ${
                          p.availability === 'AVAILABLE'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : p.availability === 'BUSY'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-stone-100 text-stone-700 border-stone-200'
                        }`}
                      >
                        {p.availability.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-[#665045]">
                      <strong>Specializations:</strong> {p.specialization.join(', ')}
                    </p>
                    <p className="text-xs text-[#665045]">
                      <strong>Languages:</strong> {p.languages.join(', ')}
                    </p>
                    <p className="text-xs text-[#665045] tabular-nums">
                      <strong>Mobile:</strong> {p.mobile}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#F5EFE6] flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/admin/pandits/${encodeURIComponent(p.id)}`}
                        className="font-semibold text-[#701F27] hover:text-[#E87516]"
                      >
                        Details
                      </Link>
                      <span className="text-[#D9C6AA]">|</span>
                      <Link
                        to={`/admin/pandits/${encodeURIComponent(p.id)}/edit`}
                        className="inline-flex items-center gap-1 font-semibold text-[#35251D] hover:text-[#E87516]"
                      >
                        <Pencil className="w-3 h-3" /> Edit
                      </Link>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(p.id, p.name, p.status)}
                        className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium cursor-pointer ${
                          p.status === 'ACTIVE'
                            ? 'border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                        }`}
                      >
                        {p.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget({ id: p.id, name: p.name })}
                        aria-label={`Delete ${p.name}`}
                        className="inline-flex items-center px-2 py-1 rounded-lg border border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Pandit Profile"
        description={`Are you sure you want to remove "${deleteTarget?.name ?? ''}"? Open bookings assigned to this pandit will be unassigned while completed booking history stays intact.`}
        confirmLabel="Delete Pandit"
        danger
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
