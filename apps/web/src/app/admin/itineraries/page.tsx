'use client';

import { useEffect, useState, useCallback } from 'react';
import { getAdminItineraries } from '../../../services/admin.service';

interface Itinerary {
  id: string;
  title?: string;
  status: string;
  totalDays: number;
  travelersCount: number;
  createdAt: string;
  user: {
    id: string;
    email: string;
    profile?: { fullName?: string };
  };
  _count: { days: number };
}

const STATUS_STYLES: Record<string, { bg: string; dot: string; text: string }> = {
  ACTIVE: { bg: 'bg-emerald-50', dot: 'bg-emerald-500', text: 'text-emerald-600' },
  COMPLETED: { bg: 'bg-blue-50', dot: 'bg-blue-500', text: 'text-blue-600' },
  DRAFT: { bg: 'bg-amber-50', dot: 'bg-amber-500', text: 'text-amber-600' },
  CANCELLED: { bg: 'bg-red-50', dot: 'bg-red-500', text: 'text-red-600' },
};

const AVATAR_COLORS = [
  'from-primary/20 to-primary/10 text-primary',
  'from-secondary/20 to-secondary/10 text-secondary',
  'from-accent/20 to-accent/10 text-accent',
  'from-blue-200 to-blue-100 text-blue-600',
  'from-emerald-200 to-emerald-100 text-emerald-600',
];

function hashEmail(email: string) {
  let h = 0;
  for (let i = 0; i < email.length; i++) h = ((h << 5) - h + email.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export default function AdminItinerariesPage() {
  const [itineraries, setItineraries] = useState<Itinerary[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const limit = 20;

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAdminItineraries(page, limit);
      setItineraries(data.itineraries);
      setTotal(data.total);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }, [page]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6 admin-itineraries-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-base-content tracking-tight">Itineraries</h1>
          <p className="text-sm text-base-content/50 mt-1">Browse all user travel plans</p>
        </div>
        <span className="text-[12px] font-medium text-base-content/40 tabular-nums">{total} trips total</span>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-600 font-medium">{error}</div>
      )}

      {/* Table */}
      <div className="admin-itineraries-table-shell rounded-2xl bg-white border border-black/[0.04] shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-black/[0.04]">
                <th className="px-6 py-3.5 text-left text-[10px] font-bold text-base-content/40 uppercase tracking-wider">Trip</th>
                <th className="px-4 py-3.5 text-left text-[10px] font-bold text-base-content/40 uppercase tracking-wider">Traveler</th>
                <th className="px-4 py-3.5 text-left text-[10px] font-bold text-base-content/40 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3.5 text-center text-[10px] font-bold text-base-content/40 uppercase tracking-wider hidden sm:table-cell">Days</th>
                <th className="px-4 py-3.5 text-center text-[10px] font-bold text-base-content/40 uppercase tracking-wider hidden sm:table-cell">Travelers</th>
                <th className="px-4 py-3.5 text-right text-[10px] font-bold text-base-content/40 uppercase tracking-wider hidden md:table-cell">Created</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="py-16 text-center"><span className="loading loading-spinner loading-md text-primary" /></td></tr>
              ) : itineraries.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-12 h-12 rounded-2xl bg-base-200/50 flex items-center justify-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-base-content/20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                        </svg>
                      </div>
                      <p className="text-sm text-base-content/40">No itineraries found</p>
                    </div>
                  </td>
                </tr>
              ) : (
                itineraries.map((it, i) => {
                  const style = STATUS_STYLES[it.status] || STATUS_STYLES.DRAFT;
                  const avatarColor = AVATAR_COLORS[hashEmail(it.user.email) % AVATAR_COLORS.length];
                  return (
                    <tr key={it.id} className={`admin-itineraries-row hover:bg-primary/[0.015] transition-colors ${i < itineraries.length - 1 ? 'border-b border-black/[0.03]' : ''}`}>
                      <td className="px-6 py-3.5">
                        <div>
                          <p className="text-[13px] font-semibold text-base-content">{it.title || 'Untitled Trip'}</p>
                          <p className="text-[10px] text-base-content/30 font-mono mt-0.5">{it.id.slice(0, 12)}...</p>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className={`flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br ${avatarColor} text-[11px] font-bold shrink-0`}>
                            {it.user.email.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="text-[12px] font-semibold text-base-content truncate">{it.user.profile?.fullName || it.user.email.split('@')[0]}</p>
                            <p className="text-[10px] text-base-content/30 truncate">{it.user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className={`admin-itineraries-status inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${style.bg} ${style.text}`}>
                          <span className={`w-1 h-1 rounded-full ${style.dot}`} />
                          {it.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-center hidden sm:table-cell">
                        <span className="admin-itineraries-days-pill inline-flex items-center justify-center min-w-[28px] px-1.5 py-0.5 rounded-full bg-primary/[0.06] text-primary text-[11px] font-bold">{it.totalDays}</span>
                      </td>
                      <td className="px-4 py-3.5 text-center hidden sm:table-cell">
                        <span className="admin-itineraries-travelers-pill inline-flex items-center justify-center min-w-[28px] px-1.5 py-0.5 rounded-full bg-secondary/[0.08] text-secondary text-[11px] font-bold">{it.travelersCount}</span>
                      </td>
                      <td className="px-4 py-3.5 text-right hidden md:table-cell">
                        <span className="text-[11px] text-base-content/40">{new Date(it.createdAt).toLocaleDateString()}</span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center pt-2">
          <div className="flex items-center gap-1">
            <button className="admin-itineraries-page-btn flex items-center justify-center w-9 h-9 rounded-xl text-base-content/40 hover:bg-white hover:text-base-content hover:shadow-soft transition-all disabled:opacity-30" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" /></svg>
            </button>
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
              let p: number;
              if (totalPages <= 5) p = i + 1; else if (page <= 3) p = i + 1; else if (page >= totalPages - 2) p = totalPages - 4 + i; else p = page - 2 + i;
              return <button key={p} className={`admin-itineraries-page-btn flex items-center justify-center w-9 h-9 rounded-xl text-[13px] font-semibold transition-all ${p === page ? 'bg-primary text-white shadow-sm' : 'text-base-content/50 hover:bg-white hover:shadow-soft'}`} onClick={() => setPage(p)}>{p}</button>;
            })}
            <button className="admin-itineraries-page-btn flex items-center justify-center w-9 h-9 rounded-xl text-base-content/40 hover:bg-white hover:text-base-content hover:shadow-soft transition-all disabled:opacity-30" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" /></svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
