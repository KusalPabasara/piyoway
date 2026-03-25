'use client';

import { useEffect, useState } from 'react';
import {
  createAdminGuide,
  deleteAdminGuide,
  getAdminGuides,
  setAdminGuideStatus,
  updateAdminGuide,
} from '../../../services/admin.service';

type GuideStatus = 'DRAFT' | 'PUBLISHED';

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

export default function AdminGuidesPage() {
  const [guides, setGuides] = useState<GuideItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState<GuideForm>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAdminGuides(1, 100);
      setGuides(data.items || []);
    } catch (e: any) {
      setError(e.message || 'Failed to load guides');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-base-content">Guide Management</h1>
        <p className="text-sm text-base-content/50 mt-1">Create, edit, publish, and remove guide listings.</p>
      </div>

      {error && <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</div>}

      <form onSubmit={onSubmit} className="rounded-2xl bg-white border border-black/[0.06] shadow-soft p-5 grid gap-4 md:grid-cols-2">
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
        <div className="grid gap-4 md:col-span-2 md:grid-cols-[1fr_140px_120px]">
          <input className="input input-bordered w-full" placeholder="Image URL" value={form.image} onChange={(e) => setForm((v) => ({ ...v, image: e.target.value }))} />
          <input className="input input-bordered w-full" placeholder="Price" type="number" min="1" value={form.pricingAmount} onChange={(e) => setForm((v) => ({ ...v, pricingAmount: e.target.value, pricingRange: `${v.pricingCurrency} ${e.target.value || 0}/${v.pricingUnit}` }))} required />
          <select className="select select-bordered w-full" value={form.pricingUnit} onChange={(e) => setForm((v) => ({ ...v, pricingUnit: e.target.value, pricingRange: `${v.pricingCurrency} ${v.pricingAmount || 0}/${e.target.value}` }))}>
            <option value="day">day</option>
            <option value="tour">tour</option>
            <option value="hour">hour</option>
          </select>
        </div>
        <input className="input input-bordered w-full" placeholder="Currency" value={form.pricingCurrency} onChange={(e) => setForm((v) => ({ ...v, pricingCurrency: e.target.value.toUpperCase(), pricingRange: `${e.target.value.toUpperCase() || 'USD'} ${v.pricingAmount || 0}/${v.pricingUnit}` }))} />
        <div className="rounded-xl border border-base-300 px-4 py-3 text-sm font-semibold text-primary">Preview: {(form.pricingRange || `${form.pricingCurrency} ${form.pricingAmount}/${form.pricingUnit}`).replace('/', ' per ')}</div>
        <textarea className="textarea textarea-bordered md:col-span-2" rows={4} placeholder="Guide description" value={form.description} onChange={(e) => setForm((v) => ({ ...v, description: e.target.value }))} required />
        <textarea className="textarea textarea-bordered md:col-span-2" rows={4} placeholder="Public bio" value={form.bio} onChange={(e) => setForm((v) => ({ ...v, bio: e.target.value }))} />
        <select className="select select-bordered" value={form.status} onChange={(e) => setForm((v) => ({ ...v, status: e.target.value as GuideStatus }))}>
          <option value="DRAFT">DRAFT</option>
          <option value="PUBLISHED">PUBLISHED</option>
        </select>
        <div className="flex items-center gap-2 md:justify-end">
          {editingId && (
            <button type="button" className="btn btn-ghost" onClick={resetForm}>Cancel Edit</button>
          )}
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : editingId ? 'Update Guide' : 'Create Guide'}
          </button>
        </div>
      </form>

      <div className="rounded-2xl bg-white border border-black/[0.06] shadow-soft overflow-hidden">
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
                <tr><td colSpan={6} className="text-center py-10"><span className="loading loading-spinner loading-md" /></td></tr>
              ) : guides.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-8 text-base-content/50">No guides found</td></tr>
              ) : (
                guides.map((guide) => (
                  <tr key={guide.id}>
                    <td>
                      <div className="font-semibold">{guide.name}</div>
                      <div className="text-xs text-base-content/50 line-clamp-1">{guide.specializationAreas?.join(', ') || guide.specialization || 'General'}</div>
                    </td>
                    <td>{guide.region?.name || '-'}</td>
                    <td>
                      <span className={`badge ${guide.status === 'PUBLISHED' ? 'badge-success' : 'badge-ghost'}`}>{guide.status}</span>
                    </td>
                    <td className="text-sm">{guide.languages?.join(', ') || '-'}</td>
                    <td>{guide.pricingAmount ? `${guide.pricingCurrency || 'USD'} ${guide.pricingAmount}/${guide.pricingUnit || 'day'}` : guide.pricingRange || '-'}</td>
                    <td className="text-right space-x-2">
                      <button className="btn btn-xs" onClick={() => onEdit(guide)}>Edit</button>
                      <button className="btn btn-xs" onClick={() => onTogglePublish(guide)}>
                        {guide.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
                      </button>
                      <button className="btn btn-xs btn-error" onClick={() => onDelete(guide.id)}>Delete</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
