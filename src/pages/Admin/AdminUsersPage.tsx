import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { AccountStatusBadge } from '../../components/dashboard/StatusBadge';
import { ConfirmModal } from '../../components/dashboard/ConfirmModal';
import { DataTablePagination } from '../../components/dashboard/DataTablePagination';
import { useDataStore } from '../../context/DataStoreContext';
import { useAppContext } from '../../context/AppContext';
import { isSafeImageSrc } from '../../utils/validation';

export function AdminUsersPage() {
  const { users, bookings, updateUser } = useDataStore();
  const { showToast } = useAppContext();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  const [page, setPage] = useState(1);
  const [toggleTarget, setToggleTarget] = useState<{ id: string; name: string; next: 'ACTIVE' | 'INACTIVE' } | null>(null);
  const pageSize = 10;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...users]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .filter((u) => {
        if (statusFilter !== 'ALL' && u.status !== statusFilter) return false;
        if (!q) return true;
        return (
          u.id.toLowerCase().includes(q) ||
          `${u.firstName} ${u.lastName}`.toLowerCase().includes(q) ||
          u.username.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          (u.mobile && u.mobile.includes(q))
        );
      });
  }, [users, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const rows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleConfirmToggle = async () => {
    if (!toggleTarget) return;
    const result = await updateUser(toggleTarget.id, { status: toggleTarget.next });
    if (!result.ok) {
      showToast({
        type: 'error',
        title: 'Update Failed',
        description: result.error || `Could not ${toggleTarget.next === 'ACTIVE' ? 'activate' : 'deactivate'} ${toggleTarget.name}.`,
      });
      setToggleTarget(null);
      return;
    }
    showToast({
      type: 'info',
      title: `Account ${toggleTarget.next === 'ACTIVE' ? 'Activated' : 'Deactivated'}`,
      description: `${toggleTarget.name} is now ${toggleTarget.next.toLowerCase()}.`,
    });
    setToggleTarget(null);
  };

  return (
    <>
      <Seo
        title="Users Management | Admin | Ujjain Puja"
        description="View registered devotee accounts, booking counts, and manage active status."
        path="/admin/users"
      />

      <div className="space-y-5">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
            Users Management
          </h1>
          <p className="text-sm text-[#665045] mt-1">
            Registered devotee accounts only. Passwords are never exposed and roles cannot be escalated here.
          </p>
        </div>

        <div className="bg-white border border-[#E5DDD0] rounded-2xl p-4 flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="w-4 h-4 text-[#665045] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search ID, name, email, mobile..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm text-[#35251D]"
            />
          </div>
          <select
            aria-label="Filter account status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as 'ALL' | 'ACTIVE' | 'INACTIVE');
              setPage(1);
            }}
            className="px-3 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm text-[#35251D]"
          >
            <option value="ALL">All Status</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>

        <div className="bg-white border border-[#E5DDD0] rounded-2xl p-4 sm:p-5">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#EFE6D8] text-xs text-[#665045]">
                  <th className="py-2.5 pr-4 font-medium">User</th>
                  <th className="py-2.5 pr-4 font-medium">Username</th>
                  <th className="py-2.5 pr-4 font-medium">Email</th>
                  <th className="py-2.5 pr-4 font-medium">Registered</th>
                  <th className="py-2.5 pr-4 font-medium">Bookings</th>
                  <th className="py-2.5 pr-4 font-medium">Status</th>
                  <th className="py-2.5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5EFE6]">
                {rows.map((u) => {
                  const fullName = `${u.firstName} ${u.lastName}`;
                  const bookingCount = bookings.filter((b) => b.userId === u.id).length;
                  const initials = `${u.firstName.charAt(0)}${u.lastName.charAt(0)}`.toUpperCase();
                  return (
                    <tr key={u.id}>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-3">
                          {u.avatarUrl && isSafeImageSrc(u.avatarUrl) ? (
                            <img
                              src={u.avatarUrl}
                              alt={fullName}
                              className="w-9 h-9 rounded-full object-cover border border-[#D4A64A]/50 shrink-0"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-full bg-[#FBF2E4] text-[#701F27] flex items-center justify-center text-xs font-bold shrink-0">
                              {initials}
                            </div>
                          )}
                          <span className="font-medium text-[#35251D] whitespace-nowrap">
                            {fullName}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-xs font-semibold text-[#701F27] whitespace-nowrap">
                        @{u.username}
                      </td>
                      <td className="py-3 pr-4 text-xs">
                        <p className="text-[#35251D]">{u.email}</p>
                        {u.isEmailVerified === false && (
                          <span className="inline-block mt-0.5 text-[11px] font-medium text-amber-800 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded">
                            Unverified
                          </span>
                        )}
                      </td>
                      <td className="py-3 pr-4 text-xs text-[#665045] whitespace-nowrap tabular-nums">
                        {new Date(u.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="py-3 pr-4 font-semibold text-[#35251D] tabular-nums">
                        {bookingCount}
                      </td>
                      <td className="py-3 pr-4">
                        <AccountStatusBadge status={u.status} />
                      </td>
                      <td className="py-3 text-right whitespace-nowrap space-x-2">
                        <Link
                          to={`/admin/users/${encodeURIComponent(u.id)}`}
                          className="inline-flex px-2.5 py-1.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-xs font-medium text-[#35251D] hover:bg-[#FBF2E4]"
                        >
                          Details
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            setToggleTarget({
                              id: u.id,
                              name: fullName,
                              next: u.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE',
                            })
                          }
                          className={`inline-flex px-2.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                            u.status === 'ACTIVE'
                              ? 'border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100'
                              : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                          }`}
                        >
                          {u.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <DataTablePagination
            page={safePage}
            totalPages={totalPages}
            totalItems={filtered.length}
            onPageChange={setPage}
          />
        </div>
      </div>

      <ConfirmModal
        open={Boolean(toggleTarget)}
        title={`${toggleTarget?.next === 'ACTIVE' ? 'Activate' : 'Deactivate'} Devotee Account`}
        description={`Are you sure you want to set ${toggleTarget?.name ?? ''} to ${toggleTarget?.next ?? ''}?`}
        confirmLabel={toggleTarget?.next === 'ACTIVE' ? 'Activate' : 'Deactivate'}
        danger={toggleTarget?.next === 'INACTIVE'}
        onClose={() => setToggleTarget(null)}
        onConfirm={handleConfirmToggle}
      />
    </>
  );
}
