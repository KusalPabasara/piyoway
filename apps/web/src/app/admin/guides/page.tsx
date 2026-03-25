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
  experience?: string;
  rating?: number;
  contact?: string;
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
  experience: string;
  rating: string;
  contact: string;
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
  experience: '',
  rating: '',
  contact: '',
  pricingRange: '',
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
    experience: form.experience.trim() || undefined,
    rating: form.rating ? Number(form.rating) : undefined,
    contact: form.contact.trim() || undefined,
    pricingRange: form.pricingRange.trim() || undefined,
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
      experience: guide.experience || '',
      rating: typeof guide.rating === 'number' ? String(guide.rating) : '',
      contact: guide.contact || '',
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
        <input className="input input-bordered w-full" placeholder="Specialization" value={form.specialization} onChange={(e) => setForm((v) => ({ ...v, specialization: e.target.value }))} />
        <input className="input input-bordered w-full" placeholder="Experience (e.g., 8 years)" value={form.experience} onChange={(e) => setForm((v) => ({ ...v, experience: e.target.value }))} />
        <input className="input input-bordered w-full" placeholder="Rating (0-5)" value={form.rating} onChange={(e) => setForm((v) => ({ ...v, rating: e.target.value }))} />
        <input className="input input-bordered w-full" placeholder="Contact" value={form.contact} onChange={(e) => setForm((v) => ({ ...v, contact: e.target.value }))} />
        <input className="input input-bordered w-full" placeholder="Pricing (e.g., USD 60/day)" value={form.pricingRange} onChange={(e) => setForm((v) => ({ ...v, pricingRange: e.target.value }))} />
        <input className="input input-bordered w-full md:col-span-2" placeholder="Image URL" value={form.image} onChange={(e) => setForm((v) => ({ ...v, image: e.target.value }))} />
        <textarea className="textarea textarea-bordered md:col-span-2" rows={4} placeholder="Guide description" value={form.description} onChange={(e) => setForm((v) => ({ ...v, description: e.target.value }))} required />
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
                      <div className="text-xs text-base-content/50 line-clamp-1">{guide.specialization || 'General'}</div>
                    </td>
                    <td>{guide.region?.name || '-'}</td>
                    <td>
                      <span className={`badge ${guide.status === 'PUBLISHED' ? 'badge-success' : 'badge-ghost'}`}>{guide.status}</span>
                    </td>
                    <td className="text-sm">{guide.languages?.join(', ') || '-'}</td>
                    <td>{guide.pricingRange || '-'}</td>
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
