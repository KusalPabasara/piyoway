'use client';

import { useEffect, useState } from 'react';
import { getSystemStats } from '../../../services/admin.service';

interface SystemStatsData {
  dbTables: Array<{ table: string; count: number }>;
  poiCategories: Array<{ category: string; count: number }>;
  userRoles: Array<{ role: string; count: number }>;
  tripStatuses: Array<{ status: string; count: number }>;
}

const ROLE_COLORS: Record<string, { bar: string; bg: string; text: string }> = {
  SUPERADMIN: { bar: 'from-amber-500 to-amber-400', bg: 'bg-amber-50', text: 'text-amber-600' },
  ADMIN: { bar: 'from-primary to-primary/70', bg: 'bg-primary/[0.06]', text: 'text-primary' },
  MODERATOR: { bar: 'from-accent to-accent/70', bg: 'bg-accent/[0.06]', text: 'text-accent' },
  TOURIST: { bar: 'from-secondary to-secondary/70', bg: 'bg-secondary/[0.06]', text: 'text-secondary' },
};

const STATUS_COLORS: Record<string, { gradient: string; icon: string }> = {
  ACTIVE: { gradient: 'from-emerald-500 to-emerald-400', icon: 'text-emerald-600' },
  PLANNING: { gradient: 'from-amber-500 to-amber-400', icon: 'text-amber-600' },
  PENDING: { gradient: 'from-amber-500 to-amber-400', icon: 'text-amber-600' },
  COMPLETED: { gradient: 'from-blue-500 to-blue-400', icon: 'text-blue-600' },
  DRAFT: { gradient: 'from-amber-500 to-amber-400', icon: 'text-amber-600' },
  CANCELLED: { gradient: 'from-red-500 to-red-400', icon: 'text-red-600' },
};

