'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  createAdminDiscoverItem,
  deleteAdminDiscoverItem,
  DiscoverAdminPayload,
  DiscoverCategory,
  DiscoverContentItem,
  DiscoverStatus,
  getAdminDiscoverItems,
  setAdminDiscoverItemStatus,
  updateAdminDiscoverItem,
} from '../../../services/discover.service';

type AdminDiscoverItem = DiscoverContentItem & { status: DiscoverStatus };

const CATEGORY_OPTIONS: Array<{ label: string; value: Uppercase<DiscoverCategory> }> = [
  { label: 'Experience', value: 'EXPERIENCE' },
  { label: 'Culture', value: 'CULTURE' },
  { label: 'Cuisine', value: 'CUISINE' },
  { label: 'Event', value: 'EVENT' },
];

type FormState = {
  slug: string;
  category: Uppercase<DiscoverCategory>;
  title: string;
  subtitle: string;
  image: string;
  shortDescription: string;
  longDescription: string;
  highlights: string;
  tips: string;
  location: string;
  bestTime: string;
  tags: string;
  spiceLevel: string;
  regionLabel: string;
  dateLabel: string;
  monthLabel: string;
  lat: string;
  lng: string;
  district: string;
  price: string;
  rating: string;
  duration: string;
  highlighted: boolean;
  status: DiscoverStatus;
};

const EMPTY_FORM: FormState = {
  slug: '',
  category: 'EXPERIENCE',
  title: '',
  subtitle: '',
  image: '',
  shortDescription: '',
  longDescription: '',
  highlights: '',
  tips: '',
  location: '',
  bestTime: '',
  tags: '',
  spiceLevel: '',
  regionLabel: '',
  dateLabel: '',
  monthLabel: '',
  lat: '',
  lng: '',
  district: '',
  price: '',
  rating: '',
  duration: '',
  highlighted: false,
  status: 'DRAFT',
};

