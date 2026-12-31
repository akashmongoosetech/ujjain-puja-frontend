import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import type { BookingWorkflowStatus } from '../../auth/authTypes';
import { Seo } from '../../components/common/Seo';
import { BookingStatusBadge, PaymentStatusBadge } from '../../components/dashboard/StatusBadge';
import { PujaModeBadge } from '../../components/puja/PujaModeBadge';
import { DataTablePagination } from '../../components/dashboard/DataTablePagination';
import { useDataStore } from '../../context/DataStoreContext';
import { formatCurrency } from '../../utils/format';

interface AdminBookingsPageProps {
  presetMode?: 'ALL' | 'PENDING' | 'CONFIRMED';
}

export function AdminBookingsPage({ presetMode = 'ALL' }: AdminBookingsPageProps) {
  const { bookings, pandits, pujas } = useDataStore();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | BookingWorkflowStatus>('ALL');
  const [modeFilter, setModeFilter] = useState<'ALL' | 'ONLINE' | 'OFFLINE' | 'LEGACY'>('ALL');
  const [pujaFilter, setPujaFilter] = useState('ALL');
  const [dateFilter, setDateFilter] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const title =
    presetMode === 'PENDING'
      ? 'Pending Bookings'
      : presetMode === 'CONFIRMED'
      ? 'Confirmed & Scheduled Bookings'
      : 'All Bookings';

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...bookings]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .filter((b) => {
        if (presetMode === 'PENDING' && !['PENDING', 'UNDER_REVIEW'].includes(b.status)) {
          return false;
        }
        if (
          presetMode === 'CONFIRMED' &&
          !['CONFIRMED', 'PANDIT_ASSIGNED', 'SCHEDULED', 'IN_PROGRESS'].includes(b.status)
        ) {
          return false;
        }
        if (presetMode === 'ALL' && statusFilter !== 'ALL' && b.status !== statusFilter) {
          return false;
        }
        if (modeFilter === 'ONLINE' && b.pujaMode !== 'ONLINE') return false;
        if (modeFilter === 'OFFLINE' && b.pujaMode !== 'OFFLINE') return false;
        if (modeFilter === 'LEGACY' && Boolean(b.pujaMode)) return false;
        if (pujaFilter !== 'ALL' && b.pujaSlug !== pujaFilter) return false;
        if (dateFilter && b.preferredDate !== dateFilter && b.confirmedDate !== dateFilter) {
          return false;
        }
        if (!q) return true;
        return (
          b.bookingId.toLowerCase().includes(q) ||
          b.userName.toLowerCase().includes(q) ||
          b.pujaName.toLowerCase().includes(q) ||
          b.devoteeDetails.mobile.toLowerCase().includes(q)
        );
      });
  }, [bookings, presetMode, statusFilter, modeFilter, pujaFilter, dateFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const rows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <>
      <Seo
        title={`${title} | Admin | Ujjain Puja`}
        description="Search, filter, assign pandits, and manage Ujjain puja bookings."
        path="/admin/bookings"
      />

      <div className="space-y-5">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">{title}</h1>
          <p className="text-sm text-[#665045] mt-1 tabular-nums">
            Showing {filtered.length} matching booking{filtered.length === 1 ? '' : 's'}
          </p>
        </div>

        {/* Filters */}
        <div
          className={`bg-white border border-[#E5DDD0] rounded-2xl p-4 grid sm:grid-cols-2 ${
            presetMode === 'ALL' ? 'lg:grid-cols-6' : 'lg:grid-cols-5'
          } gap-3`}
        >
          <div className="relative sm:col-span-2 lg:col-span-2">
            <Search className="w-4 h-4 text-[#665045] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search ID, customer, mobile..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm text-[#35251D]"
            />
          </div>

          <select
            aria-label="Filter by puja mode"
            value={modeFilter}
            onChange={(e) => {
              setModeFilter(e.target.value as 'ALL' | 'ONLINE' | 'OFFLINE' | 'LEGACY');
              setPage(1);
            }}
            className="px-3 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm text-[#35251D]"
          >
            <option value="ALL">All Modes</option>
            <option value="ONLINE">Online Puja</option>
            <option value="OFFLINE">Offline Puja</option>
            <option value="LEGACY">Legacy Bookings</option>
          </select>

          {presetMode === 'ALL' && (
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as 'ALL' | BookingWorkflowStatus);
                setPage(1);
              }}
              className="px-3 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm text-[#35251D]"
            >
              <option value="ALL">All Statuses</option>
              <option value="PENDING_PAYMENT">Pending Payment</option>
              <option value="PENDING">Pending</option>
              <option value="UNDER_REVIEW">Under Review</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="PANDIT_ASSIGNED">Pandit Assigned</option>
              <option value="SCHEDULED">Scheduled</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
              <option value="REJECTED">Rejected</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          )}

          <select
            aria-label="Filter by puja"
            value={pujaFilter}
            onChange={(e) => {
              setPujaFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm text-[#35251D]"
          >
            <option value="ALL">All Pujas</option>
            {pujas.map((p) => (
              <option key={p.id} value={p.slug}>
                {p.name}
              </option>
            ))}
          </select>

          <input
            type="date"
            aria-label="Filter by date"
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm text-[#35251D]"
          />
        </div>

        {/* Table */}
        <div className="bg-white border border-[#E5DDD0] rounded-2xl p-4 sm:p-5">
          {rows.length === 0 ? (
            <p className="text-sm text-[#665045] text-center py-8">
              No bookings match your filters.
            </p>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-[13px] text-left">
                  <thead>
                    <tr className="border-b border-[#EFE6D8] text-[11px] uppercase tracking-wide text-[#665045]">
                      <th className="py-2.5 pr-3 font-medium">Booking</th>
                      <th className="py-2.5 pr-3 font-medium">Customer</th>
                      <th className="py-2.5 pr-3 font-medium">Puja</th>
                      <th className="py-2.5 pr-3 font-medium">Mode</th>
                      <th className="py-2.5 pr-3 font-medium">Date</th>
                      <th className="py-2.5 pr-3 font-medium">Pandit</th>
                      <th className="py-2.5 pr-3 font-medium">Status</th>
                      <th className="py-2.5 font-medium text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F5EFE6]">
                    {rows.map((b) => {
                      const pandit = b.assignedPanditId
                        ? pandits.find((p) => p.id === b.assignedPanditId)
                        : undefined;
                      return (
                        <tr key={b.bookingId}>
                          <td className="py-3 pr-3 whitespace-nowrap">
                            <p className="font-semibold text-[#701F27] tabular-nums">{b.bookingId}</p>
                            <div className="mt-1">
                              <PaymentStatusBadge status={b.paymentStatus} />
                            </div>
                          </td>
                          <td className="py-3 pr-3">
                            <p className="font-medium text-[#35251D] leading-snug">{b.userName}</p>
                            <p className="text-[11px] text-[#665045] tabular-nums">
                              {b.devoteeDetails.mobile}
                            </p>
                          </td>
                          <td className="py-3 pr-3 max-w-[155px]">
                            <p className="text-[#35251D] leading-snug truncate" title={b.pujaName}>
                              {b.pujaName}
                            </p>
                            <p className="text-[11px] text-[#665045] tabular-nums">
                              {formatCurrency(b.amount)}
                            </p>
                          </td>
                          <td className="py-3 pr-3 whitespace-nowrap">
                            <PujaModeBadge mode={b.pujaMode} compact />
                          </td>
                          <td className="py-3 pr-3 whitespace-nowrap text-xs">
                            <p className="font-medium text-[#35251D] tabular-nums">
                              {b.confirmedDate ?? b.preferredDate}
                            </p>
                            <p className="text-[11px] text-[#665045]">{b.confirmedTime ?? b.preferredTime}</p>
                          </td>
                          <td className="py-3 pr-3 text-xs text-[#35251D] max-w-[120px]">
                            {pandit ? (
                              <span className="truncate block" title={pandit.name}>{pandit.name}</span>
                            ) : (
                              <span className="text-[#8B7567]">Unassigned</span>
                            )}
                          </td>
                          <td className="py-3 pr-3 whitespace-nowrap">
                            <BookingStatusBadge status={b.status} />
                          </td>
                          <td className="py-3 text-right whitespace-nowrap">
                            <Link
                              to={`/admin/bookings/${encodeURIComponent(b.bookingId)}`}
                              className="inline-flex items-center px-3 py-1.5 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-xs font-semibold"
                            >
                              Manage
                            </Link>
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
            </>
          )}
        </div>
      </div>
    </>
  );
}
