'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  createAdminGuide,
  deleteAdminGuide,
  getAdminGuides,
  getGuideApplications,
  getGuideRequests,
  reviewGuideApplication,
  reviewGuideRequest,
  setAdminGuideStatus,
  updateAdminGuide,
} from '../../../services/admin.service';

type GuideStatus = 'DRAFT' | 'PUBLISHED';
type ApplicationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
type RequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED' | 'RESOLVED';
type RequestType = 'PROFILE_UPDATE' | 'UNSIGN' | 'SUPPORT';

interface GuideItem {
  id: string;
  name: string;
  description: string;
  image?: string;
  languages: string[];
  specialization?: string;
  specializationAreas?: string[];
  workingAreas?: string[];
  islandWide?: boolean;
  experience?: string;
  experienceStartYear?: number;
  rating?: number;
  email?: string;
  phone?: string;
  whatsapp?: string;
  contactPreference?: string;
  contact?: string;
  bio?: string;
  pricingAmount?: number;
  pricingCurrency?: string;
  pricingUnit?: string;
  pricingRange?: string;
  status: GuideStatus;
  region?: { slug: string; name: string };
}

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

interface GuideRequestItem {
  id: string;
  type: RequestType;
  status: RequestStatus;
  subject: string;
  reason?: string;
  message?: string;
  payload?: Record<string, unknown>;
  adminNotes?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
  user?: { email: string };
  guide?: { name: string };
}

interface GuideForm {
  name: string;
  description: string;
  regionSlug: string;
  languages: string;
  specialization: string;
  specializationAreas: string;
  workingAreas: string;
  islandWide: boolean;
  experienceStartYear: string;
  rating: string;
  email: string;
  phone: string;
  whatsapp: string;
  contactPreference: string;
  contact: string;
  bio: string;
  pricingAmount: string;
  pricingCurrency: string;
  pricingUnit: string;
  pricingRange: string;
  image: string;
  status: GuideStatus;
}

const EMPTY_FORM: GuideForm = {
  name: '',
  description: '',
  regionSlug: 'galle',
  languages: 'English,Sinhala',
  specialization: '',
  specializationAreas: '',
  workingAreas: 'Galle',
  islandWide: false,
  experienceStartYear: '',
  rating: '',
  email: '',
  phone: '',
  whatsapp: '',
  contactPreference: 'whatsapp',
  contact: '',
  bio: '',
  pricingAmount: '7',
  pricingCurrency: 'USD',
  pricingUnit: 'day',
  pricingRange: 'USD 7/day',
  image: '',
  status: 'DRAFT',
};

const badgeClass = (status: string) => {
  if (status === 'APPROVED' || status === 'PUBLISHED' || status === 'RESOLVED') return 'badge-success';
  if (status === 'REJECTED') return 'badge-error';
  if (status === 'CANCELLED' || status === 'DRAFT') return 'badge-ghost';
  return 'badge-warning';
};

