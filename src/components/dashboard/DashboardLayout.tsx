import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { LogOut, Menu, X, type LucideIcon } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { ToastContainer } from '../common/ToastContainer';
import { NotificationDropdown } from '../notifications/NotificationDropdown';
import { AlertNotificationBell } from '../notifications/AlertNotificationBell';
import { EmailInboxButton } from '../notifications/EmailInboxButton';

export interface DashboardNavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  badge?: number;
  end?: boolean;
}

interface DashboardLayoutProps {
  variant: 'user' | 'admin';
  brandTitle: string;
  brandSubtitle: string;
  userName: string;
  userMeta: string;
  avatarInitials: string;
  avatarUrl?: string;
  navItems: DashboardNavItem[];
  onLogout: () => void;
  children: React.ReactNode;
  notifications?: {
    items: any[];
    unreadCount: number;
    isLoading: boolean;
    onMarkRead: (id: string) => void;
    onMarkAllRead: () => void;
    role: 'USER' | 'ADMIN';
    recipientId: string;
  };
  alertNotifications?: {
    role: 'USER' | 'ADMIN';
    recipientId: string;
  };
  email?: string;
}

export function DashboardLayout({
  variant,
  brandTitle,
  brandSubtitle,
  userName,
  userMeta,
  avatarInitials,
  avatarUrl,
  navItems,
  onLogout,
  children,
  notifications,
  alertNotifications,
  email,
}: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);

  const isAdmin = variant === 'admin';
  const sidebarBg = isAdmin
    ? 'bg-[#261813] text-[#FFF9F0]'
    : 'bg-white text-[#35251D] border-r border-[#E8D9C3]';
  const mainBg = isAdmin ? 'bg-[#F8F5F0]' : 'bg-[#FFF9F0]';
  const activeClass = isAdmin
    ? 'bg-[#E87516] text-white'
    : 'bg-[#701F27] text-white';
  const inactiveClass = isAdmin
    ? 'text-[#FFF9F0]/75 hover:bg-white/10 hover:text-white'
    : 'text-[#35251D] hover:bg-[#FBF2E4]';

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      <div
        className={`h-16 px-5 flex items-center justify-between border-b shrink-0 ${
          isAdmin ? 'border-white/10' : 'border-[#E8D9C3]'
        }`}
      >
        <Link to="/" className="min-w-0">
          <span
            className={`font-display text-xl font-bold block leading-tight truncate ${
              isAdmin ? 'text-white' : 'text-[#701F27]'
            }`}
          >
            {brandTitle}
          </span>
          <span
            className={`text-[11px] block truncate ${
              isAdmin ? 'text-[#D4A64A]' : 'text-[#665045]'
            }`}
          >
            {brandSubtitle}
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className={`lg:hidden p-1.5 rounded-lg cursor-pointer ${
            isAdmin ? 'text-white/80 hover:bg-white/10' : 'text-[#35251D] hover:bg-[#FBF2E4]'
          }`}
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav aria-label={`${variant} sidebar navigation`} className="flex-1 overflow-y-auto p-3.5 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? activeClass : inactiveClass
                }`
              }
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </span>
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span
                  className={`px-1.5 py-0.5 text-[11px] font-semibold rounded tabular-nums ${
                    isAdmin ? 'bg-[#D4A64A] text-[#261813]' : 'bg-[#E87516] text-white'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div
        className={`p-3.5 border-t shrink-0 space-y-2 ${
          isAdmin ? 'border-white/10' : 'border-[#E8D9C3]'
        }`}
      >
        <div className="flex items-center gap-3 px-2 py-1.5">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={userName}
              className="w-9 h-9 rounded-full object-cover border border-[#D4A64A]/60 shrink-0"
            />
          ) : (
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                isAdmin ? 'bg-[#701F27] text-[#F3E4BE]' : 'bg-[#FBF2E4] text-[#701F27]'
              }`}
            >
              {avatarInitials}
            </div>
          )}
          <div className="min-w-0">
            <p className={`text-sm font-semibold truncate ${isAdmin ? 'text-white' : 'text-[#35251D]'}`}>
              {userName}
            </p>
            <p className={`text-[11px] truncate ${isAdmin ? 'text-white/60' : 'text-[#665045]'}`}>
              {userMeta}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className={`w-full flex items-center gap-2.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
            isAdmin
              ? 'text-[#F3E4BE] hover:bg-white/10'
              : 'text-[#701F27] hover:bg-[#FBF2E4]'
          }`}
        >
          <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen flex ${mainBg}`}>
      {/* Desktop Sidebar */}
      <aside className={`hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 z-40 ${sidebarBg}`}>
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-black/50 z-[65] lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.22 }}
              className={`fixed inset-y-0 left-0 w-72 max-w-[85vw] z-[70] lg:hidden shadow-2xl ${sidebarBg}`}
            >
              {renderSidebarContent()}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header
          className={`sticky top-0 z-30 h-16 px-4 sm:px-6 flex items-center justify-between gap-4 border-b ${
            isAdmin
              ? 'bg-white border-[#E5DDD0]'
              : 'bg-[#FFF9F0]/95 backdrop-blur-md border-[#E8D9C3]'
          }`}
        >
          {/* Left: Menu toggle + Portal title */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation sidebar"
              className="lg:hidden p-2 rounded-lg border border-[#E8D9C3] bg-white text-[#35251D] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <p className="text-xs text-[#665045] truncate">
              {isAdmin
                ? 'Administrator Portal'
                : 'Devotee Portal '}
            </p>
          </div>

          {/* Center: View Public Site */}
          <Link
            to="/"
            className="text-xs font-semibold text-[#701F27] hover:text-[#E87516] whitespace-nowrap shrink-0"
          >
            View Public Site
          </Link>

          {/* Right: Action icons (Bell + Email) aligned side by side */}
          <div className="flex items-center gap-2 shrink-0">
            {notifications && (
              <NotificationDropdown
                notifications={notifications.items}
                unreadCount={notifications.unreadCount}
                isLoading={notifications.isLoading}
                onMarkRead={notifications.onMarkRead}
                onMarkAllRead={notifications.onMarkAllRead}
                onOpenChange={setNotificationOpen}
                role={notifications.role}
                recipientId={notifications.recipientId}
              />
            )}
            {alertNotifications && (
              <AlertNotificationBell
                role={alertNotifications.role}
                recipientId={alertNotifications.recipientId}
              />
            )}
            {email && <EmailInboxButton email={email} />}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto min-w-0">
          {children}
        </main>
      </div>
      <ToastContainer />
    </div>
  );
}