export default function AdminSystemPage() {
  const [data, setData] = useState<SystemStatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getSystemStats()
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-600 font-medium">{error}</div>
    );
  }

  if (!data) return null;

  const totalRecords = data.dbTables.reduce((sum, t) => sum + t.count, 0);
  const maxTableCount = Math.max(...data.dbTables.map((x) => x.count), 1);
  const totalUsers = data.userRoles.reduce((s, x) => s + x.count, 0) || 1;

  return (
    <div className="space-y-6 admin-system-page">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-display font-bold text-base-content tracking-tight">System</h1>
        <p className="text-sm text-base-content/50 mt-1">Database overview and system health</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-5 text-white shadow-soft relative overflow-hidden">
          <div className="absolute top-3 right-3 w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75" />
            </svg>
          </div>
          <p className="text-[11px] font-medium text-white/60 uppercase tracking-wider">Tables</p>
          <p className="text-3xl font-display font-bold mt-1">{data.dbTables.length}</p>
          <div className="absolute -bottom-4 -right-4 w-20 h-20 rounded-full bg-white/5" />
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-accent to-accent/80 p-5 text-white shadow-soft relative overflow-hidden">
          <div className="absolute top-3 right-3 w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 006 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0118 16.5h-2.25m-7.5 0h7.5m-7.5 0l-1 3m8.5-3l1 3m0 0l.5 1.5m-.5-1.5h-9.5m0 0l-.5 1.5" />
            </svg>
          </div>
          <p className="text-[11px] font-medium text-white/60 uppercase tracking-wider">Total Records</p>
          <p className="text-3xl font-display font-bold mt-1">{totalRecords.toLocaleString()}</p>
          <div className="absolute -bottom-4 -right-4 w-20 h-20 rounded-full bg-white/5" />
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-400 p-5 text-white shadow-soft relative overflow-hidden">
          <div className="absolute top-3 right-3 w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
            </svg>
          </div>
          <p className="text-[11px] font-medium text-white/60 uppercase tracking-wider">System Status</p>
          <p className="text-xl font-display font-bold mt-2">Healthy</p>
          <p className="text-[11px] text-white/50 mt-0.5">All services operational</p>
          <div className="absolute -bottom-4 -right-4 w-20 h-20 rounded-full bg-white/5" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Database Tables */}
        <div className="admin-system-panel rounded-2xl bg-white border border-black/[0.04] shadow-soft overflow-hidden">
          <div className="admin-system-panel-head px-6 py-4 border-b border-black/[0.04]">
            <h3 className="text-[14px] font-display font-bold text-base-content">Database Tables</h3>
            <p className="text-[11px] text-base-content/40 mt-0.5">Row counts per table</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-black/[0.04]">
                  <th className="px-6 py-3 text-left text-[10px] font-bold text-base-content/40 uppercase tracking-wider">Table</th>
                  <th className="px-4 py-3 text-right text-[10px] font-bold text-base-content/40 uppercase tracking-wider w-20">Rows</th>
                  <th className="px-6 py-3 text-left text-[10px] font-bold text-base-content/40 uppercase tracking-wider w-40">Distribution</th>
                </tr>
              </thead>
              <tbody>
                {data.dbTables.map((t, i) => {
                  const pct = Math.round((t.count / maxTableCount) * 100);
                  return (
                    <tr key={t.table} className={`admin-system-row hover:bg-primary/[0.015] transition-colors ${i < data.dbTables.length - 1 ? 'border-b border-black/[0.03]' : ''}`}>
                      <td className="px-6 py-2.5">
                        <span className="text-[12px] font-mono font-medium text-base-content/80">{t.table}</span>
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <span className="text-[12px] font-bold text-base-content tabular-nums">{t.count.toLocaleString()}</span>
                      </td>
                      <td className="px-6 py-2.5">
                        <div className="admin-system-track h-2 rounded-full bg-black/[0.03] overflow-hidden">
                          <div className="h-full rounded-full bg-gradient-to-r from-primary to-primary/60 transition-all" style={{ width: `${pct}%` }} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Users by Role */}
        <div className="admin-system-panel rounded-2xl bg-white border border-black/[0.04] shadow-soft overflow-hidden">
          <div className="admin-system-panel-head px-6 py-4 border-b border-black/[0.04]">
            <h3 className="text-[14px] font-display font-bold text-base-content">Users by Role</h3>
            <p className="text-[11px] text-base-content/40 mt-0.5">{totalUsers} total users</p>
          </div>
          <div className="p-6">
            {data.userRoles.length === 0 ? (
              <p className="text-sm text-base-content/40">No data</p>
            ) : (
              <div className="space-y-5">
                {data.userRoles.map((r) => {
                  const pct = Math.round((r.count / totalUsers) * 100);
                  const colors = ROLE_COLORS[r.role] || ROLE_COLORS.TOURIST;
                  return (
                    <div key={r.role} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className={`admin-system-role-badge inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${colors.bg} ${colors.text}`}>{r.role}</span>
                        </div>
                        <span className="text-[12px] font-bold text-base-content tabular-nums">{r.count} <span className="text-base-content/30 font-medium">({pct}%)</span></span>
                      </div>
                        <div className="admin-system-track h-2.5 rounded-full bg-black/[0.03] overflow-hidden">
                        <div className={`h-full rounded-full bg-gradient-to-r ${colors.bar} transition-all`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Places by Category */}
        <div className="admin-system-panel rounded-2xl bg-white border border-black/[0.04] shadow-soft overflow-hidden">
          <div className="admin-system-panel-head px-6 py-4 border-b border-black/[0.04]">
            <h3 className="text-[14px] font-display font-bold text-base-content">Places by Category</h3>
            <p className="text-[11px] text-base-content/40 mt-0.5">POI distribution across categories</p>
          </div>
          <div className="p-6">
            {data.poiCategories.length === 0 ? (
              <p className="text-sm text-base-content/40">No data</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {data.poiCategories.map((c, i) => {
                  const gradients = [
                    'from-primary/10 to-primary/[0.03] border-primary/10',
                    'from-secondary/10 to-secondary/[0.03] border-secondary/10',
                    'from-accent/10 to-accent/[0.03] border-accent/10',
                    'from-blue-50 to-blue-50/30 border-blue-100',
                    'from-emerald-50 to-emerald-50/30 border-emerald-100',
                    'from-purple-50 to-purple-50/30 border-purple-100',
                  ];
                  const textColors = ['text-primary', 'text-secondary', 'text-accent', 'text-blue-600', 'text-emerald-600', 'text-purple-600'];
                  const grad = gradients[i % gradients.length];
                  const txt = textColors[i % textColors.length];
                  return (
                    <div key={c.category} className={`admin-system-category-tile flex flex-col items-center rounded-xl bg-gradient-to-br ${grad} border p-4`}>
                      <span className={`text-2xl font-display font-bold ${txt}`}>{c.count}</span>
                      <span className="mt-1 text-[11px] font-medium text-base-content/50 text-center">{c.category}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Trips by Status */}
        <div className="admin-system-panel rounded-2xl bg-white border border-black/[0.04] shadow-soft overflow-hidden">
          <div className="admin-system-panel-head px-6 py-4 border-b border-black/[0.04]">
            <h3 className="text-[14px] font-display font-bold text-base-content">Trips by Status</h3>
            <p className="text-[11px] text-base-content/40 mt-0.5">Itinerary status breakdown</p>
          </div>
          <div className="p-6">
            {data.tripStatuses.length === 0 ? (
              <p className="text-sm text-base-content/40">No data</p>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {data.tripStatuses.map((s) => {
                  const colors = STATUS_COLORS[s.status] || { gradient: 'from-gray-500 to-gray-400', icon: 'text-gray-600' };
                  return (
                    <div key={s.status} className="admin-system-status-tile rounded-xl border border-black/[0.04] bg-[#fafbfc] p-4 text-center hover:shadow-soft transition-shadow">
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${colors.gradient} mx-auto mb-2 flex items-center justify-center text-white`}>
                        <span className="text-[14px] font-bold">{s.count}</span>
                      </div>
                      <span className="text-[11px] font-semibold text-base-content/60 uppercase tracking-wider">{s.status}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
