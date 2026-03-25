'use client';

import { useCallback, useEffect, useState } from 'react';
import { getGuideApplications, reviewGuideApplication } from '../../../services/admin.service';

type ApplicationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

interface GuideApplication {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  whatsapp?: string;
  languages: string[];
  certifications: string[];
  specializationAreas: string[];
  workingAreas: string[];
  islandWide?: boolean;
  coverageArea: string[];
  experienceStartYear?: number;
  profileImage?: string;
  preferredContact?: string;
  pricingAmount: number;
  pricingCurrency?: string;
  pricingUnit?: string;
  pricingInfo?: string;
  bio?: string;
  status: ApplicationStatus;
  adminNotes?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
}

const STATUS_OPTIONS: Array<ApplicationStatus | ''> = ['', 'PENDING', 'APPROVED', 'REJECTED'];

export default function AdminGuideApplicationsPage() {
  const [items, setItems] = useState<GuideApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | ''>('PENDING');
  const [reviewingId, setReviewingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getGuideApplications(1, 100, statusFilter || undefined);
      setItems(data.items || []);
    } catch (e: any) {
      setError(e.message || 'Failed to load applications');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const review = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    const adminNotes = prompt(`Optional notes for ${status.toLowerCase()} decision:`) || undefined;
    setReviewingId(id);
    try {
      await reviewGuideApplication(id, status, adminNotes);
      await load();
    } catch (e: any) {
      setError(e.message || 'Failed to review application');
    } finally {
      setReviewingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-base-content">Guide Applications</h1>
          <p className="text-sm text-base-content/50 mt-1">Review and approve or reject incoming guide applications.</p>
        </div>
        <select
          className="select select-bordered"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as ApplicationStatus | '')}
        >
          {STATUS_OPTIONS.map((status) => (
            <option key={status || 'ALL'} value={status}>{status || 'ALL'}</option>
          ))}
        </select>
      </div>

      {error && <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="grid gap-4">
        {loading ? (
          <div className="flex justify-center py-10"><span className="loading loading-spinner loading-lg" /></div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl bg-white border border-black/[0.06] shadow-soft p-8 text-center text-base-content/50">No applications found</div>
        ) : (
          items.map((app) => (
            <div key={app.id} className="rounded-2xl bg-white border border-black/[0.06] shadow-soft p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold">{app.fullName}</h3>
                  <p className="text-sm text-base-content/60">{app.email}{app.phone ? ` • ${app.phone}` : ''}</p>
                </div>
                <span className={`badge ${app.status === 'APPROVED' ? 'badge-success' : app.status === 'REJECTED' ? 'badge-error' : 'badge-warning'}`}>
                  {app.status}
                </span>
              </div>

              <div className="text-sm grid gap-1">
                <p><span className="font-semibold">Languages:</span> {app.languages.join(', ') || '-'}</p>
                <p><span className="font-semibold">Specializations:</span> {app.specializationAreas?.join(', ') || '-'}</p>
                <p><span className="font-semibold">Working areas:</span> {app.workingAreas?.join(', ') || app.coverageArea.join(', ') || '-'}</p>
                <p><span className="font-semibold">Island wide:</span> {app.islandWide ? 'Yes' : 'No'}</p>
                <p><span className="font-semibold">Certifications:</span> {app.certifications?.join(', ') || '-'}</p>
                <p><span className="font-semibold">Experience start year:</span> {app.experienceStartYear || '-'}</p>
                <p><span className="font-semibold">Preferred contact:</span> {app.preferredContact || '-'}</p>
                <p><span className="font-semibold">Phone / WhatsApp:</span> {[app.phone, app.whatsapp].filter(Boolean).join(' • ') || '-'}</p>
                <p><span className="font-semibold">Pricing:</span> {app.pricingAmount ? `${app.pricingCurrency || 'USD'} ${app.pricingAmount}/${app.pricingUnit || 'day'}` : app.pricingInfo || '-'}</p>
                {app.profileImage && <p><span className="font-semibold">Profile image:</span> <a className="link" href={app.profileImage} target="_blank" rel="noreferrer">Open image</a></p>}
                <p><span className="font-semibold">Bio:</span> {app.bio || '-'}</p>
                {app.adminNotes && <p><span className="font-semibold">Admin notes:</span> {app.adminNotes}</p>}
              </div>

              {app.status === 'PENDING' && (
                <div className="flex gap-2 pt-1">
                  <button
                    className="btn btn-sm btn-success"
                    disabled={reviewingId === app.id}
                    onClick={() => review(app.id, 'APPROVED')}
                  >
                    Approve
                  </button>
                  <button
                    className="btn btn-sm btn-error"
                    disabled={reviewingId === app.id}
                    onClick={() => review(app.id, 'REJECTED')}
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