export default function AdminGuidesPage() {
  const [guides, setGuides] = useState<GuideItem[]>([]);
  const [applications, setApplications] = useState<GuideApplication[]>([]);
  const [requests, setRequests] = useState<GuideRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState<GuideForm>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [guideData, applicationData, requestData] = await Promise.all([
        getAdminGuides(1, 50),
        getGuideApplications(1, 50, 'PENDING'),
        getGuideRequests(1, 50, undefined, 'PENDING'),
      ]);
      setGuides(guideData.items || []);
      setApplications(applicationData.items || []);
      setRequests(requestData.items || []);
    } catch (e: any) {
      setError(e.message || 'Failed to load guide admin data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  const toPayload = () => ({
    name: form.name.trim(),
    description: form.description.trim(),
    regionSlug: form.regionSlug.trim() || 'galle',
    languages: form.languages.split(',').map((x) => x.trim()).filter(Boolean),
    specialization: form.specialization.trim() || undefined,
    specializationAreas: form.specializationAreas.split(',').map((x) => x.trim()).filter(Boolean),
    workingAreas: form.workingAreas.split(',').map((x) => x.trim()).filter(Boolean),
    islandWide: form.islandWide,
    experienceStartYear: form.experienceStartYear ? Number(form.experienceStartYear) : undefined,
    experience: form.experienceStartYear ? `${Math.max(new Date().getFullYear() - Number(form.experienceStartYear), 0)} years` : undefined,
    rating: form.rating ? Math.max(0, Math.min(5, Number(form.rating))) : undefined,
    email: form.email.trim() || undefined,
    phone: form.phone.trim() || undefined,
    whatsapp: form.whatsapp.trim() || undefined,
    contactPreference: form.contactPreference || undefined,
    contact: form.contact.trim() || undefined,
    bio: form.bio.trim() || undefined,
    pricingAmount: Number(form.pricingAmount),
    pricingCurrency: form.pricingCurrency.trim() || 'USD',
    pricingUnit: form.pricingUnit.trim() || 'day',
    pricingRange: `${form.pricingCurrency.trim() || 'USD'} ${Number(form.pricingAmount)}/${form.pricingUnit.trim() || 'day'}`,
    image: form.image.trim() || undefined,
    status: form.status,
  });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editingId) {
        await updateAdminGuide(editingId, toPayload());
      } else {
        await createAdminGuide(toPayload());
      }
      resetForm();
      await load();
    } catch (err: any) {
      setError(err.message || 'Failed to save guide');
    } finally {
      setSaving(false);
    }
  };

  const onEdit = (guide: GuideItem) => {
    setEditingId(guide.id);
    setForm({
      name: guide.name,
      description: guide.description,
      regionSlug: guide.region?.slug || 'galle',
      languages: (guide.languages || []).join(', '),
      specialization: guide.specialization || '',
      specializationAreas: (guide.specializationAreas || []).join(', '),
      workingAreas: (guide.workingAreas || []).join(', '),
      islandWide: Boolean(guide.islandWide),
      experienceStartYear: guide.experienceStartYear ? String(guide.experienceStartYear) : '',
      rating: typeof guide.rating === 'number' ? String(guide.rating) : '',
      email: guide.email || '',
      phone: guide.phone || '',
      whatsapp: guide.whatsapp || '',
      contactPreference: guide.contactPreference || 'whatsapp',
      contact: guide.contact || '',
      bio: guide.bio || '',
      pricingAmount: guide.pricingAmount ? String(guide.pricingAmount) : '',
      pricingCurrency: guide.pricingCurrency || 'USD',
      pricingUnit: guide.pricingUnit || 'day',
      pricingRange: guide.pricingRange || '',
      image: guide.image || '',
      status: guide.status,
    });
  };

  const onTogglePublish = async (guide: GuideItem) => {
    const nextStatus: GuideStatus = guide.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    try {
      await setAdminGuideStatus(guide.id, nextStatus);
      await load();
    } catch (err: any) {
      setError(err.message || 'Failed to update status');
    }
  };

  const onDelete = async (id: string) => {
    if (!confirm('Delete this guide?')) return;
    try {
      await deleteAdminGuide(id);
      await load();
    } catch (err: any) {
      setError(err.message || 'Failed to delete guide');
    }
  };

  const reviewApplicationItem = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    const adminNotes = prompt(`Optional notes for ${status.toLowerCase()} decision:`) || undefined;
    setReviewingId(id);
    try {
      await reviewGuideApplication(id, status, adminNotes);
      await load();
    } catch (err: any) {
      setError(err.message || 'Failed to review application');
    } finally {
      setReviewingId(null);
    }
  };

  const reviewRequestItem = async (id: string, status: RequestStatus) => {
    const adminNotes = prompt(`Optional notes for ${status.toLowerCase()} decision:`) || undefined;
    setReviewingId(id);
    try {
      await reviewGuideRequest(id, status, adminNotes);
      await load();
    } catch (err: any) {
      setError(err.message || 'Failed to review guide request');
    } finally {
      setReviewingId(null);
    }
  };

  return (
    <div className="space-y-6 guides-page admin-guides-page">
      <div>
        <h1 className="text-2xl font-display font-bold text-base-content">Guide Management</h1>
        <p className="mt-1 text-sm text-base-content/50">Guide listings, incoming applications, and guide-side requests are handled in one workspace.</p>
      </div>

      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <form onSubmit={onSubmit} className="admin-guides-form guides-surface-panel grid gap-4 rounded-2xl border border-black/[0.06] bg-white p-5 shadow-soft md:grid-cols-2">
          <div className="md:col-span-2 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-base-content">{editingId ? 'Edit guide listing' : 'Create guide listing'}</h2>
              <p className="text-sm text-base-content/50">Pricing is required. Rating stays in the 0-5 range.</p>
            </div>
          </div>
          <input className="input input-bordered w-full" placeholder="Guide name" value={form.name} onChange={(e) => setForm((v) => ({ ...v, name: e.target.value }))} required />
          <input className="input input-bordered w-full" placeholder="Region slug (galle)" value={form.regionSlug} onChange={(e) => setForm((v) => ({ ...v, regionSlug: e.target.value }))} />
          <input className="input input-bordered w-full" placeholder="Languages (comma separated)" value={form.languages} onChange={(e) => setForm((v) => ({ ...v, languages: e.target.value }))} required />
          <input className="input input-bordered w-full" placeholder="Primary specialization label" value={form.specialization} onChange={(e) => setForm((v) => ({ ...v, specialization: e.target.value }))} />
          <input className="input input-bordered w-full" placeholder="Specialization areas (comma separated)" value={form.specializationAreas} onChange={(e) => setForm((v) => ({ ...v, specializationAreas: e.target.value }))} />
          <input className="input input-bordered w-full" placeholder="Working areas (comma separated)" value={form.workingAreas} onChange={(e) => setForm((v) => ({ ...v, workingAreas: e.target.value }))} />
          <label className="label cursor-pointer justify-start gap-3 rounded-xl border border-base-300 px-4">
            <input type="checkbox" className="checkbox checkbox-primary" checked={form.islandWide} onChange={(e) => setForm((v) => ({ ...v, islandWide: e.target.checked }))} />
            <span className="label-text">Island-wide</span>
          </label>
          <input className="input input-bordered w-full" placeholder="Experience start year" type="number" min="1980" max={new Date().getFullYear()} value={form.experienceStartYear} onChange={(e) => setForm((v) => ({ ...v, experienceStartYear: e.target.value }))} />
          <input className="input input-bordered w-full" placeholder="Rating (0-5)" type="number" min="0" max="5" step="0.1" value={form.rating} onChange={(e) => setForm((v) => ({ ...v, rating: e.target.value }))} />
          <input className="input input-bordered w-full" placeholder="Email" value={form.email} onChange={(e) => setForm((v) => ({ ...v, email: e.target.value }))} />
          <input className="input input-bordered w-full" placeholder="Phone" value={form.phone} onChange={(e) => setForm((v) => ({ ...v, phone: e.target.value }))} />
          <input className="input input-bordered w-full" placeholder="WhatsApp" value={form.whatsapp} onChange={(e) => setForm((v) => ({ ...v, whatsapp: e.target.value }))} />
          <select className="select select-bordered w-full" value={form.contactPreference} onChange={(e) => setForm((v) => ({ ...v, contactPreference: e.target.value }))}>
            <option value="whatsapp">WhatsApp first</option>
            <option value="email">Email first</option>
            <option value="phone">Phone first</option>
          </select>
          <input className="input input-bordered w-full" placeholder="Fallback contact" value={form.contact} onChange={(e) => setForm((v) => ({ ...v, contact: e.target.value }))} />
          <input className="input input-bordered w-full" placeholder="Image URL" value={form.image} onChange={(e) => setForm((v) => ({ ...v, image: e.target.value }))} />
          <div className="grid gap-4 md:col-span-2 md:grid-cols-[1fr_140px_120px_120px]">
            <input className="input input-bordered w-full" placeholder="Public bio" value={form.bio} onChange={(e) => setForm((v) => ({ ...v, bio: e.target.value }))} />
            <input className="input input-bordered w-full" placeholder="Price" type="number" min="1" value={form.pricingAmount} onChange={(e) => setForm((v) => ({ ...v, pricingAmount: e.target.value, pricingRange: `${v.pricingCurrency} ${e.target.value || 0}/${v.pricingUnit}` }))} required />
            <input className="input input-bordered w-full" placeholder="Currency" value={form.pricingCurrency} onChange={(e) => setForm((v) => ({ ...v, pricingCurrency: e.target.value.toUpperCase(), pricingRange: `${e.target.value.toUpperCase() || 'USD'} ${v.pricingAmount || 0}/${v.pricingUnit}` }))} />
            <select className="select select-bordered w-full" value={form.pricingUnit} onChange={(e) => setForm((v) => ({ ...v, pricingUnit: e.target.value, pricingRange: `${v.pricingCurrency} ${v.pricingAmount || 0}/${e.target.value}` }))}>
              <option value="day">day</option>
              <option value="tour">tour</option>
              <option value="hour">hour</option>
            </select>
          </div>
          <div className="rounded-xl border border-base-300 px-4 py-3 text-sm font-semibold text-primary md:col-span-2">
            Preview: {(form.pricingRange || `${form.pricingCurrency} ${form.pricingAmount}/${form.pricingUnit}`).replace('/', ' per ')}
          </div>
          <textarea className="textarea textarea-bordered md:col-span-2" rows={4} placeholder="Guide description" value={form.description} onChange={(e) => setForm((v) => ({ ...v, description: e.target.value }))} required />
          <select className="select select-bordered" value={form.status} onChange={(e) => setForm((v) => ({ ...v, status: e.target.value as GuideStatus }))}>
            <option value="DRAFT">DRAFT</option>
            <option value="PUBLISHED">PUBLISHED</option>
          </select>
          <div className="flex items-center gap-2 md:justify-end">
            {editingId && <button type="button" className="btn btn-ghost" onClick={resetForm}>Cancel Edit</button>}
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : editingId ? 'Update Guide' : 'Create Guide'}</button>
          </div>
        </form>

        <div className="space-y-6">
          <section className="admin-guides-panel guides-surface-panel rounded-2xl border border-black/[0.06] bg-white p-5 shadow-soft">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-base-content">Pending applications</h2>
                <p className="text-sm text-base-content/50">New guide submissions waiting for review.</p>
              </div>
              <span className="badge badge-warning">{applications.length}</span>
            </div>
            <div className="space-y-3">
              {loading ? (
                <div className="flex justify-center py-6"><span className="loading loading-spinner loading-md" /></div>
              ) : applications.length === 0 ? (
                <p className="text-sm text-base-content/50">No pending applications.</p>
              ) : applications.map((app) => (
                <div key={app.id} className="admin-guides-request-item guides-request-item rounded-xl border border-base-200 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-base-content">{app.fullName}</h3>
                      <p className="text-sm text-base-content/60">{app.email}</p>
                    </div>
                    <span className={`badge ${badgeClass(app.status)}`}>{app.status}</span>
                  </div>
                  <div className="mt-3 space-y-1 text-sm text-base-content/75">
                    <p><span className="font-medium">Areas:</span> {app.workingAreas?.join(', ') || app.coverageArea.join(', ') || '-'}</p>
                    <p><span className="font-medium">Specialization:</span> {app.specializationAreas?.join(', ') || '-'}</p>
                    <p><span className="font-medium">Price:</span> {app.pricingCurrency || 'USD'} {app.pricingAmount} per {app.pricingUnit || 'day'}</p>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button className="btn btn-sm btn-success" disabled={reviewingId === app.id} onClick={() => reviewApplicationItem(app.id, 'APPROVED')}>Approve</button>
                    <button className="btn btn-sm btn-error" disabled={reviewingId === app.id} onClick={() => reviewApplicationItem(app.id, 'REJECTED')}>Reject</button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="admin-guides-panel guides-surface-panel rounded-2xl border border-black/[0.06] bg-white p-5 shadow-soft">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-base-content">Pending guide requests</h2>
                <p className="text-sm text-base-content/50">Profile changes, offboarding, and support issues from guides.</p>
              </div>
              <span className="badge badge-warning">{requests.length}</span>
            </div>
            <div className="space-y-3">
              {loading ? (
                <div className="flex justify-center py-6"><span className="loading loading-spinner loading-md" /></div>
              ) : requests.length === 0 ? (
                <p className="text-sm text-base-content/50">No pending guide requests.</p>
              ) : requests.map((request) => (
                <div key={request.id} className="admin-guides-request-item guides-request-item rounded-xl border border-base-200 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-base-content">{request.subject}</h3>
                      <p className="text-sm text-base-content/60">{request.user?.email || 'Guide account'}{request.guide?.name ? ` • ${request.guide.name}` : ''}</p>
                    </div>
                    <div className="flex gap-2">
                      <span className="badge badge-outline">{request.type}</span>
                      <span className={`badge ${badgeClass(request.status)}`}>{request.status}</span>
                    </div>
                  </div>
                  {request.reason && <p className="mt-3 text-sm text-base-content/75"><span className="font-medium">Reason:</span> {request.reason}</p>}
                  {request.message && <p className="mt-1 text-sm text-base-content/75"><span className="font-medium">Message:</span> {request.message}</p>}
                  {request.payload && (
                    <pre className="mt-3 overflow-x-auto rounded-xl bg-base-200/60 p-3 text-xs text-base-content/70">{JSON.stringify(request.payload, null, 2)}</pre>
                  )}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button className="btn btn-sm btn-success" disabled={reviewingId === request.id} onClick={() => reviewRequestItem(request.id, 'APPROVED')}>Approve</button>
                    <button className="btn btn-sm btn-error" disabled={reviewingId === request.id} onClick={() => reviewRequestItem(request.id, 'REJECTED')}>Reject</button>
                    {request.type === 'SUPPORT' && <button className="btn btn-sm" disabled={reviewingId === request.id} onClick={() => reviewRequestItem(request.id, 'RESOLVED')}>Resolve</button>}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      <div className="admin-guides-table-shell guides-surface-panel rounded-2xl border border-black/[0.06] bg-white shadow-soft overflow-hidden">
        <div className="admin-guides-table-head border-b border-base-200 px-5 py-4">
          <h2 className="text-lg font-semibold text-base-content">Published and draft guides</h2>
          <p className="text-sm text-base-content/50">Active guide listings with edit, publish, and delete actions.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="table w-full">
            <thead>
              <tr>
                <th>Name</th>
                <th>Region</th>
                <th>Status</th>
                <th>Languages</th>
                <th>Pricing</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="py-10 text-center"><span className="loading loading-spinner loading-md" /></td></tr>
              ) : guides.length === 0 ? (
                <tr><td colSpan={6} className="py-8 text-center text-base-content/50">No guides found</td></tr>
              ) : guides.map((guide) => (
                <tr key={guide.id} className="admin-guides-row">
                  <td>
                    <div className="font-semibold">{guide.name}</div>
                    <div className="line-clamp-1 text-xs text-base-content/50">{guide.specializationAreas?.join(', ') || guide.specialization || 'General'}</div>
                  </td>
                  <td>{guide.region?.name || '-'}</td>
                  <td><span className={`badge ${badgeClass(guide.status)}`}>{guide.status}</span></td>
                  <td className="text-sm">{guide.languages?.join(', ') || '-'}</td>
                  <td>{guide.pricingAmount ? `${guide.pricingCurrency || 'USD'} ${guide.pricingAmount}/${guide.pricingUnit || 'day'}` : guide.pricingRange || '-'}</td>
                  <td className="space-x-2 text-right">
                    <button className="btn btn-xs" onClick={() => onEdit(guide)}>Edit</button>
                    <button className="btn btn-xs" onClick={() => onTogglePublish(guide)}>{guide.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}</button>
                    <button className="btn btn-xs btn-error" onClick={() => onDelete(guide.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
