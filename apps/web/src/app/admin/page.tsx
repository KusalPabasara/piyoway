'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getAdminDashboard } from '../../services/admin.service';

interface DashboardData {
  counts: {
    totalUsers: number;
    totalPois: number;
    totalItineraries: number;
    totalReviews: number;
    activeTrips: number;
    totalGuides?: number;
    totalVisitEvents?: number;
    [key: string]: number | undefined;
  };
  recentUsers: Array<{
    id: string;
    email: string;
    role: string;
    createdAt: string;
    profile?: { fullName?: string };
  }>;
  topPois: Array<{
    id: string;
    title: string;
    status: string;
    category?: { name: string };
    _count?: { itineraryItems: number };
  }>;
  signupsByMonth: Record<string, number>;
  reviewsByStatus: Array<{ status: string; count: number }>;
  popularPaths?: Array<{ path: string; count: number }>;
  guideApplications?: Array<{ status: string; count: number }>;
  tripCartUsage?: {
    totalTripsCreated: number;
    tripsWithItems: number;
    completionRate: number;
    byStatus: Array<{ status: string; count: number }>;
  };
}

const STAT_CARDS = [
  {
    key: 'totalUsers',
    label: 'Total Users',
    gradient: 'from-primary to-primary/80',
    iconBg: 'bg-white/20',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
      </svg>
    ),
    href: '/admin/users',
  },
  {
    key: 'totalPois',
    label: 'Total Places',
    gradient: 'from-accent to-accent/80',
    iconBg: 'bg-white/20',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
      </svg>
    ),
    href: '/explore',
  },
  {
    key: 'totalItineraries',
    label: 'Total Trips',
    gradient: 'from-secondary to-secondary/80',
    iconBg: 'bg-white/20',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
      </svg>
    ),
    href: '/admin/itineraries',
  },
  {
    key: 'totalReviews',
    label: 'Reviews',
    gradient: 'from-blue-500 to-blue-500/80',
    iconBg: 'bg-white/20',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
      </svg>
    ),
    href: '/admin/reviews',
  },
  {
    key: 'activeTrips',
    label: 'Active Trips',
    gradient: 'from-emerald-500 to-emerald-500/80',
    iconBg: 'bg-white/20',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" />
      </svg>
    ),
    href: '/admin/itineraries',
  },
  {
    key: 'totalGuides',
    label: 'Guides',
    gradient: 'from-teal-500 to-teal-500/80',
    iconBg: 'bg-white/20',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17.982 18.725A7.488 7.488 0 0012 15.75a7.488 7.488 0 00-5.982 2.975m11.963 0a9 9 0 10-11.963 0m11.963 0A8.966 8.966 0 0112 21a8.966 8.966 0 01-5.982-2.275" />
      </svg>
    ),
    href: '/admin/guides',
  },
  {
    key: 'totalVisitEvents',
    label: 'User Visits',
    gradient: 'from-indigo-500 to-indigo-500/80',
    iconBg: 'bg-white/20',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 006 16.5h12m-12 0l2.25 2.25M6 16.5l2.25-2.25M20.25 3v11.25A2.25 2.25 0 0118 16.5h-6" />
      </svg>
    ),
    href: '/admin/system',
  },
];

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminDashboard()
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="flex flex-col items-center gap-3">
          <span className="loading loading-spinner loading-lg text-primary" />
          <p className="text-sm text-base-content/40">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl bg-red-50 border border-red-100 p-6 text-center">
        <p className="text-red-600 font-medium">{error}</p>
      </div>
    );
  }

  if (!data) return null;

  const reviewColorMap: Record<string, { bg: string; text: string; dot: string }> = {
    VISIBLE: { bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500' },
    HIDDEN: { bg: 'bg-red-50', text: 'text-red-700', dot: 'bg-red-500' },
    PENDING: { bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-500' },
  };

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-display font-bold text-base-content tracking-tight">
          Welcome back
        </h1>
        <p className="text-sm text-base-content/50 mt-1">
          Here&apos;s what&apos;s happening with your platform today.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-7">
        {STAT_CARDS.map((card) => {
          const value = data.counts[card.key] ?? 0;
          return (
            <Link
              key={card.key}
              href={card.href}
              className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${card.gradient} p-5 text-white shadow-soft hover:shadow-card transition-all duration-300 hover:-translate-y-0.5`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] font-semibold text-white/60 uppercase tracking-wider">
                    {card.label}
                  </p>
                  <p className="mt-2 text-3xl font-bold tracking-tight">{value}</p>
                </div>
                <div className={`${card.iconBg} rounded-xl p-2.5`}>
                  {card.icon}
                </div>
              </div>
              <div className="absolute -bottom-4 -right-4 w-24 h-24 rounded-full bg-white/[0.06]" />
            </Link>
          );
        })}
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Users — 7 cols */}
        <div className="lg:col-span-7 rounded-2xl bg-white border border-black/[0.04] shadow-soft overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-black/[0.04]">
            <div>
              <h3 className="text-[15px] font-display font-bold text-base-content">Recent Users</h3>
              <p className="text-[11px] text-base-content/40 mt-0.5">Newest registrations</p>
            </div>
            <Link href="/admin/users" className="text-xs font-semibold text-primary hover:text-primary/70 transition-colors">
              View all &rarr;
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-black/[0.03]">
                  <th className="px-6 py-3 text-left text-[10px] font-bold text-base-content/40 uppercase tracking-wider">User</th>
                  <th className="px-4 py-3 text-left text-[10px] font-bold text-base-content/40 uppercase tracking-wider">Role</th>
                  <th className="px-4 py-3 text-left text-[10px] font-bold text-base-content/40 uppercase tracking-wider">Joined</th>
                </tr>
              </thead>
              <tbody>
                {data.recentUsers.map((u, i) => (
                  <tr key={u.id} className={`hover:bg-primary/[0.02] transition-colors ${i < data.recentUsers.length - 1 ? 'border-b border-black/[0.03]' : ''}`}>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 text-primary text-xs font-bold">
                          {u.email.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-[13px] font-semibold text-base-content">
                            {u.profile?.fullName || u.email.split('@')[0]}
                          </p>
                          <p className="text-[11px] text-base-content/40">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-base-200/60 text-[10px] font-bold uppercase tracking-wider text-base-content/60">
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-[12px] text-base-content/50">
                      {new Date(u.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Reviews by Status + Signups — 5 cols */}
        <div className="lg:col-span-5 space-y-6">
          {/* Reviews by Status */}
          <div className="rounded-2xl bg-white border border-black/[0.04] shadow-soft overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-black/[0.04]">
              <div>
                <h3 className="text-[15px] font-display font-bold text-base-content">Review Status</h3>
                <p className="text-[11px] text-base-content/40 mt-0.5">Moderation overview</p>
              </div>
              <Link href="/admin/reviews" className="text-xs font-semibold text-primary hover:text-primary/70 transition-colors">
                Manage &rarr;
              </Link>
            </div>
            <div className="p-6">
              {data.reviewsByStatus.length === 0 ? (
                <p className="text-sm text-base-content/40 text-center py-4">No reviews yet</p>
              ) : (
                <div className="grid grid-cols-3 gap-3">
                  {data.reviewsByStatus.map((r) => {
                    const colors = reviewColorMap[r.status] || { bg: 'bg-base-200', text: 'text-base-content', dot: 'bg-base-400' };
                    return (
                      <div key={r.status} className={`${colors.bg} rounded-xl p-4 text-center`}>
                        <p className={`text-2xl font-bold ${colors.text}`}>{r.count}</p>
                        <div className="flex items-center justify-center gap-1.5 mt-1.5">
                          <span className={`w-1.5 h-1.5 rounded-full ${colors.dot}`} />
                          <span className={`text-[10px] font-bold uppercase tracking-wider ${colors.text}/70`}>
                            {r.status}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Signups by Month */}
          <div className="rounded-2xl bg-white border border-black/[0.04] shadow-soft overflow-hidden">
            <div className="px-6 py-4 border-b border-black/[0.04]">
              <h3 className="text-[15px] font-display font-bold text-base-content">Signups Trend</h3>
              <p className="text-[11px] text-base-content/40 mt-0.5">Last 6 months</p>
            </div>
            <div className="p-6">
              {Object.keys(data.signupsByMonth).length === 0 ? (
                <p className="text-sm text-base-content/40 text-center py-4">No signup data yet</p>
              ) : (
                <div className="space-y-3">
                  {Object.entries(data.signupsByMonth).map(([month, count]) => {
                    const max = Math.max(...Object.values(data.signupsByMonth), 1);
                    const pct = Math.round((count / max) * 100);
                    return (
                      <div key={month} className="flex items-center gap-3">
                        <span className="w-16 text-[11px] text-base-content/50 font-medium tabular-nums">{month}</span>
                        <div className="flex-1">
                          <div className="h-2.5 rounded-full bg-primary/[0.06] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-primary to-primary/70 transition-all duration-500"
                              style={{ width: `${Math.max(pct, 4)}%` }}
                            />
                          </div>
                        </div>
                        <span className="w-8 text-right text-[12px] font-bold text-base-content/70 tabular-nums">{count}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Top Places */}
        <div className="lg:col-span-7 rounded-2xl bg-white border border-black/[0.04] shadow-soft overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-black/[0.04]">
            <div>
              <h3 className="text-[15px] font-display font-bold text-base-content">Top Places</h3>
              <p className="text-[11px] text-base-content/40 mt-0.5">Most used in trip itineraries</p>
            </div>
            <Link href="/explore" className="text-xs font-semibold text-primary hover:text-primary/70 transition-colors">
              View all &rarr;
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-black/[0.03]">
                  <th className="px-6 py-3 text-left text-[10px] font-bold text-base-content/40 uppercase tracking-wider">#</th>
                  <th className="px-4 py-3 text-left text-[10px] font-bold text-base-content/40 uppercase tracking-wider">Place Name</th>
                  <th className="px-4 py-3 text-left text-[10px] font-bold text-base-content/40 uppercase tracking-wider">Category</th>
                  <th className="px-4 py-3 text-left text-[10px] font-bold text-base-content/40 uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 text-right text-[10px] font-bold text-base-content/40 uppercase tracking-wider">Trip Usage</th>
                </tr>
              </thead>
              <tbody>
                {data.topPois.map((p, i) => (
                  <tr key={p.id} className={`hover:bg-primary/[0.02] transition-colors ${i < data.topPois.length - 1 ? 'border-b border-black/[0.03]' : ''}`}>
                    <td className="px-6 py-3.5">
                      <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-base-200/50 text-[11px] font-bold text-base-content/40">
                        {i + 1}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-[13px] font-semibold text-base-content">{p.title}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="text-[12px] font-medium text-base-content/60">
                        {p.category?.name || '-'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${p.status === 'PUBLISHED' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                        }`}>
                        <span className={`w-1 h-1 rounded-full ${p.status === 'PUBLISHED' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <span className="inline-flex items-center justify-center min-w-[32px] px-2 py-0.5 rounded-full bg-primary/[0.08] text-primary text-[12px] font-bold">
                        {p._count?.itineraryItems ?? 0}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl bg-white border border-black/[0.04] shadow-soft overflow-hidden">
          <div className="px-6 py-4 border-b border-black/[0.04]">
            <h3 className="text-[15px] font-display font-bold text-base-content">Popular Paths</h3>
            <p className="text-[11px] text-base-content/40 mt-0.5">Most visited routes in the app</p>
          </div>
          <div className="p-6 space-y-3">
            {(data.popularPaths || []).length === 0 ? (
              <p className="text-sm text-base-content/40 text-center py-4">No visit data yet</p>
            ) : (
              (data.popularPaths || []).map((item) => (
                <div key={item.path} className="flex items-center gap-3">
                  <span className="w-28 text-[11px] font-mono text-base-content/60 truncate">{item.path}</span>
                  <div className="flex-1 h-2 rounded-full bg-primary/[0.08] overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary to-primary/70"
                      style={{ width: `${Math.max(5, (item.count / Math.max(...(data.popularPaths || [{ count: 1 }]).map((x) => x.count), 1)) * 100)}%` }}
                    />
                  </div>
                  <span className="w-8 text-right text-[12px] font-bold text-base-content/70">{item.count}</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="lg:col-span-3 rounded-2xl bg-white border border-black/[0.04] shadow-soft overflow-hidden">
          <div className="px-6 py-4 border-b border-black/[0.04]">
            <h3 className="text-[15px] font-display font-bold text-base-content">Guide Pipeline</h3>
            <p className="text-[11px] text-base-content/40 mt-0.5">Application review states</p>
          </div>
          <div className="p-6 space-y-3">
            {(data.guideApplications || []).map((item) => (
              <div key={item.status} className="flex items-center justify-between rounded-lg bg-base-200/40 px-3 py-2">
                <span className="text-[12px] font-semibold text-base-content/70">{item.status}</span>
                <span className="text-[13px] font-bold text-base-content">{item.count}</span>
              </div>
            ))}
            <a href="/admin/guide-applications" className="inline-flex text-xs font-semibold text-primary hover:text-primary/70 transition-colors">
              Review applications &rarr;
            </a>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl bg-white border border-black/[0.04] shadow-soft overflow-hidden">
          <div className="px-6 py-4 border-b border-black/[0.04]">
            <h3 className="text-[15px] font-display font-bold text-base-content">Trip Cart Usage</h3>
            <p className="text-[11px] text-base-content/40 mt-0.5">Adoption and completion overview</p>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-xl bg-primary/[0.05] p-4">
              <p className="text-[11px] uppercase tracking-wider text-base-content/40 font-bold">Trips Created</p>
              <p className="text-2xl font-bold text-base-content mt-1">{data.tripCartUsage?.totalTripsCreated ?? 0}</p>
            </div>
            <div className="rounded-xl bg-secondary/[0.08] p-4">
              <p className="text-[11px] uppercase tracking-wider text-base-content/40 font-bold">Trips With Items</p>
              <p className="text-2xl font-bold text-base-content mt-1">{data.tripCartUsage?.tripsWithItems ?? 0}</p>
            </div>
            <div className="rounded-xl bg-emerald-50 p-4">
              <p className="text-[11px] uppercase tracking-wider text-base-content/40 font-bold">Completion Rate</p>
              <p className="text-2xl font-bold text-base-content mt-1">{data.tripCartUsage?.completionRate ?? 0}%</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
