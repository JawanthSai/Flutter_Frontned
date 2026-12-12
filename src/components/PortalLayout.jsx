import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  CheckCheck,
  ChevronDown,
  ChevronRight,
  Compass,
  Globe2,
  KeyRound,
  Landmark,
  LogOut,
  Menu,
  Pencil,
  Search,
  ShieldCheck,
  User,
  X
} from 'lucide-react';
import { formatRoleLabel } from '../services/civicBackend';
import { Avatar, Badge, Button } from './ui';

export const PortalLayout = ({
  user,
  language,
  onToggleLanguage,
  portalSettings,
  navSections,
  activeRoute,
  onNavigate,
  pageTitle,
  breadcrumbs = [],
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  notifications = [],
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onOpenProfileTab,
  onLogout,
  children
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleNavClick = (item) => {
    setMobileOpen(false);
    if (item.action === 'logout') {
      onLogout();
      return;
    }
    onNavigate(item.id);
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between">
      <div className="overflow-y-auto">
        <div
          className="flex h-16 cursor-pointer items-center gap-3 border-b border-slate-200 px-5"
          onClick={() => handleNavClick({ id: 'dashboard' })}
        >
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white shadow-xs">
            <Landmark className="size-5" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-bold text-slate-900">
              {portalSettings?.portalName || 'Swayam Vikasam'}
            </div>
            <div className="truncate text-[11px] font-medium text-slate-500">
              {formatRoleLabel(user.role, language)} Portal
            </div>
          </div>
        </div>

        <div className="space-y-5 px-3 py-4">
          {navSections.map((section) => (
            <div key={section.label}>
              <div className="px-3 pb-1.5 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                {section.label}
              </div>
              <nav className="space-y-0.5">
                {section.items.map((item) => {
                  const isActive = activeRoute === item.id;
                  const isLogout = item.action === 'logout';
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavClick(item)}
                      className={`flex w-full items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] transition-colors ${
                        isLogout
                          ? 'text-red-600 hover:bg-red-50'
                          : isActive
                            ? 'border border-blue-100 bg-blue-50 font-semibold text-blue-700'
                            : 'font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span className={isActive ? 'text-blue-600' : ''}>
                          {item.icon}
                        </span>
                        <span className="truncate">{item.label}</span>
                      </span>
                      {typeof item.badge === 'number' && item.badge > 0 && (
                        <span className="rounded-full bg-blue-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-slate-200 bg-slate-50/70 p-3.5">
        <div className="flex items-center gap-2.5">
          <Avatar name={user.name} size={9} initialColor="primary" />
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-bold text-slate-900">
              {user.name}
            </div>
            <div className="truncate text-[11px] text-slate-500">
              @{user.username || user.email}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="relative z-10 flex min-h-screen flex-col bg-transparent text-slate-900">
      {/* DigiLocker-style Top Government Utility Strip */}
      <div className="z-40 flex h-8 shrink-0 items-center justify-between bg-[#0f3460] px-4 text-[11px] font-medium text-white sm:px-6">
        <div className="flex items-center gap-2">
          <span className="inline-block size-2 rounded-full bg-[#00c2cb]" />
          <span>Government of Andhra Pradesh · Digital Citizen Governance</span>
        </div>
        <div className="hidden items-center gap-4 sm:flex">
          <span>Helpline: {portalSettings?.helplineNumber || '1902'}</span>
          <span className="text-white/40">|</span>
          <span>28 Districts Unified Portal</span>
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
        {/* Desktop Left Sidebar */}
        {sidebarOpen && (
          <aside className="sticky top-16 hidden h-[calc(100vh-2rem)] w-64 shrink-0 border-r border-slate-200/90 bg-white/82 backdrop-blur-md lg:block">
            {renderSidebarContent()}
          </aside>
        )}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="h-full w-72 border-r border-slate-200 bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-end border-b border-slate-200 px-3 py-2 lg:hidden">
              <Button
                isIcon
                variant="flat"
                color="neutral"
                className="size-8"
                onClick={() => setMobileOpen(false)}
              >
                <X className="size-4" />
              </Button>
            </div>
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200/90 bg-white/82 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              isIcon
              variant="flat"
              color="neutral"
              className="size-9 lg:hidden"
              aria-label="Open navigation menu"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="size-5 text-slate-700" />
            </Button>
            <Button
              isIcon
              variant="flat"
              color="neutral"
              className="hidden size-9 lg:inline-flex"
              aria-label="Toggle sidebar"
              onClick={() => setSidebarOpen((s) => !s)}
            >
              <Menu className="size-5 text-slate-700" />
            </Button>

            <div className="hidden items-center gap-2 sm:flex">
              <span className="text-sm font-bold text-slate-900">
                Government of Andhra Pradesh
              </span>
              <Badge color="primary" variant="soft">
                {formatRoleLabel(user.role, language)}
              </Badge>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Global Search */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onSearchSubmit?.();
              }}
              className="relative hidden md:block"
            >
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange?.(e.target.value)}
                placeholder="Search complaints, IDs, citizens..."
                className="h-9 w-64 rounded-lg border border-slate-200 bg-slate-50 pr-3 pl-9 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-hidden"
              />
            </form>

            {/* Live AP Map Shortcut */}
            <Button
              color={activeRoute === 'live-map' ? 'primary' : 'neutral'}
              variant={activeRoute === 'live-map' ? 'soft' : 'outlined'}
              className="h-9 px-2.5 text-xs"
              onClick={() => onNavigate('live-map')}
              aria-label="Open Live AP Map"
            >
              <Compass className="size-3.5 text-blue-600" />
              <span className="hidden sm:inline">AP Map</span>
            </Button>

            {/* Language Switch */}
            <Button
              color="neutral"
              variant="outlined"
              className="h-9 px-2.5 text-xs"
              onClick={onToggleLanguage}
            >
              <Globe2 className="size-3.5 text-slate-600" />
              <span className="hidden sm:inline">
                {language === 'en' ? 'తెలుగు' : 'English'}
              </span>
            </Button>

            {/* Notifications Dropdown */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileOpen(false);
                }}
                className="relative flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
              >
                <Bell className="size-4.5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-3 shadow-xl sm:w-96">
                  <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-xs font-bold text-slate-900">
                      Notifications ({unreadCount} unread)
                    </span>
                    <button
                      type="button"
                      onClick={() => onMarkAllNotificationsRead?.()}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:text-blue-700"
                    >
                      <CheckCheck className="size-3.5" />
                      <span>Mark all read</span>
                    </button>
                  </div>

                  <div className="max-h-72 space-y-1.5 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="py-6 text-center text-xs text-slate-400">
                        No notifications available.
                      </p>
                    ) : (
                      notifications.slice(0, 6).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            onMarkNotificationRead?.(n.id);
                            setNotifOpen(false);
                            onNavigate('notifications');
                          }}
                          className={`w-full rounded-lg border p-2.5 text-left transition ${
                            n.read
                              ? 'border-slate-100 bg-white hover:bg-slate-50'
                              : 'border-blue-100 bg-blue-50/70 hover:bg-blue-50'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-slate-900">
                              {n.title}
                            </span>
                            {!n.read && (
                              <span className="size-2 shrink-0 rounded-full bg-blue-600" />
                            )}
                          </div>
                          <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-600">
                            {n.message}
                          </p>
                          <span className="mt-1 block text-[10px] text-slate-400">
                            {n.createdAt}
                          </span>
                        </button>
                      ))
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      onNavigate('notifications');
                    }}
                    className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    View All Notifications
                  </button>
                </div>
              )}
            </div>

            {/* User Profile Dropdown (View Profile, Edit Profile, Change Password, Account Info, Logout) */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white py-1 pr-2.5 pl-1.5 text-left transition hover:bg-slate-50"
              >
                <Avatar name={user.name} size={7} initialColor="primary" />
                <div className="hidden text-left sm:block">
                  <div className="max-w-[130px] truncate text-xs font-semibold text-slate-900">
                    {user.name}
                  </div>
                  <div className="text-[10px] font-medium text-slate-500">
                    {formatRoleLabel(user.role, language)}
                  </div>
                </div>
                <ChevronDown className="size-3.5 text-slate-400" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
                  <div className="border-b border-slate-100 px-3 py-2">
                    <div className="truncate text-xs font-bold text-slate-900">
                      {user.name}
                    </div>
                    <div className="truncate text-[11px] text-slate-500">
                      {user.email}
                    </div>
                  </div>

                  <div className="py-1">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onOpenProfileTab?.('view');
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      <User className="size-3.5 text-blue-600" />
                      <span>View Profile</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onOpenProfileTab?.('edit');
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      <Pencil className="size-3.5 text-slate-600" />
                      <span>Edit Profile</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onOpenProfileTab?.('password');
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      <KeyRound className="size-3.5 text-slate-600" />
                      <span>Change Password</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onOpenProfileTab?.('account');
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      <ShieldCheck className="size-3.5 text-slate-600" />
                      <span>Account Information</span>
                    </button>
                  </div>

                  <div className="border-t border-slate-100 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onLogout();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="size-3.5" />
                      <span>Logout</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Dedicated Top-Right Logout Button (Desktop & Mobile) */}
            <Button
              color="error"
              variant="soft"
              className="h-9 shrink-0 px-2.5 text-xs sm:px-3"
              onClick={onLogout}
              aria-label="Logout"
            >
              <LogOut className="size-4" />
              <span>Logout</span>
            </Button>
          </div>
        </header>

        {/* Maintenance banner if set in System Settings */}
        {portalSettings?.maintenanceBanner && (
          <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs font-medium text-amber-800 sm:px-6">
            {portalSettings.maintenanceBanner}
          </div>
        )}

        {/* Main Content */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6">
          {/* Page Heading + Breadcrumbs */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <nav
                aria-label="Breadcrumb"
                className="mb-1 flex items-center gap-1 text-xs font-medium text-slate-500"
              >
                {breadcrumbs.map((crumb, idx) => (
                  <React.Fragment key={`${crumb}-${idx}`}>
                    {idx > 0 && <ChevronRight className="size-3.5 text-slate-400" />}
                    <span
                      className={
                        idx === breadcrumbs.length - 1
                          ? 'font-semibold text-blue-600'
                          : 'text-slate-500'
                      }
                    >
                      {crumb}
                    </span>
                  </React.Fragment>
                ))}
              </nav>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                {pageTitle}
              </h1>
            </div>
          </div>

          {children}
        </main>
      </div>
      </div>
    </div>
  );
};

