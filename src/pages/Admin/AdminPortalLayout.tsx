import { Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Banknote,
  BookOpen,
  CalendarDays,
  Car,
  CheckCircle2,
  ClipboardList,
  Clock,
  Compass,
  CreditCard,
  Flame,
  FolderKanban,
  FolderTree,
  Home,
  Images,
  LayoutDashboard,
  Mail,
  MessageSquare,
  MessageSquareText,
  Quote,
  Route,
  SearchCheck,
  Settings,
  SlidersHorizontal,
  UserCheck,
  Users,
} from 'lucide-react';
import { DashboardLayout, type DashboardNavItem } from '../../components/dashboard/DashboardLayout';
import { useAdminAuth } from '../../auth/AdminAuthContext';
import { useDataStore } from '../../context/DataStoreContext';
import { useAppContext } from '../../context/AppContext';

export function AdminPortalLayout() {
  const { admin, logout } = useAdminAuth();
  const { bookings, notifications, customerQueries } = useDataStore();
  const { showToast } = useAppContext();
  const navigate = useNavigate();

  const pendingCount = bookings.filter(
    (b) => b.status === 'PENDING' || b.status === 'UNDER_REVIEW'
  ).length;
  const unreadNotifs = notifications.filter(
    (n) => n.recipientRole === 'ADMIN' && !n.read
  ).length;
  const pendingQueries = customerQueries.filter((q) => q.status === 'PENDING').length;

  const navItems: DashboardNavItem[] = [
    { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard, end: true },
    { label: 'All Bookings', to: '/admin/bookings', icon: ClipboardList, end: true },
    {
      label: 'Pending Bookings',
      to: '/admin/bookings/pending',
      icon: Clock,
      badge: pendingCount,
    },
    { label: 'Confirmed Bookings', to: '/admin/bookings/confirmed', icon: CheckCircle2 },
    { label: 'Users Management', to: '/admin/users', icon: Users },
    { label: 'Pandit Management', to: '/admin/pandits', icon: UserCheck },
    { label: 'Puja Management', to: '/admin/pujas', icon: Flame },
    { label: 'Category Management', to: '/admin/categories', icon: FolderTree },
    { label: 'Blogs', to: '/admin/blogs', icon: BookOpen, end: false },
    { label: 'Blog Comments', to: '/admin/blog-comments', icon: MessageSquare },
    { label: 'Gallery', to: '/admin/gallery', icon: Images, end: true },
    { label: 'Gallery Categories', to: '/admin/gallery/categories', icon: FolderKanban },
    { label: 'Kundli Management', to: '/admin/kundli', icon: Compass, end: true },
    { label: 'Kundli Settings', to: '/admin/kundli/settings', icon: SlidersHorizontal },
    { label: 'Local Taxi Bookings', to: '/admin/taxi-bookings', icon: Car, end: true },
    { label: 'Long-Distance Cabs', to: '/admin/cab-bookings', icon: Route, end: true },
    { label: 'Homepage Management', to: '/admin/homepage', icon: Home, end: true },
    { label: 'Testimonials', to: '/admin/testimonials', icon: Quote, end: true },
    { label: 'Newsletter Subscribers', to: '/admin/newsletter', icon: Mail, end: true },
    { label: 'Calendar & Scheduling', to: '/admin/calendar', icon: CalendarDays },
    {
      label: 'Payments',
      to: '/admin/payments',
      icon: CreditCard,
      badge: bookings.filter((b) => b.paymentStatus === 'PAYMENT_DUE').length,
    },
    {
      label: 'Donations',
      to: '/admin/donations',
      icon: Banknote,
      end: true,
    },
    {
      label: 'Donation Categories',
      to: '/admin/donation-categories',
      icon: FolderTree,
    },
    {
      label: 'Notifications',
      to: '/admin/notifications',
      icon: Bell,
      badge: unreadNotifs,
    },
    {
      label: 'Customer Queries',
      to: '/admin/chat-queries',
      icon: MessageSquareText,
      badge: pendingQueries,
    },
    { label: 'Website SEO & Indexing', to: '/admin/website-seo', icon: SearchCheck, end: true },
    { label: 'Reports & Analytics', to: '/admin/reports', icon: BarChart3 },
    { label: 'Settings', to: '/admin/settings', icon: Settings },
  ];

  const handleLogout = () => {
    logout();
    showToast({
      type: 'info',
      title: 'Admin Logged Out',
      description: 'Administrator session has been cleared.',
    });
    navigate('/admin/login', { replace: true });
  };

  const initials = admin
    ? admin.fullName
        .split(' ')
        .map((p) => p.charAt(0))
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'AD';

  return (
    <DashboardLayout
      variant="admin"
      brandTitle="Ujjain Puja"
      brandSubtitle="Admin Command Center"
      userName={admin?.fullName ?? 'Administrator'}
      userMeta={admin?.title ?? 'Platform Admin'}
      email={admin?.email ?? undefined}
      alertNotifications={{
        role: 'ADMIN',
        recipientId: admin?.id ?? 'ALL_ADMINS',
      }}
      avatarInitials={initials}
      navItems={navItems}
      onLogout={handleLogout}
    >
      <Outlet />
    </DashboardLayout>
  );
}