export default function AdminDiscoverPage() {
  const [items, setItems] = useState<AdminDiscoverItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<DiscoverStatus | ''>('');
  const [categoryFilter, setCategoryFilter] = useState<Uppercase<DiscoverCategory> | ''>('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAdminDiscoverItems(categoryFilter || undefined, statusFilter || undefined, appliedQuery || undefined);
      setItems(data.items || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load discover content');
    } finally {
      setLoading(false);
    }
  }, [appliedQuery, categoryFilter, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const payload = useMemo<DiscoverAdminPayload>(() => ({
    slug: form.slug.trim(),
    category: form.category,
    title: form.title.trim(),
    subtitle: form.subtitle.trim() || undefined,
    image: form.image.trim(),
    shortDescription: form.shortDescription.trim(),
    longDescription: form.longDescription.trim(),
    highlights: form.highlights.split(',').map((value) => value.trim()).filter(Boolean),
    tips: form.tips.split(',').map((value) => value.trim()).filter(Boolean),
    location: form.location.trim() || undefined,
    bestTime: form.bestTime.trim() || undefined,
    tags: form.tags.split(',').map((value) => value.trim()).filter(Boolean),
    spiceLevel: form.spiceLevel.trim() || undefined,
    regionLabel: form.regionLabel.trim() || undefined,
    dateLabel: form.dateLabel.trim() || undefined,
    monthLabel: form.monthLabel.trim() || undefined,
    lat: form.lat ? Number(form.lat) : undefined,
    lng: form.lng ? Number(form.lng) : undefined,
    district: form.district.trim() || undefined,
    price: form.price.trim() || undefined,
    rating: form.rating ? Number(form.rating) : undefined,
    duration: form.duration.trim() || undefined,
    highlighted: form.highlighted,
    status: form.status,
  }), [form]);

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editingId) {
        await updateAdminDiscoverItem(editingId, payload);
      } else {
        await createAdminDiscoverItem(payload);
      }
      resetForm();
      await load();
    } catch (err: any) {
      setError(err.message || 'Failed to save discover content');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item: AdminDiscoverItem) => {
    setEditingId(item.id);
    setForm({
      slug: item.slug,
      category: item.category.toUpperCase() as Uppercase<DiscoverCategory>,
      title: item.title,
      subtitle: item.subtitle || '',
      image: item.image,
      shortDescription: item.shortDescription,
      longDescription: item.longDescription,
      highlights: (item.highlights || []).join(', '),
      tips: (item.tips || []).join(', '),
      location: item.location || '',
      bestTime: item.bestTime || '',
      tags: (item.tags || []).join(', '),
      spiceLevel: item.spiceLevel || '',
      regionLabel: item.region || '',
      dateLabel: item.date || '',
      monthLabel: item.month || '',
      lat: item.coordinates?.lat ? String(item.coordinates.lat) : '',
      lng: item.coordinates?.lng ? String(item.coordinates.lng) : '',
      district: item.district || '',
      price: item.price || '',
      rating: item.rating ? String(item.rating) : '',
      duration: item.duration || '',
      highlighted: item.highlighted || false,
      status: item.status,
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this discover item?')) return;
    try {
      await deleteAdminDiscoverItem(id);
      await load();
    } catch (err: any) {
      setError(err.message || 'Failed to delete discover item');
    }
  };

  const handleToggleStatus = async (item: AdminDiscoverItem) => {
    const nextStatus: DiscoverStatus = item.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    try {
      await setAdminDiscoverItemStatus(item.id, nextStatus);
      await load();
    } catch (err: any) {
      setError(err.message || 'Failed to update status');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-base-content">Discover Content</h1>
          <p className="mt-1 text-sm text-base-content/50">Manage culture, cuisine, event, and experience stories shown on the Discover pages.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            className="input input-bordered"
            placeholder="Search title or place"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') setAppliedQuery(query.trim());
            }}
          />
          <select className="select select-bordered" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value as Uppercase<DiscoverCategory> | '')}>
            <option value="">All categories</option>
            {CATEGORY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
          <select className="select select-bordered" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as DiscoverStatus | '')}>
            <option value="">All statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
          </select>
          <button className="btn btn-primary" onClick={() => setAppliedQuery(query.trim())}>Filter</button>
        </div>
      </div>

      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <form onSubmit={handleSubmit} className="grid gap-4 rounded-2xl border border-black/[0.06] bg-white p-5 shadow-soft md:grid-cols-2">
        <input className="input input-bordered w-full" placeholder="Slug" value={form.slug} onChange={(e) => setForm((value) => ({ ...value, slug: e.target.value }))} required />
        <select className="select select-bordered w-full" value={form.category} onChange={(e) => setForm((value) => ({ ...value, category: e.target.value as Uppercase<DiscoverCategory> }))}>
          {CATEGORY_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
        <input className="input input-bordered w-full" placeholder="Title" value={form.title} onChange={(e) => setForm((value) => ({ ...value, title: e.target.value }))} required />
        <input className="input input-bordered w-full" placeholder="Subtitle" value={form.subtitle} onChange={(e) => setForm((value) => ({ ...value, subtitle: e.target.value }))} />
        <input className="input input-bordered w-full md:col-span-2" placeholder="Image URL or public path" value={form.image} onChange={(e) => setForm((value) => ({ ...value, image: e.target.value }))} required />
        <textarea className="textarea textarea-bordered md:col-span-2" rows={2} placeholder="Short description" value={form.shortDescription} onChange={(e) => setForm((value) => ({ ...value, shortDescription: e.target.value }))} required />
        <textarea className="textarea textarea-bordered md:col-span-2" rows={4} placeholder="Long description" value={form.longDescription} onChange={(e) => setForm((value) => ({ ...value, longDescription: e.target.value }))} required />
        <input className="input input-bordered w-full" placeholder="Tags (comma separated)" value={form.tags} onChange={(e) => setForm((value) => ({ ...value, tags: e.target.value }))} />
        <input className="input input-bordered w-full" placeholder="Highlights (comma separated)" value={form.highlights} onChange={(e) => setForm((value) => ({ ...value, highlights: e.target.value }))} />
        <input className="input input-bordered w-full" placeholder="Tips (comma separated)" value={form.tips} onChange={(e) => setForm((value) => ({ ...value, tips: e.target.value }))} />
        <input className="input input-bordered w-full" placeholder="Location" value={form.location} onChange={(e) => setForm((value) => ({ ...value, location: e.target.value }))} />
        <input className="input input-bordered w-full" placeholder="Best time" value={form.bestTime} onChange={(e) => setForm((value) => ({ ...value, bestTime: e.target.value }))} />
        <input className="input input-bordered w-full" placeholder="Region label" value={form.regionLabel} onChange={(e) => setForm((value) => ({ ...value, regionLabel: e.target.value }))} />
        <input className="input input-bordered w-full" placeholder="District" value={form.district} onChange={(e) => setForm((value) => ({ ...value, district: e.target.value }))} />
        <input className="input input-bordered w-full" placeholder="Date label" value={form.dateLabel} onChange={(e) => setForm((value) => ({ ...value, dateLabel: e.target.value }))} />
        <input className="input input-bordered w-full" placeholder="Month label" value={form.monthLabel} onChange={(e) => setForm((value) => ({ ...value, monthLabel: e.target.value }))} />
        <input className="input input-bordered w-full" placeholder="Spice level" value={form.spiceLevel} onChange={(e) => setForm((value) => ({ ...value, spiceLevel: e.target.value }))} />
        <input className="input input-bordered w-full" placeholder="Duration" value={form.duration} onChange={(e) => setForm((value) => ({ ...value, duration: e.target.value }))} />
        <input className="input input-bordered w-full" placeholder="Price" value={form.price} onChange={(e) => setForm((value) => ({ ...value, price: e.target.value }))} />
        <input className="input input-bordered w-full" placeholder="Rating" value={form.rating} onChange={(e) => setForm((value) => ({ ...value, rating: e.target.value }))} />
        <input className="input input-bordered w-full" placeholder="Latitude" value={form.lat} onChange={(e) => setForm((value) => ({ ...value, lat: e.target.value }))} />
        <input className="input input-bordered w-full" placeholder="Longitude" value={form.lng} onChange={(e) => setForm((value) => ({ ...value, lng: e.target.value }))} />
        <label className="label cursor-pointer justify-start gap-3">
          <input type="checkbox" className="checkbox checkbox-primary" checked={form.highlighted} onChange={(e) => setForm((value) => ({ ...value, highlighted: e.target.checked }))} />
          <span className="label-text">Highlighted item</span>
        </label>
        <select className="select select-bordered w-full" value={form.status} onChange={(e) => setForm((value) => ({ ...value, status: e.target.value as DiscoverStatus }))}>
          <option value="DRAFT">Draft</option>
          <option value="PUBLISHED">Published</option>
        </select>
        <div className="flex items-center gap-2 md:col-span-2 md:justify-end">
          {editingId && <button type="button" className="btn btn-ghost" onClick={resetForm}>Cancel Edit</button>}
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : editingId ? 'Update Item' : 'Create Item'}
          </button>
        </div>
      </form>

      <div className="overflow-hidden rounded-2xl border border-black/[0.06] bg-white shadow-soft">
        <div className="overflow-x-auto">
          <table className="table w-full">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Status</th>
                <th>Location</th>
                <th>Tags</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="py-10 text-center"><span className="loading loading-spinner loading-md" /></td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={6} className="py-10 text-center text-base-content/50">No discover items found</td></tr>
              ) : items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className="font-semibold">{item.title}</div>
                    <div className="text-xs text-base-content/50">{item.slug}</div>
                  </td>
                  <td className="capitalize">{item.category}</td>
                  <td><span className={`badge ${item.status === 'PUBLISHED' ? 'badge-success' : 'badge-ghost'}`}>{item.status}</span></td>
                  <td>{item.location || '-'}</td>
                  <td className="max-w-[220px] truncate text-sm text-base-content/60">{item.tags.join(', ') || '-'}</td>
                  <td className="space-x-2 text-right">
                    <button className="btn btn-xs" onClick={() => handleEdit(item)}>Edit</button>
                    <button className="btn btn-xs" onClick={() => handleToggleStatus(item)}>
                      {item.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
                    </button>
                    <button className="btn btn-xs btn-error" onClick={() => handleDelete(item.id)}>Delete</button>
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
