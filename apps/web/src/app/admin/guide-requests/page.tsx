'use client';

import { useCallback, useEffect, useState } from 'react';
import { getGuideRequests, reviewGuideRequest } from '../../../services/admin.service';

type RequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED' | 'RESOLVED';
type RequestType = 'PROFILE_UPDATE' | 'UNSIGN' | 'SUPPORT';

interface GuideRequestItem {
  id: string;
  type: RequestType;
  status: RequestStatus;
  subject: string;
  reason?: string;
  message?: string;
  payload?: Record<string, any>;
  adminNotes?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
  user?: { email: string };
  guide?: { name: string };
}

const STATUS_OPTIONS: Array<RequestStatus | ''> = ['', 'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED', 'RESOLVED'];
const TYPE_OPTIONS: Array<RequestType | ''> = ['', 'PROFILE_UPDATE', 'UNSIGN', 'SUPPORT'];

export default function AdminGuideRequestsPage() {
  const [items, setItems] = useState<GuideRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState<RequestStatus | ''>('PENDING');
  const [typeFilter, setTypeFilter] = useState<RequestType | ''>('');
  const [reviewingId, setReviewingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getGuideRequests(1, 100, typeFilter || undefined, statusFilter || undefined);
      setItems(data.items || []);
    } catch (e: any) {
      setError(e.message || 'Failed to load guide requests');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, typeFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const review = async (id: string, status: RequestStatus) => {
    const adminNotes = prompt(`Optional notes for ${status.toLowerCase()} decision:`) || undefined;
    setReviewingId(id);
    try {
      await reviewGuideRequest(id, status, adminNotes);
      await load();
    } catch (e: any) {
      setError(e.message || 'Failed to review guide request');
    } finally {
      setReviewingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-base-content">Guide Requests</h1>
          <p className="mt-1 text-sm text-base-content/50">Profile updates, support issues, and offboarding requests from guides.</p>
        </div>
        <div className="flex gap-3">
          <select className="select select-bordered" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value as RequestType | '')}>
            {TYPE_OPTIONS.map((type) => <option key={type || 'ALL'} value={type}>{type || 'ALL TYPES'}</option>)}
          </select>
          <select className="select select-bordered" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as RequestStatus | '')}>
            {STATUS_OPTIONS.map((status) => <option key={status || 'ALL'} value={status}>{status || 'ALL STATUSES'}</option>)}
          </select>
        </div>
      </div>

      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="grid gap-4">
        {loading ? (
          <div className="flex justify-center py-10"><span className="loading loading-spinner loading-lg" /></div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-black/[0.06] bg-white p-8 text-center text-base-content/50 shadow-soft">No guide requests found</div>
        ) : (
          items.map((request) => (
            <div key={request.id} className="space-y-3 rounded-2xl border border-black/[0.06] bg-white p-5 shadow-soft">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold">{request.subject}</h3>
                  <p className="text-sm text-base-content/60">
                    {request.user?.email || 'Guide account'}{request.guide?.name ? ` • ${request.guide.name}` : ''} • {new Date(request.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex gap-2">
                  <span className="badge badge-outline">{request.type}</span>
                  <span className="badge badge-outline">{request.status}</span>
                </div>
              </div>

              {request.reason && <p className="text-sm"><span className="font-semibold">Reason:</span> {request.reason}</p>}
              {request.message && <p className="text-sm"><span className="font-semibold">Message:</span> {request.message}</p>}
              {request.payload && (
                <pre className="overflow-x-auto rounded-xl bg-base-200/60 p-4 text-xs text-base-content/70">{JSON.stringify(request.payload, null, 2)}</pre>
              )}
              {request.adminNotes && <p className="text-sm"><span className="font-semibold">Admin notes:</span> {request.adminNotes}</p>}

              {request.status === 'PENDING' && (
                <div className="flex flex-wrap gap-2 pt-1">
                  <button className="btn btn-sm btn-success" disabled={reviewingId === request.id} onClick={() => review(request.id, 'APPROVED')}>Approve</button>
                  <button className="btn btn-sm btn-error" disabled={reviewingId === request.id} onClick={() => review(request.id, 'REJECTED')}>Reject</button>
                  {request.type === 'SUPPORT' && (
                    <button className="btn btn-sm" disabled={reviewingId === request.id} onClick={() => review(request.id, 'RESOLVED')}>Mark Resolved</button>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
