import { Outlet, useNavigate } from 'react-router-dom';
import {
  Bell,
  CalendarPlus,
  Car,
  ClipboardList,
  Compass,
  GitBranch,
  HelpCircle,
  KeyRound,
  LayoutDashboard,
  UserCircle,
} from 'lucide-react';
import { DashboardLayout, type DashboardNavItem } from '../../components/dashboard/DashboardLayout';
import { useUserAuth } from '../../auth/UserAuthContext';
import { useDataStore } from '../../context/DataStoreContext';
import { useAppContext } from '../../context/AppContext';
import { isSafeImageSrc } from '../../utils/validation';

export function UserPortalLayout() {
  const { user, logout } = useUserAuth();
  const { notifications } = useDataStore();
  const { showToast } = useAppContext();
  const navigate = useNavigate();

  const unreadCount = user
    ? notifications.filter(
        (n) => n.recipientRole === 'USER' && n.recipientId === user.id && !n.read
      ).length
    : 0;

  const navItems: DashboardNavItem[] = [
    { label: 'Dashboard', to: '/user/dashboard', icon: LayoutDashboard, end: true },
    { label: 'Book a Puja', to: '/book-puja', icon: CalendarPlus },
    { label: 'My Bookings', to: '/user/bookings', icon: ClipboardList },
    { label: 'Booking Tracking', to: '/user/booking-tracking', icon: GitBranch },
    { label: 'My Kundli Requests', to: '/user/kundli-requests', icon: Compass },
    { label: 'My Taxi & Cab Bookings', to: '/user/taxi-bookings', icon: Car },
    {
      label: 'Notifications',
      to: '/user/notifications',
      icon: Bell,
      badge: unreadCount,
    },
    { label: 'My Profile', to: '/user/profile', icon: UserCircle },
    { label: 'Change Password', to: '/user/change-password', icon: KeyRound },
    { label: 'Help & Support', to: '/user/support', icon: HelpCircle },
  ];

  const handleLogout = () => {
    logout();
    showToast({ type: 'info', title: 'Signed out', description: 'You have been logged out safely.' });
    navigate('/login', { replace: true });
  };

  const fullName = user ? `${user.firstName} ${user.lastName}` : 'Devotee';
  const initials = user
    ? `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase()
    : 'DV';

  return (
    <DashboardLayout
      variant="user"
      brandTitle="Ujjain Puja"
      brandSubtitle="Devotee Portal"
      userName={fullName}
      userMeta={user?.email ?? ''}
      email={user?.email ?? undefined}
      alertNotifications={{
        role: 'USER',
        recipientId: user?.id ?? 'ALL_ADMINS',
      }}
      avatarInitials={initials}
      avatarUrl={user?.avatarUrl && isSafeImageSrc(user.avatarUrl) ? user.avatarUrl : undefined}
      navItems={navItems}
      onLogout={handleLogout}
    >
      <Outlet />
    </DashboardLayout>
  );
}
