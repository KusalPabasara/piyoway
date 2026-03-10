'use client';

import { useState, useEffect } from 'react';
import {
  getAdminPoi,
  updateAdminPoi,
  getAdminCategories,
  getAdminTags,
  uploadImage,
} from '../../services/admin.service';

interface AdminPoiEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  poiId: string;
  onSaveSuccess: () => void;
}

const PRICE_LEVELS = ['FREE', 'LOW', 'MEDIUM', 'HIGH'];

export function AdminPoiEditModal({ isOpen, onClose, poiId, onSaveSuccess }: AdminPoiEditModalProps) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [tags, setTags] = useState<{ id: string; name: string }[]>([]);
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

  useEffect(() => {
    if (!isOpen || !poiId) return;

    setLoading(true);
    Promise.all([
      getAdminPoi(poiId),
      getAdminCategories(),
      getAdminTags(),
    ]).then(([poi, cats, tgs]) => {
      setCategories(cats);
      setTags(tgs);
      setForm({
        title: poi.title, description: poi.description || '',
        latitude: poi.lat?.toString() || '', longitude: poi.lng?.toString() || '',
        imageUrl: poi.images?.[0] || '', priceLevel: poi.priceLevel || 'FREE',
        estimatedDuration: poi.durationMin?.toString() || '60',
        categoryId: poi.category?.id || '',
        tagNames: poi.tags?.map((pt: any) => pt.tag.name).join(', ') || '',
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
      setFormHotels((poi.hotels as any[])?.map((h: any) => ({
        name: h.name || '', price: h.price || '', rating: h.rating?.toString() || '', image: h.image || '',
      })) || []);
      setFormRestaurants((poi.restaurants as any[])?.map((r: any) => ({
        name: r.name || '', cuisine: r.cuisine || '', rating: r.rating?.toString() || '',
      })) || []);
    }).catch(() => {
      alert('Failed to load POI data');
      onClose();
    }).finally(() => setLoading(false));
  }, [isOpen, poiId]);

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
      await updateAdminPoi(poiId, payload);
      onSaveSuccess();
      onClose();
    } catch (e: any) {
      alert(`Failed to save: ${e.message}`);
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4" onClick={onClose}>
      <div
        className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl bg-white shadow-float"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 flex items-center justify-between px-6 py-4 border-b border-black/[0.04] bg-white rounded-t-2xl z-10">
          <div>
            <h3 className="text-[16px] font-display font-bold text-base-content">Edit Place</h3>
            <p className="text-[11px] text-base-content/40 mt-0.5">{form.title || 'Loading...'}</p>
          </div>
          <button
            onClick={onClose}
            className="flex items-center justify-center w-8 h-8 rounded-lg text-base-content/30 hover:bg-base-200/50 hover:text-base-content/60 transition-all"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <span className="loading loading-spinner loading-lg text-primary" />
            <p className="text-sm text-base-content/40">Loading place data...</p>
          </div>
        ) : (
          <>
            {/* Body */}
            <div className="p-6 space-y-5">
              {/* Title */}
              <div>
                <label className="block text-[12px] font-semibold text-base-content/60 uppercase tracking-wider mb-1.5">Title *</label>
                <input type="text" className="w-full rounded-xl border border-black/[0.08] bg-white px-4 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Enter place name" />
              </div>

              {/* Description */}
              <div>
                <label className="block text-[12px] font-semibold text-base-content/60 uppercase tracking-wider mb-1.5">Description</label>
                <textarea className="w-full rounded-xl border border-black/[0.08] bg-white px-4 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all resize-none" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe this place..." />
              </div>

              {/* Category + Price */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold text-base-content/60 uppercase tracking-wider mb-1.5">Category</label>
                  <select className="w-full rounded-xl border border-black/[0.08] bg-white px-4 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
                    <option value="">Select...</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-base-content/60 uppercase tracking-wider mb-1.5">Price Level</label>
                  <select className="w-full rounded-xl border border-black/[0.08] bg-white px-4 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer" value={form.priceLevel} onChange={(e) => setForm({ ...form, priceLevel: e.target.value })}>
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
                      <button type="button" className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/50 text-white flex items-center justify-center text-xs hover:bg-black/70 transition-colors" onClick={() => setForm({ ...form, imageUrl: '' })}>x</button>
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
                      } catch {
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
                <input type="text" className="w-full rounded-xl border border-black/[0.08] bg-white px-4 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" placeholder="beach, nature, historic" value={form.tagNames} onChange={(e) => setForm({ ...form, tagNames: e.target.value })} />
                {tags.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {tags.map((t) => (
                      <button key={t.id} type="button" className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary/[0.04] text-primary/70 text-[11px] font-medium hover:bg-primary/[0.08] hover:text-primary transition-all" onClick={() => {
                        const current = form.tagNames.split(',').map((s) => s.trim()).filter(Boolean);
                        if (!current.includes(t.name)) {
                          setForm({ ...form, tagNames: [...current, t.name].join(', ') });
                        }
                      }}>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
                        {t.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Short Description */}
              <div>
                <label className="block text-[12px] font-semibold text-base-content/60 uppercase tracking-wider mb-1.5">Short Description</label>
                <textarea className="w-full rounded-xl border border-black/[0.08] bg-white px-4 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all resize-none" rows={2} value={form.shortDesc} onChange={(e) => setForm({ ...form, shortDesc: e.target.value })} placeholder="Brief summary for cards..." />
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

              {/* Scams */}
              <div>
                <label className="block text-[12px] font-semibold text-base-content/60 uppercase tracking-wider mb-1.5">Scams / Watch Out</label>
                <textarea className="w-full rounded-xl border border-black/[0.08] bg-white px-4 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all resize-none" rows={2} value={form.scams} onChange={(e) => setForm({ ...form, scams: e.target.value })} placeholder="Warning about common scams..." />
              </div>

              {/* Hotels Editor */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-[12px] font-semibold text-base-content/60 uppercase tracking-wider">Hotels / Where to Stay</label>
                  <button type="button" className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary/[0.06] text-primary text-[11px] font-semibold hover:bg-primary/[0.12] transition-all" onClick={() => setFormHotels([...formHotels, { name: '', price: '', rating: '', image: '' }])}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
                    Add Hotel
                  </button>
                </div>
                {formHotels.length === 0 && <p className="text-[12px] text-base-content/30 text-center py-3">No hotels added</p>}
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
                  <button type="button" className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary/[0.06] text-primary text-[11px] font-semibold hover:bg-primary/[0.12] transition-all" onClick={() => setFormRestaurants([...formRestaurants, { name: '', cuisine: '', rating: '' }])}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
                    Add Restaurant
                  </button>
                </div>
                {formRestaurants.length === 0 && <p className="text-[12px] text-base-content/30 text-center py-3">No restaurants added</p>}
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
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 flex items-center justify-end gap-3 px-6 py-4 border-t border-black/[0.04] bg-[#fafbfc] rounded-b-2xl">
              <button className="px-5 py-2.5 rounded-xl text-[13px] font-medium text-base-content/50 hover:bg-base-200/50 transition-all" onClick={onClose} disabled={saving}>Cancel</button>
              <button className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-white text-[13px] font-semibold shadow-sm hover:bg-primary/90 hover:shadow-md transition-all disabled:opacity-50" onClick={handleSave} disabled={saving || !form.title}>
                {saving ? (
                  <span className="loading loading-spinner loading-xs" />
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>
                )}
                Update Place
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
