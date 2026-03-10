'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  getAdminPois,
  createAdminPoi,
  updateAdminPoi,
  deleteAdminPoi,
  togglePoiStatus,
  getAdminCategories,
  getAdminTags,
  getPoiNearbyServices,
  createPoiNearbyService,
  updateNearbyService,
  deleteNearbyService,
  uploadImage,
} from '../../../services/admin.service';

interface Poi {
  id: string;
  title: string;
  description?: string;
  lat?: number;
  lng?: number;
  images?: string[];
  priceLevel?: string;
  durationMin?: number;
  status: string;
  category?: { id: string; name: string; slug: string };
  region?: { id: string; name: string };
  tags?: Array<{ tag: { id: string; name: string; slug: string } }>;
  _count?: { itineraryItems: number };
  createdAt: string;
  subtitle?: string;
  shortDesc?: string;
  bestTime?: string;
  rating?: number;
  district?: string;
  scams?: string;
  highlights?: string[];
  tips?: string[];
  duration?: string;
  price?: string;
  location?: string;
  highlighted?: boolean;
  equipment?: string[];
  warnings?: string[];
  hotels?: Array<{ name: string; price: string; rating: number; image: string }>;
  restaurants?: Array<{ name: string; cuisine: string; rating: number }>;
}

interface Category { id: string; name: string; slug: string; }
interface Tag { id: string; name: string; slug: string; }
interface NearbyServiceItem {
  id: string;
  type: string;
  name: string;
  phone?: string;
  distance?: string;
  address?: string;
  lat?: number;
  lng?: number;
}

const SERVICE_TYPES = [
  { value: 'police', label: 'Police' },
  { value: 'hospital', label: 'Hospital' },
  { value: 'pharmacy', label: 'Pharmacy' },
  { value: 'atm', label: 'ATM' },
  { value: 'tourist_police', label: 'Tourist Police' },
  { value: 'fire_station', label: 'Fire Station' },
];

const SERVICE_TYPE_LABELS: Record<string, string> = Object.fromEntries(SERVICE_TYPES.map(s => [s.value, s.label]));

const PRICE_LEVELS = ['FREE', 'LOW', 'MEDIUM', 'HIGH'];
const PRICE_COLORS: Record<string, string> = {
  FREE: 'bg-emerald-50 text-emerald-600',
  LOW: 'bg-blue-50 text-blue-600',
  MEDIUM: 'bg-amber-50 text-amber-600',
  HIGH: 'bg-red-50 text-red-600',
};

