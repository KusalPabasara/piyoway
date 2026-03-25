'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  getAdminReviews,
  moderateReview,
  deleteAdminReview,
} from '../../../services/admin.service';

interface Review {
  id: string;
  rating: number;
  comment?: string;
  status: string;
  targetType: string;
  targetId: string;
  createdAt: string;
  user: {
    id: string;
    email: string;
    profile?: { fullName?: string };
  };
}

const STATUS_STYLES: Record<string, { bg: string; dot: string; text: string }> = {
  VISIBLE: { bg: 'bg-emerald-50', dot: 'bg-emerald-500', text: 'text-emerald-600' },
  HIDDEN: { bg: 'bg-red-50', dot: 'bg-red-500', text: 'text-red-600' },
  PENDING: { bg: 'bg-amber-50', dot: 'bg-amber-500', text: 'text-amber-600' },
};

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const limit = 20;

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAdminReviews(page, limit, statusFilter || undefined);
      setReviews(data.reviews);
      setTotal(data.total);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }, [page, statusFilter]);

  useEffect(() => { fetchReviews(); }, [fetchReviews]);

  const handleModerate = async (id: string, action: 'VISIBLE' | 'HIDDEN') => {
    setActionLoading(id);
    try {
      await moderateReview(id, action);
      setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, status: action } : r)));
    } catch (e: any) { alert(`Failed: ${e.message}`); }
    finally { setActionLoading(null); }
  };

  const handleDelete = async (review: Review) => {
    if (!confirm('Delete this review permanently?')) return;
    setActionLoading(review.id);
    try {
      await deleteAdminReview(review.id);
      setReviews((prev) => prev.filter((r) => r.id !== review.id));
      setTotal((t) => t - 1);
    } catch (e: any) { alert(`Failed: ${e.message}`); }
    finally { setActionLoading(null); }
  };

  const totalPages = Math.ceil(total / limit);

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

  const renderStars = (rating: number) => (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg key={star} xmlns="http://www.w3.org/2000/svg" className={`h-3.5 w-3.5 ${star <= rating ? 'text-amber-400' : 'text-base-content/10'}`} viewBox="0 0 24 24" fill={star <= rating ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
        </svg>
      ))}
    </div>
  );

  return (
    <div className="space-y-6 admin-reviews-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-base-content tracking-tight">Reviews</h1>
          <p className="text-sm text-base-content/50 mt-1">Moderate and manage user reviews</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex gap-1.5">
          {['', 'VISIBLE', 'HIDDEN', 'PENDING'].map((s) => (
            <button
              key={s}
              className={`admin-reviews-filter-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[12px] font-semibold transition-all ${
                statusFilter === s
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-white text-base-content/50 border border-black/[0.06] hover:border-black/[0.12] hover:text-base-content/70'
              }`}
              onClick={() => { setStatusFilter(s); setPage(1); }}
            >
              {s === '' && 'All'}
              {s === 'VISIBLE' && (<><span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />Visible</>)}
              {s === 'HIDDEN' && (<><span className="w-1.5 h-1.5 rounded-full bg-red-400" />Hidden</>)}
              {s === 'PENDING' && (<><span className="w-1.5 h-1.5 rounded-full bg-amber-400" />Pending</>)}
            </button>
          ))}
        </div>
        <span className="text-[12px] font-medium text-base-content/40 ml-auto tabular-nums">{total} reviews</span>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-600 font-medium">{error}</div>
      )}

      {/* Reviews List */}
      {loading ? (
        <div className="flex justify-center py-16"><span className="loading loading-spinner loading-md text-primary" /></div>
      ) : reviews.length === 0 ? (
        <div className="admin-reviews-empty rounded-2xl bg-white border border-black/[0.04] shadow-soft p-16 text-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-base-200/50 flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-base-content/20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
              </svg>
            </div>
            <p className="text-sm text-base-content/40 font-medium">No reviews found</p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((r, i) => {
            const style = STATUS_STYLES[r.status] || STATUS_STYLES.PENDING;
            const avatarColor = AVATAR_COLORS[hashEmail(r.user.email) % AVATAR_COLORS.length];
            return (
              <div key={r.id} className="admin-reviews-card rounded-2xl bg-white border border-black/[0.04] shadow-soft p-5 hover:shadow-card transition-shadow">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex-1 space-y-3 min-w-0">
                    {/* User Row */}
                    <div className="flex items-center gap-3">
                      <div className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${avatarColor} text-[12px] font-bold`}>
                        {r.user.email.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-[13px] font-semibold text-base-content truncate">
                            {r.user.profile?.fullName || r.user.email.split('@')[0]}
                          </p>
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${style.bg} ${style.text}`}>
                            <span className={`w-1 h-1 rounded-full ${style.dot}`} />
                            {r.status}
                          </span>
                        </div>
                        <p className="text-[11px] text-base-content/30">{r.user.email}</p>
                      </div>
                    </div>

                    {/* Rating + Meta */}
                    <div className="flex items-center gap-3">
                      {renderStars(r.rating)}
                      <span className="text-[11px] text-base-content/40 font-medium">
                        {r.rating}/5
                      </span>
                      <span className="admin-reviews-divider w-px h-3 bg-black/[0.06]" />
                      <span className="text-[10px] font-medium text-base-content/40 uppercase tracking-wider">{r.targetType}</span>
                      <span className="text-[11px] text-base-content/30">{new Date(r.createdAt).toLocaleDateString()}</span>
                    </div>

                    {/* Comment */}
                    {r.comment && (
                      <p className="admin-reviews-comment text-[13px] text-base-content/70 leading-relaxed bg-[#f8f9fa] rounded-xl px-4 py-3 border border-black/[0.02]">
                        &ldquo;{r.comment}&rdquo;
                      </p>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-1.5 shrink-0 sm:flex-col sm:items-end">
                    {r.status !== 'VISIBLE' && (
                      <button
                        className="admin-reviews-approve-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-600 text-[11px] font-semibold hover:bg-emerald-100 transition-all disabled:opacity-50"
                        disabled={actionLoading === r.id}
                        onClick={() => handleModerate(r.id, 'VISIBLE')}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                        </svg>
                        Approve
                      </button>
                    )}
                    {r.status !== 'HIDDEN' && (
                      <button
                        className="admin-reviews-hide-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 text-amber-600 text-[11px] font-semibold hover:bg-amber-100 transition-all disabled:opacity-50"
                        disabled={actionLoading === r.id}
                        onClick={() => handleModerate(r.id, 'HIDDEN')}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                        </svg>
                        Hide
                      </button>
                    )}
                    <button
                      className="admin-reviews-delete-btn inline-flex items-center justify-center w-8 h-8 rounded-lg text-base-content/25 hover:bg-red-50 hover:text-red-500 transition-all disabled:opacity-50"
                      disabled={actionLoading === r.id}
                      onClick={() => handleDelete(r)}
                      title="Delete permanently"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center pt-2">
          <div className="flex items-center gap-1">
            <button className="admin-reviews-page-btn flex items-center justify-center w-9 h-9 rounded-xl text-base-content/40 hover:bg-white hover:text-base-content hover:shadow-soft transition-all disabled:opacity-30" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" /></svg>
            </button>
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
              let p: number;
              if (totalPages <= 5) p = i + 1; else if (page <= 3) p = i + 1; else if (page >= totalPages - 2) p = totalPages - 4 + i; else p = page - 2 + i;
              return <button key={p} className={`admin-reviews-page-btn flex items-center justify-center w-9 h-9 rounded-xl text-[13px] font-semibold transition-all ${p === page ? 'bg-primary text-white shadow-sm' : 'text-base-content/50 hover:bg-white hover:shadow-soft'}`} onClick={() => setPage(p)}>{p}</button>;
            })}
            <button className="admin-reviews-page-btn flex items-center justify-center w-9 h-9 rounded-xl text-base-content/40 hover:bg-white hover:text-base-content hover:shadow-soft transition-all disabled:opacity-30" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" /></svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
