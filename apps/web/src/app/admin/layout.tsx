'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { useEffect, useState } from 'react';
import { ThemeToggle } from '../../components/ThemeToggle';

const NAV_ITEMS = [
  {
    href: '/admin',
    label: 'Dashboard',
    icon: 'dashboard',
  },
  {
    href: '/admin/users',
    label: 'Users',
    icon: 'group',
  },
  {
    href: '/admin/reviews',
    label: 'Reviews',
    icon: 'reviews',
  },
  {
    href: '/admin/itineraries',
    label: 'Itineraries',
    icon: 'calendar_month',
  },
  {
    href: '/admin/YourServices',
    label: 'Your Services',
    icon: 'room_service',
  },
  {
    href: '/admin/system',
    label: 'System',
    icon: 'settings',
  },
];

const isAdminOrSuperAdmin = (role: string) => role === 'ADMIN' || role === 'SUPERADMIN';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && (!user || !isAdminOrSuperAdmin(user.role))) {
      router.push('/');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#f5f6fa]">
        <div className="flex flex-col items-center gap-3">
          <span className="loading loading-spinner loading-lg text-primary" />
          <p className="text-sm text-base-content/40 font-medium">Loading admin...</p>
        </div>
      </div>
    );
  }

  if (!user || !isAdminOrSuperAdmin(user.role)) return null;

  const currentPage = NAV_ITEMS.find((item) =>
    item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href)
  );

  return (
    <div className="admin-layout-shell flex h-screen overflow-hidden font-sans">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-40 w-[260px] transform
          admin-side-shell
          transition-transform duration-300 ease-in-out
          lg:static lg:translate-x-0 flex flex-col shadow-xl
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* Logo */}
        <div className="admin-side-logo-wrap flex flex-col items-start px-6 py-6 border-b">
          <div className="relative h-14 w-44">
            <Image src="/images/logo1.webp" alt="Piyoway" fill className="navbar-logo-light object-contain object-left" priority unoptimized />
            <Image src="/images/logo2.webp" alt="Piyoway" fill className="navbar-logo-dark object-contain object-left" priority unoptimized />
          </div>
          <p className="admin-side-logo-subtitle mt-1 text-[10px] font-bold uppercase tracking-[0.16em]">Admin Dashboard</p>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-5">
          <p className="admin-side-menu-label px-3 mb-3 text-[10px] font-bold uppercase tracking-[0.15em]">Menu</p>
          <div className="flex flex-col gap-0.5">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === '/admin'
                  ? pathname === '/admin'
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`
                    group flex items-center gap-3.5 rounded-xl px-3 py-3.5 text-[15px] font-semibold
                    transition-all duration-200
                    ${isActive
                      ? 'admin-side-link-active shadow-sm'
                      : 'admin-side-link-idle'
                    }
                  `}
                >
                  <span className={`admin-side-icon-wrap flex items-center justify-center transition-all ${isActive
                      ? 'admin-side-icon-active shadow-sm'
                      : 'admin-side-icon-idle'
                    }`}>
                    <span className="material-symbols-rounded admin-side-google-icon">{item.icon}</span>
                  </span>
                  <span className="flex-1">{item.label}</span>
                  {isActive && (
                    <span className="admin-side-link-dot w-1.5 h-1.5 rounded-full" />
                  )}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* User */}
        <div className="admin-side-footer border-t p-4">
          <div className="admin-side-user-card flex items-center gap-3.5 rounded-2xl px-3.5 py-3.5">
            <div className="admin-side-user-avatar flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold shadow-sm overflow-hidden">
              {user.avatarUrl ? (
                <Image src={user.avatarUrl} alt="User avatar" width={40} height={40} className="h-full w-full object-cover" />
              ) : (
                user.email.charAt(0).toUpperCase()
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="admin-side-user-name truncate text-[13px] font-medium">{user.email.split('@')[0]}</p>
              <p className="admin-side-user-role text-[11px]">
                {user.role === 'SUPERADMIN' ? 'Super Admin' : 'Administrator'}
              </p>
            </div>
          </div>
          <Link
            href="/"
            className="admin-side-back-link mt-2 flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] transition-all"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />
            </svg>
            Back to Website
          </Link>
        </div>
      </aside>

      {/* Main */}
      <div className="flex flex-1 min-h-0 flex-col overflow-y-auto">
        {/* Top bar */}
        <header className="admin-topbar-glass sticky top-0 z-20 flex h-[60px] items-center gap-4 px-4 lg:px-8 shrink-0">
          <button
            className="flex items-center justify-center w-9 h-9 rounded-xl bg-base-200/50 hover:bg-base-200 text-base-content/50 transition-colors lg:hidden"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
            </svg>
          </button>
          <div className="flex-1">
            <h2 className="text-[17px] font-display font-bold text-base-content tracking-tight">
              {currentPage?.label || 'Admin'}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <span className="admin-topbar-live-badge hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 text-[10px] font-bold uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live
            </span>
            <span className="admin-topbar-version-badge hidden sm:flex px-2.5 py-1 rounded-full bg-primary/5 text-primary text-[10px] font-bold tracking-wide">
              v1.0
            </span>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1">
          <div className="max-w-[1440px] mx-auto p-5 lg:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