export default function AdminPlacesPage() {
  const [pois, setPois] = useState<Poi[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const [showModal, setShowModal] = useState(false);
  const [editingPoi, setEditingPoi] = useState<Poi | null>(null);
  const [form, setForm] = useState({
    title: '', description: '', latitude: '', longitude: '',
    imageUrl: '', priceLevel: 'FREE', estimatedDuration: '60',
    categoryId: '', tagNames: '',
    subtitle: '', shortDesc: '', bestTime: '', rating: '',
    district: '', scams: '', duration: '', price: '', location: '',
    highlighted: false as boolean,
    highlights: '', tips: '', equipment: '', warnings: '',
  });
  const [formHotels, setFormHotels] = useState<{ name: string; price: string; rating: string; image: string }[]>([]);
  const [formRestaurants, setFormRestaurants] = useState<{ name: string; cuisine: string; rating: string }[]>([]);
  const [saving, setSaving] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const limit = 20;

  // Nearby services state
  const [nearbyServices, setNearbyServices] = useState<NearbyServiceItem[]>([]);
  const [nsLoading, setNsLoading] = useState(false);
  const [nsForm, setNsForm] = useState({ type: 'police', name: '', phone: '', distance: '', address: '', lat: '', lng: '' });
  const [showNsForm, setShowNsForm] = useState(false);
  const [editingNsId, setEditingNsId] = useState<string | null>(null);
  const [nsSaving, setNsSaving] = useState(false);

  useEffect(() => {
    getAdminCategories().then(setCategories).catch(() => { });
    getAdminTags().then(setTags).catch(() => { });
  }, []);

  const fetchPois = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAdminPois(page, limit, search || undefined, statusFilter || undefined, categoryFilter || undefined);
      setPois(data.pois);
      setTotal(data.total);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }, [page, search, statusFilter, categoryFilter]);

  useEffect(() => { fetchPois(); }, [fetchPois]);

  const openCreate = () => {
    setEditingPoi(null);
    setForm({
      title: '', description: '', latitude: '', longitude: '',
      imageUrl: '', priceLevel: 'FREE', estimatedDuration: '60',
      categoryId: categories[0]?.id || '', tagNames: '',
      subtitle: '', shortDesc: '', bestTime: '', rating: '',
      district: '', scams: '', duration: '', price: '', location: '',
      highlighted: false, highlights: '', tips: '', equipment: '', warnings: '',
    });
    setFormHotels([]);
    setFormRestaurants([]);
    setNearbyServices([]);
    setShowNsForm(false);
    setEditingNsId(null);
    setShowModal(true);
  };

  const openEdit = (poi: Poi) => {
    setEditingPoi(poi);
    setForm({
      title: poi.title, description: poi.description || '',
      latitude: poi.lat?.toString() || '', longitude: poi.lng?.toString() || '',
      imageUrl: poi.images?.[0] || '', priceLevel: poi.priceLevel || 'FREE',
      estimatedDuration: poi.durationMin?.toString() || '60',
      categoryId: poi.category?.id || '',
      tagNames: poi.tags?.map((pt) => pt.tag.name).join(', ') || '',
      subtitle: poi.subtitle || '', shortDesc: poi.shortDesc || '',
      bestTime: poi.bestTime || '', rating: poi.rating?.toString() || '',
      district: poi.district || '', scams: poi.scams || '',
      duration: poi.duration || '', price: poi.price || '',
      location: poi.location || '', highlighted: poi.highlighted || false,
      highlights: poi.highlights?.join(', ') || '',
      tips: poi.tips?.join(', ') || '',
      equipment: poi.equipment?.join(', ') || '',
      warnings: poi.warnings?.join(', ') || '',
    });
    setFormHotels((poi.hotels as any[])?.map(h => ({
      name: h.name || '', price: h.price || '', rating: h.rating?.toString() || '', image: h.image || '',
    })) || []);
    setFormRestaurants((poi.restaurants as any[])?.map(r => ({
      name: r.name || '', cuisine: r.cuisine || '', rating: r.rating?.toString() || '',
    })) || []);
    setShowNsForm(false);
    setEditingNsId(null);
    setShowModal(true);
    // Fetch nearby services
    setNsLoading(true);
    getPoiNearbyServices(poi.id)
      .then(setNearbyServices)
      .catch(() => setNearbyServices([]))
      .finally(() => setNsLoading(false));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const tagList = form.tagNames ? form.tagNames.split(',').map((t) => t.trim()).filter(Boolean) : [];
      const splitList = (s: string) => s ? s.split(',').map(v => v.trim()).filter(Boolean) : [];
      const payload: any = {
        title: form.title, description: form.description || undefined,
        lat: form.latitude ? parseFloat(form.latitude) : undefined,
        lng: form.longitude ? parseFloat(form.longitude) : undefined,
        images: form.imageUrl ? [form.imageUrl] : [],
        priceLevel: form.priceLevel, durationMin: parseInt(form.estimatedDuration) || 60,
        categoryId: form.categoryId || undefined,
        tags: tagList.map((t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-')),
        subtitle: form.subtitle || undefined,
        shortDesc: form.shortDesc || undefined,
        bestTime: form.bestTime || undefined,
        rating: form.rating ? parseFloat(form.rating) : undefined,
        district: form.district || undefined,
        scams: form.scams || undefined,
        duration: form.duration || undefined,
        price: form.price || undefined,
        location: form.location || undefined,
        highlighted: form.highlighted,
        highlights: splitList(form.highlights),
        tips: splitList(form.tips),
        equipment: splitList(form.equipment),
        warnings: splitList(form.warnings),
        hotels: formHotels.filter(h => h.name).map(h => ({
          name: h.name, price: h.price, rating: h.rating ? parseFloat(h.rating) : 0, image: h.image,
        })),
        restaurants: formRestaurants.filter(r => r.name).map(r => ({
          name: r.name, cuisine: r.cuisine, rating: r.rating ? parseFloat(r.rating) : 0,
        })),
      };
      if (editingPoi) await updateAdminPoi(editingPoi.id, payload);
      else await createAdminPoi(payload);
      setShowModal(false);
      fetchPois();
    } catch (e: any) { alert(`Failed to save: ${e.message}`); }
    finally { setSaving(false); }
  };

  const handleToggle = async (poi: Poi) => {
    setActionLoading(poi.id);
    try {
      const updated = await togglePoiStatus(poi.id);
      setPois((prev) => prev.map((p) => p.id === poi.id ? { ...p, status: updated.status } : p));
    } catch (e: any) { alert(`Failed: ${e.message}`); }
    finally { setActionLoading(null); }
  };

  const handleDelete = async (poi: Poi) => {
    if (!confirm(`Delete "${poi.title}"? This cannot be undone.`)) return;
    setActionLoading(poi.id);
    try {
      await deleteAdminPoi(poi.id);
      setPois((prev) => prev.filter((p) => p.id !== poi.id));
      setTotal((t) => t - 1);
    } catch (e: any) { alert(`Failed: ${e.message}`); }
    finally { setActionLoading(null); }
  };

  const totalPages = Math.ceil(total / limit);

  // Nearby services handlers
  const resetNsForm = () => {
    setNsForm({ type: 'police', name: '', phone: '', distance: '', address: '', lat: '', lng: '' });
    setShowNsForm(false);
    setEditingNsId(null);
  };

  const handleNsSave = async () => {
    if (!editingPoi || !nsForm.name.trim()) return;
    setNsSaving(true);
    try {
      const payload = {
        type: nsForm.type,
        name: nsForm.name.trim(),
        phone: nsForm.phone.trim() || undefined,
        distance: nsForm.distance.trim() || undefined,
        address: nsForm.address.trim() || undefined,
        lat: nsForm.lat ? parseFloat(nsForm.lat) : undefined,
        lng: nsForm.lng ? parseFloat(nsForm.lng) : undefined,
      };
      if (editingNsId) {
        const updated = await updateNearbyService(editingNsId, payload);
        setNearbyServices(prev => prev.map(s => s.id === editingNsId ? updated : s));
      } else {
        const created = await createPoiNearbyService(editingPoi.id, payload);
        setNearbyServices(prev => [...prev, created]);
      }
      resetNsForm();
    } catch (e: any) { alert(`Failed: ${e.message}`); }
    finally { setNsSaving(false); }
  };

  const handleNsEdit = (svc: NearbyServiceItem) => {
    setEditingNsId(svc.id);
    setNsForm({
      type: svc.type, name: svc.name,
      phone: svc.phone || '', distance: svc.distance || '',
      address: svc.address || '',
      lat: svc.lat?.toString() || '', lng: svc.lng?.toString() || '',
    });
    setShowNsForm(true);
  };

  const handleNsDelete = async (id: string) => {
    if (!confirm('Delete this nearby service?')) return;
    try {
      await deleteNearbyService(id);
      setNearbyServices(prev => prev.filter(s => s.id !== id));
    } catch (e: any) { alert(`Failed: ${e.message}`); }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-base-content tracking-tight">Places</h1>
          <p className="text-sm text-base-content/50 mt-1">Manage points of interest and attractions</p>
        </div>
        <button
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white text-[13px] font-semibold shadow-sm hover:bg-primary/90 hover:shadow-md transition-all"
          onClick={openCreate}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Add Place
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-xs">
          <svg xmlns="http://www.w3.org/2000/svg" className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-base-content/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input
            type="text"
            placeholder="Search places..."
            className="w-full rounded-xl border border-black/[0.08] bg-white pl-10 pr-4 py-2.5 text-[13px] placeholder:text-base-content/30 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select
          className="rounded-xl border border-black/[0.08] bg-white px-4 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer"
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
        >
          <option value="">All Status</option>
          <option value="PUBLISHED">Published</option>
          <option value="DRAFT">Draft</option>
        </select>
        <select
          className="rounded-xl border border-black/[0.08] bg-white px-4 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer"
          value={categoryFilter}
          onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}
        >
          <option value="">All Categories</option>
          {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
        </select>
        <span className="text-[12px] font-medium text-base-content/40 ml-auto tabular-nums">{total} places</span>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-600 font-medium">{error}</div>
      )}

      {/* Table */}
      <div className="rounded-2xl bg-white border border-black/[0.04] shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-black/[0.04]">
                <th className="px-6 py-3.5 text-left text-[10px] font-bold text-base-content/40 uppercase tracking-wider">Place</th>
                <th className="px-4 py-3.5 text-left text-[10px] font-bold text-base-content/40 uppercase tracking-wider hidden md:table-cell">Category</th>
                <th className="px-4 py-3.5 text-left text-[10px] font-bold text-base-content/40 uppercase tracking-wider hidden lg:table-cell">Price</th>
                <th className="px-4 py-3.5 text-left text-[10px] font-bold text-base-content/40 uppercase tracking-wider hidden lg:table-cell">Duration</th>
                <th className="px-4 py-3.5 text-left text-[10px] font-bold text-base-content/40 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3.5 text-center text-[10px] font-bold text-base-content/40 uppercase tracking-wider hidden sm:table-cell">Usage</th>
                <th className="px-4 py-3.5 text-right text-[10px] font-bold text-base-content/40 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="py-16 text-center"><span className="loading loading-spinner loading-md text-primary" /></td></tr>
              ) : pois.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-12 h-12 rounded-2xl bg-base-200/50 flex items-center justify-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-base-content/20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                        </svg>
                      </div>
                      <p className="text-sm text-base-content/40">No places found</p>
                    </div>
                  </td>
                </tr>
              ) : (
                pois.map((p, i) => (
                  <tr key={p.id} className={`hover:bg-primary/[0.015] transition-colors ${i < pois.length - 1 ? 'border-b border-black/[0.03]' : ''}`}>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        {p.images?.[0] ? (
                          <img
                            src={p.images[0]}
                            alt={p.title}
                            className="h-10 w-10 rounded-xl object-cover shadow-sm"
                            onError={(e) => { (e.target as HTMLImageElement).src = '/images/placeholder.svg'; }}
                          />
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 text-primary">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M18 3.75H6A2.25 2.25 0 003.75 6v12A2.25 2.25 0 006 20.25h12A2.25 2.25 0 0020.25 18V6A2.25 2.25 0 0018 3.75z" />
                            </svg>
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-[13px] font-semibold text-base-content truncate max-w-[200px]">{p.title}</p>
                          <p className="text-[10px] text-base-content/30 font-mono truncate max-w-[200px]">{p.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 hidden md:table-cell">
                      <span className="text-[12px] font-medium text-base-content/60">
                        {p.category?.name || '—'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 hidden lg:table-cell">
                      <span className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${PRICE_COLORS[p.priceLevel || ''] || 'bg-base-200/50 text-base-content/40'}`}>
                        {p.priceLevel || '—'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 hidden lg:table-cell">
                      <span className="text-[12px] text-base-content/50">{p.durationMin ? `${p.durationMin} min` : '—'}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        onClick={() => handleToggle(p)}
                        disabled={actionLoading === p.id}
                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all hover:shadow-sm cursor-pointer ${p.status === 'PUBLISHED' ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100' : 'bg-amber-50 text-amber-600 hover:bg-amber-100'
                          } ${actionLoading === p.id ? 'opacity-50' : ''}`}
                      >
                        <span className={`w-1 h-1 rounded-full ${p.status === 'PUBLISHED' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                        {p.status}
                      </button>
                    </td>
                    <td className="px-4 py-3.5 text-center hidden sm:table-cell">
                      <span className="inline-flex items-center justify-center min-w-[28px] px-1.5 py-0.5 rounded-full bg-primary/[0.06] text-primary text-[11px] font-bold">
                        {p._count?.itineraryItems ?? 0}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex justify-end gap-1">
                        <button
                          className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-base-content/30 hover:bg-primary/5 hover:text-primary transition-all"
                          onClick={() => openEdit(p)}
                          title="Edit"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                          </svg>
                        </button>
                        <button
                          className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-base-content/30 hover:bg-red-50 hover:text-red-500 transition-all"
                          disabled={actionLoading === p.id}
                          onClick={() => handleDelete(p)}
                          title="Delete"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center pt-2">
          <div className="flex items-center gap-1">
            <button className="flex items-center justify-center w-9 h-9 rounded-xl text-base-content/40 hover:bg-white hover:text-base-content hover:shadow-soft transition-all disabled:opacity-30" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" /></svg>
            </button>
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
              let p: number;
              if (totalPages <= 5) p = i + 1; else if (page <= 3) p = i + 1; else if (page >= totalPages - 2) p = totalPages - 4 + i; else p = page - 2 + i;
              return <button key={p} className={`flex items-center justify-center w-9 h-9 rounded-xl text-[13px] font-semibold transition-all ${p === page ? 'bg-primary text-white shadow-sm' : 'text-base-content/50 hover:bg-white hover:shadow-soft'}`} onClick={() => setPage(p)}>{p}</button>;
            })}
            <button className="flex items-center justify-center w-9 h-9 rounded-xl text-base-content/40 hover:bg-white hover:text-base-content hover:shadow-soft transition-all disabled:opacity-30" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" /></svg>
            </button>
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div
            className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl bg-white shadow-float"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="sticky top-0 flex items-center justify-between px-6 py-4 border-b border-black/[0.04] bg-white rounded-t-2xl z-10">
              <div>
                <h3 className="text-[16px] font-display font-bold text-base-content">
                  {editingPoi ? 'Edit Place' : 'New Place'}
                </h3>
                {editingPoi && <p className="text-[11px] text-base-content/40 mt-0.5">{editingPoi.title}</p>}
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="flex items-center justify-center w-8 h-8 rounded-lg text-base-content/30 hover:bg-base-200/50 hover:text-base-content/60 transition-all"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5">
              {/* Title */}
              <div>
                <label className="block text-[12px] font-semibold text-base-content/60 uppercase tracking-wider mb-1.5">Title *</label>
                <input
                  type="text"
                  className="w-full rounded-xl border border-black/[0.08] bg-white px-4 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Enter place name"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-[12px] font-semibold text-base-content/60 uppercase tracking-wider mb-1.5">Description</label>
                <textarea
                  className="w-full rounded-xl border border-black/[0.08] bg-white px-4 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all resize-none"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe this place..."
                />
              </div>

              {/* Category + Price */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold text-base-content/60 uppercase tracking-wider mb-1.5">Category</label>
                  <select
                    className="w-full rounded-xl border border-black/[0.08] bg-white px-4 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer"
                    value={form.categoryId}
                    onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                  >
                    <option value="">Select...</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-base-content/60 uppercase tracking-wider mb-1.5">Price Level</label>
                  <select
                    className="w-full rounded-xl border border-black/[0.08] bg-white px-4 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer"
                    value={form.priceLevel}
                    onChange={(e) => setForm({ ...form, priceLevel: e.target.value })}
                  >
                    {PRICE_LEVELS.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
              </div>

              {/* Lat + Lng */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold text-base-content/60 uppercase tracking-wider mb-1.5">Latitude</label>
                  <input type="number" step="any" className="w-full rounded-xl border border-black/[0.08] bg-white px-4 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" value={form.latitude} onChange={(e) => setForm({ ...form, latitude: e.target.value })} placeholder="e.g. 6.0535" />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-base-content/60 uppercase tracking-wider mb-1.5">Longitude</label>
                  <input type="number" step="any" className="w-full rounded-xl border border-black/[0.08] bg-white px-4 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" value={form.longitude} onChange={(e) => setForm({ ...form, longitude: e.target.value })} placeholder="e.g. 80.2210" />
                </div>
              </div>

              {/* Duration + Image */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold text-base-content/60 uppercase tracking-wider mb-1.5">Duration (min)</label>
                  <input type="number" className="w-full rounded-xl border border-black/[0.08] bg-white px-4 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" value={form.estimatedDuration} onChange={(e) => setForm({ ...form, estimatedDuration: e.target.value })} />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-base-content/60 uppercase tracking-wider mb-1.5">Image</label>
                  {form.imageUrl && (
                    <div className="relative mb-2 rounded-xl overflow-hidden border border-black/[0.08]">
                      <img src={form.imageUrl} alt="Preview" className="w-full h-32 object-cover" />
                      <button type="button" className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/50 text-white flex items-center justify-center text-xs hover:bg-black/70 transition-colors" onClick={() => setForm({ ...form, imageUrl: '' })}>×</button>
                    </div>
                  )}
                  <label className={`flex items-center justify-center gap-2 w-full rounded-xl border-2 border-dashed border-black/[0.12] bg-base-100/50 px-4 py-3 text-[13px] cursor-pointer hover:border-primary/40 hover:bg-primary/5 transition-all ${imageUploading ? 'opacity-50 pointer-events-none' : ''}`}>
                    {imageUploading ? (
                      <><span className="loading loading-spinner loading-sm"></span> Uploading...</>
                    ) : (
                      <><svg className="w-4 h-4 text-base-content/40" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg> {form.imageUrl ? 'Change image' : 'Choose image from device'}</>
                    )}
                    <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setImageUploading(true);
                      try {
                        const result = await uploadImage(file);
                        setForm((prev) => ({ ...prev, imageUrl: result.url }));
                      } catch (err) {
                        alert('Failed to upload image. Please try again.');
                      } finally {
                        setImageUploading(false);
                        e.target.value = '';
                      }
                    }} />
                  </label>
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className="block text-[12px] font-semibold text-base-content/60 uppercase tracking-wider mb-1.5">Tags</label>
                <input
                  type="text"
                  className="w-full rounded-xl border border-black/[0.08] bg-white px-4 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                  placeholder="beach, nature, historic"
                  value={form.tagNames}
                  onChange={(e) => setForm({ ...form, tagNames: e.target.value })}
                />
                {tags.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {tags.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary/[0.04] text-primary/70 text-[11px] font-medium hover:bg-primary/[0.08] hover:text-primary transition-all"
                        onClick={() => {
                          const current = form.tagNames.split(',').map((s) => s.trim()).filter(Boolean);
                          if (!current.includes(t.name)) {
                            setForm({ ...form, tagNames: [...current, t.name].join(', ') });
                          }
                        }}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                        </svg>
                        {t.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Short Description */}
              <div>
                <label className="block text-[12px] font-semibold text-base-content/60 uppercase tracking-wider mb-1.5">Short Description</label>
                <textarea
                  className="w-full rounded-xl border border-black/[0.08] bg-white px-4 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all resize-none"
                  rows={2}
                  value={form.shortDesc}
                  onChange={(e) => setForm({ ...form, shortDesc: e.target.value })}
                  placeholder="Brief summary for cards..."
                />
              </div>

              {/* Subtitle + Highlighted */}
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2">
                  <label className="block text-[12px] font-semibold text-base-content/60 uppercase tracking-wider mb-1.5">Subtitle</label>
                  <input type="text" className="w-full rounded-xl border border-black/[0.08] bg-white px-4 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} placeholder="e.g. Ancient Wonder" />
                </div>
                <div className="flex flex-col justify-end">
                  <label className="flex items-center gap-2 cursor-pointer py-2.5">
                    <input type="checkbox" className="checkbox checkbox-primary checkbox-sm" checked={form.highlighted} onChange={(e) => setForm({ ...form, highlighted: e.target.checked })} />
                    <span className="text-[12px] font-semibold text-base-content/60">Featured</span>
                  </label>
                </div>
              </div>

              {/* Rating + District + Location */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold text-base-content/60 uppercase tracking-wider mb-1.5">Rating</label>
                  <input type="number" step="0.1" min="0" max="5" className="w-full rounded-xl border border-black/[0.08] bg-white px-4 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })} placeholder="4.8" />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-base-content/60 uppercase tracking-wider mb-1.5">District</label>
                  <input type="text" className="w-full rounded-xl border border-black/[0.08] bg-white px-4 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} placeholder="Galle District" />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-base-content/60 uppercase tracking-wider mb-1.5">Location</label>
                  <input type="text" className="w-full rounded-xl border border-black/[0.08] bg-white px-4 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Southern Coast" />
                </div>
              </div>

              {/* Duration (display) + Price (display) */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold text-base-content/60 uppercase tracking-wider mb-1.5">Duration (Display)</label>
                  <input type="text" className="w-full rounded-xl border border-black/[0.08] bg-white px-4 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} placeholder="2-3 Hours" />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-base-content/60 uppercase tracking-wider mb-1.5">Price (Display)</label>
                  <input type="text" className="w-full rounded-xl border border-black/[0.08] bg-white px-4 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="Free / $$ / $$$" />
                </div>
              </div>

              {/* Best Time */}
              <div>
                <label className="block text-[12px] font-semibold text-base-content/60 uppercase tracking-wider mb-1.5">Best Time to Visit</label>
                <input type="text" className="w-full rounded-xl border border-black/[0.08] bg-white px-4 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" value={form.bestTime} onChange={(e) => setForm({ ...form, bestTime: e.target.value })} placeholder="e.g. Dec - Apr" />
              </div>

              {/* Lists (comma-separated) */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold text-base-content/60 uppercase tracking-wider mb-1.5">Highlights</label>
                  <input type="text" className="w-full rounded-xl border border-black/[0.08] bg-white px-4 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" value={form.highlights} onChange={(e) => setForm({ ...form, highlights: e.target.value })} placeholder="item1, item2, ..." />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-base-content/60 uppercase tracking-wider mb-1.5">Tips</label>
                  <input type="text" className="w-full rounded-xl border border-black/[0.08] bg-white px-4 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" value={form.tips} onChange={(e) => setForm({ ...form, tips: e.target.value })} placeholder="tip1, tip2, ..." />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold text-base-content/60 uppercase tracking-wider mb-1.5">What to Carry</label>
                  <input type="text" className="w-full rounded-xl border border-black/[0.08] bg-white px-4 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" value={form.equipment} onChange={(e) => setForm({ ...form, equipment: e.target.value })} placeholder="sunscreen, water, ..." />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-base-content/60 uppercase tracking-wider mb-1.5">Warnings</label>
                  <input type="text" className="w-full rounded-xl border border-black/[0.08] bg-white px-4 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" value={form.warnings} onChange={(e) => setForm({ ...form, warnings: e.target.value })} placeholder="warning1, warning2, ..." />
                </div>
              </div>

              {/* Scams / Watch Out */}
              <div>
                <label className="block text-[12px] font-semibold text-base-content/60 uppercase tracking-wider mb-1.5">Scams / Watch Out</label>
                <textarea
                  className="w-full rounded-xl border border-black/[0.08] bg-white px-4 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all resize-none"
                  rows={2}
                  value={form.scams}
                  onChange={(e) => setForm({ ...form, scams: e.target.value })}
                  placeholder="Warning about common scams..."
                />
              </div>

              {/* Hotels Editor */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-[12px] font-semibold text-base-content/60 uppercase tracking-wider">Hotels / Where to Stay</label>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary/[0.06] text-primary text-[11px] font-semibold hover:bg-primary/[0.12] transition-all"
                    onClick={() => setFormHotels([...formHotels, { name: '', price: '', rating: '', image: '/images/placeholder.svg' }])}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
                    Add Hotel
                  </button>
                </div>
                {formHotels.length === 0 && (
                  <p className="text-[12px] text-base-content/30 text-center py-3">No hotels added</p>
                )}
                <div className="space-y-2">
                  {formHotels.map((hotel, idx) => (
                    <div key={idx} className="flex items-center gap-2 p-3 rounded-xl bg-base-200/30 border border-black/[0.03]">
                      <div className="flex-1 grid grid-cols-4 gap-2">
                        <input type="text" className="rounded-lg border border-black/[0.08] bg-white px-2 py-1.5 text-[11px]" value={hotel.name} onChange={e => { const h = [...formHotels]; h[idx] = { ...h[idx], name: e.target.value }; setFormHotels(h); }} placeholder="Hotel name" />
                        <input type="text" className="rounded-lg border border-black/[0.08] bg-white px-2 py-1.5 text-[11px]" value={hotel.price} onChange={e => { const h = [...formHotels]; h[idx] = { ...h[idx], price: e.target.value }; setFormHotels(h); }} placeholder="$$$$" />
                        <input type="number" step="0.1" min="0" max="5" className="rounded-lg border border-black/[0.08] bg-white px-2 py-1.5 text-[11px]" value={hotel.rating || ''} onChange={e => { const h = [...formHotels]; h[idx] = { ...h[idx], rating: e.target.value }; setFormHotels(h); }} placeholder="4.5" />
                        <input type="text" className="rounded-lg border border-black/[0.08] bg-white px-2 py-1.5 text-[11px]" value={hotel.image} onChange={e => { const h = [...formHotels]; h[idx] = { ...h[idx], image: e.target.value }; setFormHotels(h); }} placeholder="Image URL" />
                      </div>
                      <button type="button" className="w-7 h-7 rounded-lg flex items-center justify-center text-base-content/30 hover:bg-red-50 hover:text-red-500 transition-all shrink-0" onClick={() => setFormHotels(formHotels.filter((_, i) => i !== idx))}>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Restaurants Editor */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-[12px] font-semibold text-base-content/60 uppercase tracking-wider">Restaurants</label>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary/[0.06] text-primary text-[11px] font-semibold hover:bg-primary/[0.12] transition-all"
                    onClick={() => setFormRestaurants([...formRestaurants, { name: '', cuisine: '', rating: '' }])}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
                    Add Restaurant
                  </button>
                </div>
                {formRestaurants.length === 0 && (
                  <p className="text-[12px] text-base-content/30 text-center py-3">No restaurants added</p>
                )}
                <div className="space-y-2">
                  {formRestaurants.map((rest, idx) => (
                    <div key={idx} className="flex items-center gap-2 p-3 rounded-xl bg-base-200/30 border border-black/[0.03]">
                      <div className="flex-1 grid grid-cols-3 gap-2">
                        <input type="text" className="rounded-lg border border-black/[0.08] bg-white px-2 py-1.5 text-[11px]" value={rest.name} onChange={e => { const r = [...formRestaurants]; r[idx] = { ...r[idx], name: e.target.value }; setFormRestaurants(r); }} placeholder="Restaurant name" />
                        <input type="text" className="rounded-lg border border-black/[0.08] bg-white px-2 py-1.5 text-[11px]" value={rest.cuisine} onChange={e => { const r = [...formRestaurants]; r[idx] = { ...r[idx], cuisine: e.target.value }; setFormRestaurants(r); }} placeholder="Cuisine type" />
                        <input type="number" step="0.1" min="0" max="5" className="rounded-lg border border-black/[0.08] bg-white px-2 py-1.5 text-[11px]" value={rest.rating || ''} onChange={e => { const r = [...formRestaurants]; r[idx] = { ...r[idx], rating: e.target.value }; setFormRestaurants(r); }} placeholder="4.5" />
                      </div>
                      <button type="button" className="w-7 h-7 rounded-lg flex items-center justify-center text-base-content/30 hover:bg-red-50 hover:text-red-500 transition-all shrink-0" onClick={() => setFormRestaurants(formRestaurants.filter((_, i) => i !== idx))}>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Nearby Services — only show in edit mode */}
              {editingPoi && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="block text-[12px] font-semibold text-base-content/60 uppercase tracking-wider">Nearby Services</label>
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary/[0.06] text-primary text-[11px] font-semibold hover:bg-primary/[0.12] transition-all"
                      onClick={() => { resetNsForm(); setShowNsForm(true); }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                      </svg>
                      Add Service
                    </button>
                  </div>

                  {nsLoading ? (
                    <div className="flex justify-center py-6">
                      <span className="loading loading-spinner loading-sm text-primary" />
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {nearbyServices.length === 0 && !showNsForm && (
                        <p className="text-[12px] text-base-content/30 text-center py-4">No nearby services added yet</p>
                      )}

                      {nearbyServices.map(svc => (
                        <div key={svc.id} className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-base-200/30 border border-black/[0.03]">
                          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/[0.06] text-primary shrink-0">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                            </svg>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-bold uppercase tracking-wider text-primary/60">{SERVICE_TYPE_LABELS[svc.type] || svc.type}</span>
                              {svc.distance && <span className="text-[10px] text-base-content/30">{svc.distance}</span>}
                            </div>
                            <p className="text-[13px] font-medium text-base-content truncate">{svc.name}</p>
                            {svc.phone && <p className="text-[11px] text-base-content/40">{svc.phone}</p>}
                          </div>
                          <div className="flex gap-1 shrink-0">
                            <button
                              type="button"
                              className="w-7 h-7 rounded-lg flex items-center justify-center text-base-content/30 hover:bg-primary/5 hover:text-primary transition-all"
                              onClick={() => handleNsEdit(svc)}
                              title="Edit"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" />
                              </svg>
                            </button>
                            <button
                              type="button"
                              className="w-7 h-7 rounded-lg flex items-center justify-center text-base-content/30 hover:bg-red-50 hover:text-red-500 transition-all"
                              onClick={() => handleNsDelete(svc.id)}
                              title="Delete"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      ))}

                      {/* Add/Edit form */}
                      {showNsForm && (
                        <div className="rounded-xl border border-primary/20 bg-primary/[0.02] p-4 space-y-3">
                          <p className="text-[12px] font-semibold text-primary">
                            {editingNsId ? 'Edit Service' : 'Add New Service'}
                          </p>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[10px] font-semibold text-base-content/40 uppercase tracking-wider mb-1">Type *</label>
                              <select
                                className="w-full rounded-lg border border-black/[0.08] bg-white px-3 py-2 text-[12px] focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer"
                                value={nsForm.type}
                                onChange={e => setNsForm({ ...nsForm, type: e.target.value })}
                              >
                                {SERVICE_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                              </select>
                            </div>
                            <div>
                              <label className="block text-[10px] font-semibold text-base-content/40 uppercase tracking-wider mb-1">Name *</label>
                              <input
                                type="text"
                                className="w-full rounded-lg border border-black/[0.08] bg-white px-3 py-2 text-[12px] focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                                value={nsForm.name}
                                onChange={e => setNsForm({ ...nsForm, name: e.target.value })}
                                placeholder="Service name"
                              />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[10px] font-semibold text-base-content/40 uppercase tracking-wider mb-1">Phone</label>
                              <input
                                type="text"
                                className="w-full rounded-lg border border-black/[0.08] bg-white px-3 py-2 text-[12px] focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                                value={nsForm.phone}
                                onChange={e => setNsForm({ ...nsForm, phone: e.target.value })}
                                placeholder="+94 91 2234567"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-semibold text-base-content/40 uppercase tracking-wider mb-1">Distance</label>
                              <input
                                type="text"
                                className="w-full rounded-lg border border-black/[0.08] bg-white px-3 py-2 text-[12px] focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                                value={nsForm.distance}
                                onChange={e => setNsForm({ ...nsForm, distance: e.target.value })}
                                placeholder="0.5 km"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-base-content/40 uppercase tracking-wider mb-1">Address</label>
                            <input
                              type="text"
                              className="w-full rounded-lg border border-black/[0.08] bg-white px-3 py-2 text-[12px] focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                              value={nsForm.address}
                              onChange={e => setNsForm({ ...nsForm, address: e.target.value })}
                              placeholder="Full address"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[10px] font-semibold text-base-content/40 uppercase tracking-wider mb-1">Latitude</label>
                              <input
                                type="number"
                                step="any"
                                className="w-full rounded-lg border border-black/[0.08] bg-white px-3 py-2 text-[12px] focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                                value={nsForm.lat}
                                onChange={e => setNsForm({ ...nsForm, lat: e.target.value })}
                                placeholder="6.0535"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-semibold text-base-content/40 uppercase tracking-wider mb-1">Longitude</label>
                              <input
                                type="number"
                                step="any"
                                className="w-full rounded-lg border border-black/[0.08] bg-white px-3 py-2 text-[12px] focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                                value={nsForm.lng}
                                onChange={e => setNsForm({ ...nsForm, lng: e.target.value })}
                                placeholder="80.2210"
                              />
                            </div>
                          </div>
                          <div className="flex justify-end gap-2 pt-1">
                            <button
                              type="button"
                              className="px-3 py-1.5 rounded-lg text-[11px] font-medium text-base-content/40 hover:bg-base-200/50 transition-all"
                              onClick={resetNsForm}
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              className="inline-flex items-center gap-1 px-4 py-1.5 rounded-lg bg-primary text-white text-[11px] font-semibold hover:bg-primary/90 transition-all disabled:opacity-50"
                              onClick={handleNsSave}
                              disabled={nsSaving || !nsForm.name.trim()}
                            >
                              {nsSaving && <span className="loading loading-spinner loading-xs" />}
                              {editingNsId ? 'Update' : 'Add'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 flex items-center justify-end gap-3 px-6 py-4 border-t border-black/[0.04] bg-[#fafbfc] rounded-b-2xl">
              <button
                className="px-5 py-2.5 rounded-xl text-[13px] font-medium text-base-content/50 hover:bg-base-200/50 transition-all"
                onClick={() => setShowModal(false)}
                disabled={saving}
              >
                Cancel
              </button>
              <button
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-white text-[13px] font-semibold shadow-sm hover:bg-primary/90 hover:shadow-md transition-all disabled:opacity-50"
                onClick={handleSave}
                disabled={saving || !form.title}
              >
                {saving ? (
                  <span className="loading loading-spinner loading-xs" />
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                )}
                {editingPoi ? 'Update Place' : 'Create Place'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
