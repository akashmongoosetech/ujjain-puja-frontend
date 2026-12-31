import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react';
import type { PanditRecord } from '../../auth/authTypes';
import { Seo } from '../../components/common/Seo';
import { ConfirmModal } from '../../components/dashboard/ConfirmModal';
import { AccountStatusBadge, BookingStatusBadge } from '../../components/dashboard/StatusBadge';
import { useDataStore } from '../../context/DataStoreContext';
import { useAppContext } from '../../context/AppContext';

export function AdminPanditDetailPage() {
  const { panditId } = useParams<{ panditId: string }>();
  const navigate = useNavigate();
  const { pandits, bookings, updatePandit, deletePandit } = useDataStore();
  const { showToast } = useAppContext();
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const pandit = pandits.find((p) => p.id === panditId);
  if (!pandit) {
    return (
      <div className="bg-white border border-[#E5DDD0] rounded-2xl p-10 text-center space-y-3">
        <h1 className="font-display text-2xl font-bold text-[#35251D]">Pandit Not Found</h1>
        <Link to="/admin/pandits" className="text-sm font-semibold text-[#E87516]">
          Return to Pandits
        </Link>
      </div>
    );
  }

  const assigned = bookings.filter((b) => b.assignedPanditId === pandit.id);

  const handleAvailability = async (next: PanditRecord['availability']) => {
    const result = await updatePandit(pandit.id, { availability: next });
    if (!result.ok) {
      showToast({
        type: 'error',
        title: 'Update Failed',
        description: result.error || `Could not set availability to ${next.replace('_', ' ')}.`,
      });
      return;
    }
    showToast({
      type: 'success',
      title: 'Availability Updated',
      description: `${pandit.name} is now ${next.replace('_', ' ')}.`,
    });
  };

  const handleToggleStatus = async () => {
    const next = pandit.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    const result = await updatePandit(pandit.id, { status: next });
    if (!result.ok) {
      showToast({
        type: 'error',
        title: 'Update Failed',
        description: result.error || `Could not ${next === 'ACTIVE' ? 'activate' : 'deactivate'} ${pandit.name}.`,
      });
      return;
    }
    showToast({
      type: 'info',
      title: `Pandit ${next === 'ACTIVE' ? 'Activated' : 'Deactivated'}`,
      description: `${pandit.name} is now ${next.toLowerCase()}.`,
    });
  };

  const handleConfirmDelete = async () => {
    await deletePandit(pandit.id);
    showToast({
      type: 'info',
      title: 'Pandit Deleted',
      description: `${pandit.name} has been removed from the roster.`,
    });
    setConfirmDeleteOpen(false);
    navigate('/admin/pandits');
  };

  return (
    <>
      <Seo
        title={`${pandit.name} | Admin | Ujjain Puja`}
        description="Manage pandit availability and inspect assigned Ujjain puja schedules."
        path={`/admin/pandits/${pandit.id}`}
      />

      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/admin/pandits"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#701F27] hover:text-[#E87516]"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Pandits
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/admin/pandits/${encodeURIComponent(pandit.id)}/edit`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-xs font-semibold"
            >
              <Pencil className="w-3.5 h-3.5" /> Edit Pandit
            </Link>
            <button
              type="button"
              onClick={() => setConfirmDeleteOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100 text-xs font-semibold cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete
            </button>
          </div>
        </div>

        <div className="bg-white border border-[#E5DDD0] rounded-2xl p-6 flex flex-col md:flex-row md:items-start justify-between gap-5">
          <div className="flex items-start gap-4">
            <img
              src={pandit.avatarUrl}
              alt={pandit.name}
              className="w-20 h-20 rounded-xl object-cover border border-[#D4A64A] shrink-0"
            />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-bold text-[#701F27]">{pandit.name}</h1>
                <AccountStatusBadge status={pandit.status} />
              </div>
              <p className="text-sm text-[#665045] tabular-nums">
                {pandit.experienceYears} years experience · {pandit.mobile}
              </p>
              <p className="text-xs text-[#665045] max-w-xl leading-relaxed">{pandit.bio}</p>
              <div className="pt-2 grid sm:grid-cols-2 gap-x-6 gap-y-1 text-xs text-[#35251D]">
                <p>
                  <span className="text-[#665045]">Specializations:</span>{' '}
                  {pandit.specialization.join(', ')}
                </p>
                <p>
                  <span className="text-[#665045]">Languages:</span>{' '}
                  {pandit.languages.join(', ')}
                </p>
                <p className="sm:col-span-2">
                  <span className="text-[#665045]">Address:</span> {pandit.address}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2 min-w-[180px]">
            <label htmlFor="pnd-detail-avail" className="text-xs font-medium text-[#35251D]">
              Availability Status
            </label>
            <select
              id="pnd-detail-avail"
              value={pandit.availability}
              onChange={(e) => handleAvailability(e.target.value as PanditRecord['availability'])}
              className="px-3 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
            >
              <option value="AVAILABLE">Available</option>
              <option value="BUSY">Busy</option>
              <option value="ON_LEAVE">On Leave</option>
            </select>
            <button
              type="button"
              onClick={handleToggleStatus}
              className={`px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
                pandit.status === 'ACTIVE'
                  ? 'border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
              }`}
            >
              {pandit.status === 'ACTIVE' ? 'Deactivate Pandit' : 'Activate Pandit'}
            </button>
          </div>
        </div>

        <div className="bg-white border border-[#E5DDD0] rounded-2xl p-6">
          <h2 className="font-display text-xl font-semibold text-[#35251D] mb-4">
            Assigned Schedule ({assigned.length})
          </h2>
          {assigned.length === 0 ? (
            <p className="text-sm text-[#665045]">No bookings currently assigned to this pandit.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-[#EFE6D8] text-xs text-[#665045]">
                    <th className="py-2 pr-4 font-medium">Booking ID</th>
                    <th className="py-2 pr-4 font-medium">Puja</th>
                    <th className="py-2 pr-4 font-medium">Devotee</th>
                    <th className="py-2 pr-4 font-medium">Date & Time</th>
                    <th className="py-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5EFE6]">
                  {assigned.map((b) => (
                    <tr key={b.bookingId}>
                      <td className="py-3 pr-4">
                        <Link
                          to={`/admin/bookings/${encodeURIComponent(b.bookingId)}`}
                          className="font-semibold text-[#701F27] hover:underline tabular-nums"
                        >
                          {b.bookingId}
                        </Link>
                      </td>
                      <td className="py-3 pr-4 text-[#35251D]">{b.pujaName}</td>
                      <td className="py-3 pr-4 text-[#665045]">{b.userName}</td>
                      <td className="py-3 pr-4 text-xs text-[#35251D] tabular-nums">
                        {b.confirmedDate ?? b.preferredDate} · {b.confirmedTime ?? b.preferredTime}
                      </td>
                      <td className="py-3">
                        <BookingStatusBadge status={b.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        open={confirmDeleteOpen}
        title="Delete Pandit Profile"
        description={`Are you sure you want to remove "${pandit.name}"? Open bookings assigned to this pandit will be unassigned while completed booking history stays intact.`}
        confirmLabel="Delete Pandit"
        danger
        onClose={() => setConfirmDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
