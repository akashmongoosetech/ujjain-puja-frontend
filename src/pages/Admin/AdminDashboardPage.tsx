import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Clock,
  Flame,
  IndianRupee,
  MessageSquare,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  AreaChart,
  Area,
} from 'recharts';
import { Seo } from '../../components/common/Seo';
import { BookingStatusBadge } from '../../components/dashboard/StatusBadge';
import { useDataStore } from '../../context/DataStoreContext';
import { formatCurrency } from '../../utils/format';
import { isPaidStatus } from '../../utils/paymentRules';
import { blogApi } from '../../services/blogApi';
import { dashboardApi } from '../../services/poojanApi';
import type { BlogDashboardStats } from '../../types/blog';

const STATUS_COLORS: Record<string, string> = {
  PENDING_PAYMENT: '#F59E0B',
  PENDING: '#D97706',
  UNDER_REVIEW: '#E87516',
  CONFIRMED: '#059669',
  PANDIT_ASSIGNED: '#4F46E5',
  SCHEDULED: '#0284C7',
  IN_PROGRESS: '#B45309',
  COMPLETED: '#0D9488',
  REJECTED: '#BE123C',
  CANCELLED: '#78716C',
};

export function AdminDashboardPage() {
  const { users, bookings, pandits, pujas } = useDataStore();
  const [blogStats, setBlogStats] = useState<BlogDashboardStats | null>(null);
  const [blogStatsUnavailable, setBlogStatsUnavailable] = useState(false);
  const [monthlyData, setMonthlyData] = useState<Array<{ month: string; bookings: number; revenue: number }>>([]);
  const [monthlyUnavailable, setMonthlyUnavailable] = useState(false);

  useEffect(() => {
    if (!blogApi.isEnabled()) {
      setBlogStatsUnavailable(true);
      return;
    }
    let cancelled = false;
    blogApi
      .fetchDashboardBlogStats()
      .then((res) => {
        if (cancelled) return;
        setBlogStats(res.data?.blogStats ?? null);
        setBlogStatsUnavailable(false);
      })
      .catch(() => {
        if (!cancelled) setBlogStatsUnavailable(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!dashboardApi) {
      setMonthlyUnavailable(true);
      return;
    }
    let cancelled = false;
    dashboardApi
      .monthly()
      .then((res) => {
        if (cancelled) return;
        setMonthlyData(res.data ?? []);
        setMonthlyUnavailable(false);
      })
      .catch(() => {
        if (!cancelled) setMonthlyUnavailable(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const metrics = useMemo(() => {
    const pending = bookings.filter((b) => b.status === 'PENDING' || b.status === 'UNDER_REVIEW').length;
    const confirmed = bookings.filter((b) =>
      ['CONFIRMED', 'PANDIT_ASSIGNED', 'SCHEDULED', 'IN_PROGRESS'].includes(b.status)
    ).length;
    const completed = bookings.filter((b) => b.status === 'COMPLETED').length;
    const activePandits = pandits.filter((p) => p.status === 'ACTIVE').length;
    const demoRevenue = bookings
      .filter((b) => isPaidStatus(b.paymentStatus))
      .reduce((acc, b) => acc + b.amount, 0);

    return {
      totalBookings: bookings.length,
      totalUsers: users.length,
      pending,
      confirmed,
      completed,
      activePandits,
      totalPujas: pujas.length,
      demoRevenue,
    };
  }, [users, bookings, pandits, pujas]);

  const popularPujas = useMemo(() => {
    const map = new Map<string, number>();
    bookings.forEach((b) => {
      map.set(b.pujaName, (map.get(b.pujaName) ?? 0) + 1);
    });
    return [...map.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, count]) => ({
        name: name.replace(' Puja', ''),
        count,
      }));
  }, [bookings]);

  const statusDistribution = useMemo(() => {
    const map = new Map<string, number>();
    bookings.forEach((b) => {
      map.set(b.status, (map.get(b.status) ?? 0) + 1);
    });
    return [...map.entries()].map(([status, value]) => ({
      name: status.replace('_', ' '),
      status,
      value,
    }));
  }, [bookings]);

  const recentBookings = useMemo(
    () => [...bookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6),
    [bookings]
  );

  const pendingApprovals = useMemo(
    () => bookings.filter((b) => b.status === 'PENDING' || b.status === 'UNDER_REVIEW').slice(0, 5),
    [bookings]
  );

  const upcomingScheduled = useMemo(
    () =>
      bookings
        .filter((b) => ['CONFIRMED', 'PANDIT_ASSIGNED', 'SCHEDULED'].includes(b.status))
        .slice(0, 5),
    [bookings]
  );

  const recentUsers = useMemo(
    () => [...users].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5),
    [users]
  );

  const kpis = [
    { label: 'Total Bookings', value: metrics.totalBookings, icon: ClipboardList, tone: 'bg-[#FBF2E4] text-[#701F27]' },
    { label: 'Pending Approvals', value: metrics.pending, icon: Clock, tone: 'bg-amber-50 text-amber-800' },
    { label: 'Confirmed / Active', value: metrics.confirmed, icon: CalendarCheck, tone: 'bg-emerald-50 text-emerald-800' },
    { label: 'Completed Pujas', value: metrics.completed, icon: CheckCircle2, tone: 'bg-teal-50 text-teal-800' },
    { label: 'Registered Devotees', value: metrics.totalUsers, icon: Users, tone: 'bg-sky-50 text-sky-800' },
    { label: 'Active Pandits', value: metrics.activePandits, icon: UserCheck, tone: 'bg-indigo-50 text-indigo-800' },
    { label: 'Puja Catalog', value: metrics.totalPujas, icon: Flame, tone: 'bg-[#FFF2E6] text-[#E87516]' },
    { label: 'Paid Revenue', value: formatCurrency(metrics.demoRevenue), icon: IndianRupee, tone: 'bg-emerald-50 text-emerald-900' },
  ];

  return (
    <>
      <Seo
        title="Admin Dashboard | Ujjain Puja"
        description="Overview of puja bookings, revenue analytics, pandit availability, and devotee accounts."
        path="/admin/dashboard"
      />

      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
              Admin Dashboard
            </h1>
            <p className="text-sm text-[#665045] mt-1">
              Live overview of Ujjain Puja bookings, devotees, pandits, and scheduled rituals.
            </p>
          </div>
          <Link
            to="/admin/bookings/pending"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-sm font-semibold whitespace-nowrap self-start sm:self-auto"
          >
            Review Pending ({metrics.pending}) <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 8 KPI Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="bg-white border border-[#E5DDD0] rounded-xl p-4 sm:p-5 flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs text-[#665045]">{item.label}</p>
                  <p className="font-display text-2xl font-bold text-[#35251D] mt-1 tabular-nums truncate">
                    {item.value}
                  </p>
                </div>
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${item.tone}`}>
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
              </div>
            );
          })}
        </section>

        {/* Dynamic Blog & Comments Statistics (MongoDB) */}
        <section className="bg-white border border-[#E5DDD0] rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#701F27]" aria-hidden="true" />
              <div>
                <h2 className="font-display text-lg font-semibold text-[#35251D]">
                  Blog & Comment Insights
                </h2>
                <p className="text-xs text-[#665045]">
                  Live statistics queried directly from MongoDB
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold">
              <Link to="/admin/blogs" className="text-[#701F27] hover:text-[#E87516]">
                Manage Blogs →
              </Link>
              <Link
                to="/admin/blog-comments"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#E5DDD0] text-[#35251D] hover:bg-[#FBF2E4]"
              >
                <MessageSquare className="w-3.5 h-3.5 text-[#E87516]" />
                Moderate Comments
              </Link>
            </div>
          </div>

          {blogStats ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {[
                { label: 'Total Blogs', value: blogStats.totalBlogs },
                { label: 'Published', value: blogStats.publishedBlogs },
                { label: 'Drafts', value: blogStats.draftBlogs },
                { label: 'Featured', value: blogStats.featuredBlogs },
                { label: 'Total Comments', value: blogStats.totalComments },
                { label: 'Pending Comments', value: blogStats.pendingComments },
                { label: 'Approved Comments', value: blogStats.approvedComments },
              ].map((stat) => (
                <div key={stat.label} className="p-3 rounded-xl bg-[#FAF7F2] border border-[#EFE6D8]">
                  <p className="text-[11px] text-[#665045]">{stat.label}</p>
                  <p className="font-display text-xl font-bold text-[#35251D] mt-0.5 tabular-nums">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#665045] bg-[#FAF7F2] border border-[#EFE6D8] rounded-xl px-4 py-3">
              {blogStatsUnavailable
                ? 'Connect the Express + MongoDB backend (VITE_API_BASE_URL) to display real-time blog and comment metrics.'
                : 'Loading live blog statistics...'}
            </p>
          )}
        </section>

        {/* Charts Row 1 */}
        <section className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white border border-[#E5DDD0] rounded-2xl p-5">
            <h2 className="font-display text-lg font-semibold text-[#35251D] mb-1">
              Monthly Booking Trends
            </h2>
            <p className="text-xs text-[#665045] mb-4">Historical demo baseline with live current month</p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFE6D8" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#665045' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#665045' }} />
                  <Tooltip />
                  <Bar dataKey="bookings" fill="#701F27" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white border border-[#E5DDD0] rounded-2xl p-5">
            <h2 className="font-display text-lg font-semibold text-[#35251D] mb-1">
              Revenue Analytics (Demo INR)
            </h2>
            <p className="text-xs text-[#665045] mb-4">Simulated booking value across recent months</p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFE6D8" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#665045' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#665045' }} />
                  <Tooltip formatter={(val) => formatCurrency(Number(val ?? 0))} />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#E87516"
                    fill="#E87516"
                    fillOpacity={0.18}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* Charts Row 2 */}
        <section className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white border border-[#E5DDD0] rounded-2xl p-5">
            <h2 className="font-display text-lg font-semibold text-[#35251D] mb-1">
              Popular Pujas
            </h2>
            <p className="text-xs text-[#665045] mb-4">Most booked rituals in the current store</p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={popularPujas} layout="vertical" margin={{ left: 24 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFE6D8" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: '#665045' }} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={110}
                    tick={{ fontSize: 11, fill: '#35251D' }}
                  />
                  <Tooltip />
                  <Bar dataKey="count" fill="#D4A64A" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white border border-[#E5DDD0] rounded-2xl p-5">
            <h2 className="font-display text-lg font-semibold text-[#35251D] mb-1">
              Booking Status Distribution
            </h2>
            <p className="text-xs text-[#665045] mb-4">Breakdown across workflow stages</p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusDistribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={88}
                    paddingAngle={2}
                  >
                    {statusDistribution.map((entry) => (
                      <Cell
                        key={entry.status}
                        fill={STATUS_COLORS[entry.status] ?? '#78716C'}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* Operational Tables */}
        <section className="grid xl:grid-cols-3 gap-6">
          {/* Recent Bookings */}
          <div className="xl:col-span-2 bg-white border border-[#E5DDD0] rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-semibold text-[#35251D]">Recent Bookings</h2>
              <Link to="/admin/bookings" className="text-xs font-semibold text-[#701F27] hover:text-[#E87516]">
                View All
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-[#EFE6D8] text-xs text-[#665045]">
                    <th className="py-2 pr-3 font-medium">ID</th>
                    <th className="py-2 pr-3 font-medium">Devotee</th>
                    <th className="py-2 pr-3 font-medium">Puja</th>
                    <th className="py-2 pr-3 font-medium">Amount</th>
                    <th className="py-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5EFE6]">
                  {recentBookings.map((b) => (
                    <tr key={b.bookingId}>
                      <td className="py-3 pr-3 whitespace-nowrap">
                        <Link
                          to={`/admin/bookings/${encodeURIComponent(b.bookingId)}`}
                          className="font-semibold text-[#701F27] hover:underline tabular-nums"
                        >
                          {b.bookingId}
                        </Link>
                      </td>
                      <td className="py-3 pr-3 text-[#35251D]">{b.userName}</td>
                      <td className="py-3 pr-3 text-[#665045]">{b.pujaName}</td>
                      <td className="py-3 pr-3 text-[#35251D] whitespace-nowrap tabular-nums">
                        {formatCurrency(b.amount)}
                      </td>
                      <td className="py-3">
                        <BookingStatusBadge status={b.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pending Approvals */}
          <div className="bg-white border border-[#E5DDD0] rounded-2xl p-5">
            <h2 className="font-display text-lg font-semibold text-[#35251D] mb-4">
              Pending Approvals
            </h2>
            {pendingApprovals.length === 0 ? (
              <p className="text-xs text-[#665045]">All booking requests are reviewed.</p>
            ) : (
              <ul className="space-y-3">
                {pendingApprovals.map((b) => (
                  <li key={b.bookingId} className="p-3 rounded-xl bg-[#FAF7F2] border border-[#EFE6D8]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#701F27] tabular-nums">{b.bookingId}</span>
                      <BookingStatusBadge status={b.status} />
                    </div>
                    <p className="text-sm font-medium text-[#35251D] mt-1">{b.pujaName}</p>
                    <p className="text-xs text-[#665045]">{b.userName} · {b.preferredDate}</p>
                    <Link
                      to={`/admin/bookings/${encodeURIComponent(b.bookingId)}`}
                      className="inline-block mt-2 text-xs font-semibold text-[#E87516] hover:text-[#701F27]"
                    >
                      Manage Booking →
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Bottom Summary Row */}
        <section className="grid lg:grid-cols-3 gap-6">
          <div className="bg-white border border-[#E5DDD0] rounded-2xl p-5">
            <h2 className="font-display text-lg font-semibold text-[#35251D] mb-3">
              Upcoming Scheduled
            </h2>
            <ul className="space-y-2.5 text-xs">
              {upcomingScheduled.map((b) => (
                <li key={b.bookingId} className="flex items-center justify-between gap-2 border-b border-[#F5EFE6] pb-2 last:border-b-0">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#35251D] truncate">{b.pujaName}</p>
                    <p className="text-[#665045]">{b.userName}</p>
                  </div>
                  <span className="text-[#701F27] font-medium whitespace-nowrap tabular-nums">
                    {b.confirmedDate ?? b.preferredDate}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white border border-[#E5DDD0] rounded-2xl p-5">
            <h2 className="font-display text-lg font-semibold text-[#35251D] mb-3">
              Pandit Availability
            </h2>
            <ul className="space-y-2.5 text-xs">
              {pandits.slice(0, 5).map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-2 border-b border-[#F5EFE6] pb-2 last:border-b-0">
                  <span className="font-medium text-[#35251D] truncate">{p.name}</span>
                  <span
                    className={`px-2 py-0.5 rounded font-medium ${
                      p.availability === 'AVAILABLE'
                        ? 'bg-emerald-50 text-emerald-800'
                        : p.availability === 'BUSY'
                        ? 'bg-amber-50 text-amber-800'
                        : 'bg-stone-100 text-stone-700'
                    }`}
                  >
                    {p.availability.replace('_', ' ')}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white border border-[#E5DDD0] rounded-2xl p-5">
            <h2 className="font-display text-lg font-semibold text-[#35251D] mb-3">
              New Registered Devotees
            </h2>
            <ul className="space-y-2.5 text-xs">
              {recentUsers.map((u) => (
                <li key={u.id} className="flex items-center justify-between gap-2 border-b border-[#F5EFE6] pb-2 last:border-b-0">
                  <div className="min-w-0">
                    <Link
                      to={`/admin/users/${encodeURIComponent(u.id)}`}
                      className="font-semibold text-[#35251D] hover:text-[#701F27] truncate block"
                    >
                      {u.firstName} {u.lastName}
                    </Link>
                    <p className="text-[#665045] truncate">{u.email}</p>
                  </div>
                  <span className="text-[#8B7567] tabular-nums shrink-0">{u.id}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </>
  );
}
