import { useMemo } from 'react';
import { Download } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Seo } from '../../components/common/Seo';
import { useDataStore } from '../../context/DataStoreContext';
import { useAppContext } from '../../context/AppContext';
import { formatCurrency } from '../../utils/format';

export function AdminReportsPage() {
  const { bookings, pandits, users } = useDataStore();
  const { showToast } = useAppContext();

  const pujaRevenue = useMemo(() => {
    const map = new Map<string, number>();
    bookings
      .filter((b) => b.status !== 'CANCELLED' && b.status !== 'REJECTED')
      .forEach((b) => {
        map.set(b.pujaName, (map.get(b.pujaName) ?? 0) + b.amount);
      });
    return [...map.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7)
      .map(([name, revenue]) => ({ name: name.replace(' Puja', ''), revenue }));
  }, [bookings]);

  const handleExportCsv = () => {
    const header = ['BookingID', 'Puja', 'Package', 'PreferredDate', 'Status', 'PaymentStatus', 'AmountINR'];
    const escape = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const rows = bookings.map((b) =>
      [b.bookingId, b.pujaName, b.packageName, b.preferredDate, b.status, b.paymentStatus, b.amount]
        .map(escape)
        .join(',')
    );
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ujjain-puja-bookings-summary.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast({
      type: 'success',
      title: 'CSV Exported',
      description: 'Booking summary exported without private notes or credentials.',
    });
  };

  const totalBookingValue = bookings
    .filter((b) => b.status !== 'CANCELLED' && b.status !== 'REJECTED')
    .reduce((s, b) => s + b.amount, 0);

  return (
    <>
      <Seo
        title="Reports & Analytics | Admin | Ujjain Puja"
        description="Analyze booking revenue by ritual and export non-sensitive summary reports."
        path="/admin/reports"
      />

      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
              Reports & Analytics
            </h1>
            <p className="text-sm text-[#665045] mt-1">
              Aggregate metrics generated live from your frontend demo dataset.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-sm font-semibold cursor-pointer"
          >
            <Download className="w-4 h-4" /> Export Summary CSV
          </button>
        </div>

        <div className="grid sm:grid-cols-4 gap-4">
          <div className="bg-white border border-[#E5DDD0] rounded-xl p-4">
            <p className="text-xs text-[#665045]">Active Booking Value</p>
            <p className="font-display text-2xl font-bold text-[#701F27] mt-1 tabular-nums">
              {formatCurrency(totalBookingValue)}
            </p>
          </div>
          <div className="bg-white border border-[#E5DDD0] rounded-xl p-4">
            <p className="text-xs text-[#665045]">Total Bookings</p>
            <p className="font-display text-2xl font-bold text-[#35251D] mt-1 tabular-nums">
              {bookings.length}
            </p>
          </div>
          <div className="bg-white border border-[#E5DDD0] rounded-xl p-4">
            <p className="text-xs text-[#665045]">Registered Devotees</p>
            <p className="font-display text-2xl font-bold text-[#35251D] mt-1 tabular-nums">
              {users.length}
            </p>
          </div>
          <div className="bg-white border border-[#E5DDD0] rounded-xl p-4">
            <p className="text-xs text-[#665045]">Active Pandits</p>
            <p className="font-display text-2xl font-bold text-[#35251D] mt-1 tabular-nums">
              {pandits.filter((p) => p.status === 'ACTIVE').length}
            </p>
          </div>
        </div>

        <div className="bg-white border border-[#E5DDD0] rounded-2xl p-6">
          <h2 className="font-display text-lg font-semibold text-[#35251D] mb-4">
            Booking Value by Puja (Demo INR)
          </h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pujaRevenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFE6D8" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#35251D' }} />
                <YAxis tick={{ fontSize: 12, fill: '#665045' }} />
                <Tooltip formatter={(val) => formatCurrency(Number(val ?? 0))} />
                <Bar dataKey="revenue" fill="#E87516" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </>
  );
}
