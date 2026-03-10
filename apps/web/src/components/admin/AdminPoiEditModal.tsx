'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import dynamic from 'next/dynamic';
import {
  X, ChevronDown, ChevronRight, ImageIcon, MapPin, Star,
  Clock, Tag, Hotel, UtensilsCrossed, Sparkles, Info, Shield, Plus,
  Landmark, Phone, Navigation, Trash2, Loader2, Zap,
} from 'lucide-react';
import {
  getAdminPoi,
  updateAdminPoi,
  createAdminPoi,
  getAdminCategories,
  getAdminTags,
  uploadImage,
  getPoiNearbyServices,
  createPoiNearbyService,
  updateNearbyService,
  deleteNearbyService,
} from '../../services/admin.service';
import {
  fetchNearbyServices,
  fetchNearbyHotels,
  fetchNearbyRestaurants,
} from '../../services/overpass.service';

const LocationPicker = dynamic(() => import('./LocationPicker'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-[220px] rounded-xl bg-base-100 border border-black/[0.06]">
      <span className="loading loading-spinner loading-sm text-primary" />
    </div>
  ),
});

interface AdminPoiEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  poiId?: string | null;
  onSaveSuccess: () => void;
}

const PRICE_LEVELS = ['FREE', 'LOW', 'MEDIUM', 'HIGH'];
const SERVICE_TYPES = [
  { value: 'police', label: 'Police' },
  { value: 'tourist_police', label: 'Tourist Police' },
  { value: 'hospital', label: 'Hospital' },
  { value: 'pharmacy', label: 'Pharmacy' },
  { value: 'atm', label: 'ATM' },
  { value: 'fire_station', label: 'Fire Station' },
];

const inputClass = "w-full rounded-xl border border-black/[0.08] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all";
const labelClass = "block text-[11px] font-semibold text-base-content/50 uppercase tracking-wider mb-1.5";

function Section({ title, icon: Icon, children, defaultOpen = false }: {
  title: string;
  icon: React.ElementType;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-black/[0.04] last:border-0">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 px-5 py-3.5 hover:bg-base-100/80 transition-colors"
      >
        <div className="w-7 h-7 rounded-lg bg-primary/[0.06] flex items-center justify-center shrink-0">
          <Icon className="w-3.5 h-3.5 text-primary" />
        </div>
        <span className="text-[13px] font-semibold text-base-content flex-1 text-left">{title}</span>
        {open ? <ChevronDown className="w-4 h-4 text-base-content/30" /> : <ChevronRight className="w-4 h-4 text-base-content/30" />}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-4 space-y-3.5">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const EMPTY_FORM = {
  title: '', description: '', latitude: '', longitude: '',
  imageUrl: '', priceLevel: 'FREE', estimatedDuration: '60',
  categoryId: '', tagNames: '',
  subtitle: '', shortDesc: '', bestTime: '', rating: '',
  district: '', scams: '', duration: '', price: '', location: '',
  highlighted: false as boolean,
  highlights: '', tips: '', equipment: '', warnings: '',
};

export function AdminPoiEditModal({ isOpen, onClose, poiId, onSaveSuccess }: AdminPoiEditModalProps) {
  const isCreateMode = !poiId;
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [tags, setTags] = useState<{ id: string; name: string }[]>([]);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [formHotels, setFormHotels] = useState<{ name: string; price: string; rating: string; image: string }[]>([]);
  const [formRestaurants, setFormRestaurants] = useState<{ name: string; cuisine: string; rating: string }[]>([]);
  const [nearbyServices, setNearbyServices] = useState<{ id?: string; type: string; name: string; phone: string; distance: string; address: string; lat: string; lng: string; _deleted?: boolean; _new?: boolean }[]>([]);
  const [savingServices, setSavingServices] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [autoFilling, setAutoFilling] = useState<'services' | 'hotels' | 'restaurants' | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    setLoading(true);
    setErrorMsg(null);

    const loadData = async () => {
      try {
        const [cats, tgs] = await Promise.all([
          getAdminCategories(),
          getAdminTags(),
        ]);
        setCategories(cats);
        setTags(tgs);

        if (poiId) {
          const [poi, services] = await Promise.all([
            getAdminPoi(poiId),
            getPoiNearbyServices(poiId),
          ]);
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
          setNearbyServices((services || []).map((s: any) => ({
            id: s.id, type: s.type || '', name: s.name || '',
            phone: s.phone || '', distance: s.distance || '',
            address: s.address || '', lat: s.lat?.toString() || '', lng: s.lng?.toString() || '',
          })));
        } else {
          setForm({ ...EMPTY_FORM });
          setFormHotels([]);
          setFormRestaurants([]);
          setNearbyServices([]);
        }
      } catch (err: any) {
        setErrorMsg(err.message || 'Failed to load data');
        onClose();
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [isOpen, poiId]);

  const handleSave = async () => {
    if (!form.title.trim()) {
      setErrorMsg('Title is required');
      return;
    }

    setSaving(true);
    setErrorMsg(null);
    try {
      const tagList = form.tagNames ? form.tagNames.split(',').map((t) => t.trim()).filter(Boolean) : [];
      const splitList = (s: string) => s ? s.split(',').map(v => v.trim()).filter(Boolean) : [];
      const payload: any = {
        title: form.title.trim(),
        description: form.description || form.shortDesc || form.title,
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

      let savedPoiId = poiId;
      if (isCreateMode) {
        const created = await createAdminPoi(payload);
        savedPoiId = created.id;
      } else {
        await updateAdminPoi(poiId, payload);
      }

      // Save nearby services (only if we have a POI ID)
      if (savedPoiId) {
        // Delete removed services
        const toDelete = nearbyServices.filter(s => s._deleted && s.id);
        for (const s of toDelete) {
          await deleteNearbyService(s.id!);
        }
        // Create new services
        const toCreate = nearbyServices.filter(s => s._new && !s._deleted && s.name);
        for (const s of toCreate) {
          await createPoiNearbyService(savedPoiId, {
            type: s.type, name: s.name,
            phone: s.phone || undefined, distance: s.distance || undefined,
            address: s.address || undefined,
            lat: s.lat ? parseFloat(s.lat) : undefined,
            lng: s.lng ? parseFloat(s.lng) : undefined,
          });
        }
        // Update existing services (not new, not deleted, has id)
        const toUpdate = nearbyServices.filter(s => !s._new && !s._deleted && s.id);
        for (const s of toUpdate) {
          await updateNearbyService(s.id!, {
            type: s.type, name: s.name,
            phone: s.phone || undefined, distance: s.distance || undefined,
            address: s.address || undefined,
            lat: s.lat ? parseFloat(s.lat) : undefined,
            lng: s.lng ? parseFloat(s.lng) : undefined,
          });
        }
      }

      onSaveSuccess();
      onClose();
    } catch (e: any) {
      setErrorMsg(e.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const updateField = (field: string, value: any) => setForm(prev => ({ ...prev, [field]: value }));

  const hasCoords = !!(parseFloat(form.latitude) && parseFloat(form.longitude));

  const handleAutoFillServices = async () => {
    if (!hasCoords) { setErrorMsg('Set location coordinates first'); return; }
    setAutoFilling('services');
    setErrorMsg(null);
    try {
      const results = await fetchNearbyServices(parseFloat(form.latitude), parseFloat(form.longitude));
      if (results.length === 0) { setErrorMsg('No nearby services found in this area'); return; }
      const newServices = results.map(r => ({
        type: r.type, name: r.name, phone: r.phone, distance: r.distance,
        address: r.address, lat: r.lat, lng: r.lng, _new: true as const,
      }));
      setNearbyServices(prev => [...prev.filter(s => !s._new), ...newServices]);
    } catch { setErrorMsg('Failed to fetch nearby services. Try again.'); }
    finally { setAutoFilling(null); }
  };

  const handleAutoFillHotels = async () => {
    if (!hasCoords) { setErrorMsg('Set location coordinates first'); return; }
    setAutoFilling('hotels');
    setErrorMsg(null);
    try {
      const results = await fetchNearbyHotels(parseFloat(form.latitude), parseFloat(form.longitude));
      if (results.length === 0) { setErrorMsg('No nearby hotels found in this area'); return; }
      setFormHotels(prev => [...prev, ...results]);
    } catch { setErrorMsg('Failed to fetch nearby hotels. Try again.'); }
    finally { setAutoFilling(null); }
  };

  const handleAutoFillRestaurants = async () => {
    if (!hasCoords) { setErrorMsg('Set location coordinates first'); return; }
    setAutoFilling('restaurants');
    setErrorMsg(null);
    try {
      const results = await fetchNearbyRestaurants(parseFloat(form.latitude), parseFloat(form.longitude));
      if (results.length === 0) { setErrorMsg('No nearby restaurants found in this area'); return; }
      setFormRestaurants(prev => [...prev, ...results]);
    } catch { setErrorMsg('Failed to fetch nearby restaurants. Try again.'); }
    finally { setAutoFilling(null); }
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[200] bg-black/40 backdrop-blur-[2px]"
            onClick={onClose}
          />

          {/* Centered Popup Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed inset-0 z-[201] flex items-center justify-center p-4 pointer-events-none"
          >
            <div
              className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col pointer-events-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center gap-3 px-6 py-4 border-b border-black/[0.06] shrink-0">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isCreateMode ? 'bg-green-500/[0.08]' : 'bg-primary/[0.08]'}`}>
                  {isCreateMode ? (
                    <Plus className="w-5 h-5 text-green-600" />
                  ) : (
                    <Sparkles className="w-5 h-5 text-primary" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-[15px] font-bold text-base-content truncate">
                    {loading ? 'Loading...' : isCreateMode ? 'Add New Place' : (form.title || 'Edit Place')}
                  </h3>
                  <p className="text-[11px] text-base-content/40">
                    {isCreateMode ? 'Create a new destination' : 'Edit place details'}
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-base-content/30 hover:bg-base-200/60 hover:text-base-content/60 transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {loading ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-3 py-20">
                  <span className="loading loading-spinner loading-lg text-primary" />
                  <p className="text-sm text-base-content/40">Loading...</p>
                </div>
              ) : (
                <>
                  {/* Scrollable Content */}
                  <div className="flex-1 overflow-y-auto">

                    {/* Image Preview */}
                    <div className="px-6 pt-4 pb-2">
                      {form.imageUrl ? (
                        <div className="relative rounded-xl overflow-hidden border border-black/[0.06]">
                          <img src={form.imageUrl} alt="Preview" className="w-full h-44 object-cover" />
                          <button
                            type="button"
                            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/50 text-white flex items-center justify-center text-xs hover:bg-black/70 transition-colors"
                            onClick={() => updateField('imageUrl', '')}
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                          <label className={`absolute bottom-2 right-2 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-sm text-xs font-semibold cursor-pointer hover:bg-white transition-all ${imageUploading ? 'opacity-50 pointer-events-none' : ''}`}>
                            {imageUploading ? <span className="loading loading-spinner loading-xs" /> : <ImageIcon className="w-3.5 h-3.5" />}
                            {imageUploading ? 'Uploading...' : 'Change'}
                            <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              setImageUploading(true);
                              setErrorMsg(null);
                              try {
                                const result = await uploadImage(file);
                                updateField('imageUrl', result.url);
                              } catch (err: any) { setErrorMsg(err.message || 'Image upload failed'); }
                              finally { setImageUploading(false); e.target.value = ''; }
                            }} />
                          </label>
                        </div>
                      ) : (
                        <label className={`flex flex-col items-center justify-center gap-2 w-full h-32 rounded-xl border-2 border-dashed border-black/[0.1] bg-base-100/50 cursor-pointer hover:border-primary/40 hover:bg-primary/5 transition-all ${imageUploading ? 'opacity-50 pointer-events-none' : ''}`}>
                          {imageUploading ? (
                            <><span className="loading loading-spinner loading-sm" /><span className="text-xs text-base-content/40">Uploading...</span></>
                          ) : (
                            <><ImageIcon className="w-6 h-6 text-base-content/20" /><span className="text-xs text-base-content/40 font-medium">Click to upload image</span></>
                          )}
                          <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            setImageUploading(true);
                            try {
                              const result = await uploadImage(file);
                              updateField('imageUrl', result.url);
                            } catch { alert('Upload failed'); }
                            finally { setImageUploading(false); e.target.value = ''; }
                          }} />
                        </label>
                      )}
                    </div>

                    {/* Basic Info (always open) */}
                    <Section title="Basic Information" icon={Info} defaultOpen>
                      <div>
                        <label className={labelClass}>Title *</label>
                        <input type="text" className={inputClass} value={form.title} onChange={(e) => updateField('title', e.target.value)} placeholder="Enter place name" />
                      </div>
                      <div>
                        <label className={labelClass}>Short Description</label>
                        <textarea className={`${inputClass} resize-none`} rows={2} value={form.shortDesc} onChange={(e) => updateField('shortDesc', e.target.value)} placeholder="Brief summary shown on cards..." />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className={labelClass}>Category</label>
                          <select className={`${inputClass} cursor-pointer`} value={form.categoryId} onChange={(e) => updateField('categoryId', e.target.value)}>
                            <option value="">Select...</option>
                            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className={labelClass}>Rating</label>
                          <div className="relative">
                            <Star className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-orange-400" />
                            <input type="number" step="0.1" min="0" max="5" className={`${inputClass} pl-8`} value={form.rating} onChange={(e) => updateField('rating', e.target.value)} placeholder="4.8" />
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className={labelClass}>Price (Display)</label>
                          <input type="text" className={inputClass} value={form.price} onChange={(e) => updateField('price', e.target.value)} placeholder="Free / $10 / $$" />
                        </div>
                        <div>
                          <label className={labelClass}>Price Level</label>
                          <select className={`${inputClass} cursor-pointer`} value={form.priceLevel} onChange={(e) => updateField('priceLevel', e.target.value)}>
                            {PRICE_LEVELS.map((p) => <option key={p} value={p}>{p}</option>)}
                          </select>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className={labelClass}>Duration (Display)</label>
                          <input type="text" className={inputClass} value={form.duration} onChange={(e) => updateField('duration', e.target.value)} placeholder="2-3 Hours" />
                        </div>
                        <div>
                          <label className={labelClass}>Duration (Minutes)</label>
                          <input type="number" className={inputClass} value={form.estimatedDuration} onChange={(e) => updateField('estimatedDuration', e.target.value)} />
                        </div>
                      </div>
                      <div className="flex items-center gap-3 py-1">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" className="checkbox checkbox-primary checkbox-sm" checked={form.highlighted} onChange={(e) => updateField('highlighted', e.target.checked)} />
                          <span className="text-sm font-medium text-base-content/70">Featured Destination</span>
                        </label>
                      </div>
                    </Section>

                    {/* Description */}
                    <Section title="Full Description" icon={Sparkles}>
                      <div>
                        <label className={labelClass}>Subtitle</label>
                        <input type="text" className={inputClass} value={form.subtitle} onChange={(e) => updateField('subtitle', e.target.value)} placeholder="e.g. Ancient Wonder" />
                      </div>
                      <div>
                        <label className={labelClass}>Description</label>
                        <textarea className={`${inputClass} resize-none`} rows={4} value={form.description} onChange={(e) => updateField('description', e.target.value)} placeholder="Detailed description of this place..." />
                      </div>
                      <div>
                        <label className={labelClass}>Best Time to Visit</label>
                        <input type="text" className={inputClass} value={form.bestTime} onChange={(e) => updateField('bestTime', e.target.value)} placeholder="e.g. Morning, Dec - Apr" />
                      </div>
                    </Section>

                    {/* Location */}
                    <Section title="Location" icon={MapPin} defaultOpen>
                      <LocationPicker
                        lat={form.latitude}
                        lng={form.longitude}
                        onLocationChange={(lat, lng, locationName, district) => {
                          setForm(prev => ({
                            ...prev,
                            latitude: lat,
                            longitude: lng,
                            ...(locationName ? { location: locationName } : {}),
                            ...(district ? { district } : {}),
                          }));
                        }}
                      />
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className={labelClass}>Location Name</label>
                          <input type="text" className={inputClass} value={form.location} onChange={(e) => updateField('location', e.target.value)} placeholder="Southern Coast" />
                        </div>
                        <div>
                          <label className={labelClass}>District</label>
                          <input type="text" className={inputClass} value={form.district} onChange={(e) => updateField('district', e.target.value)} placeholder="Galle District" />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className={labelClass}>Latitude</label>
                          <input type="number" step="any" className={inputClass} value={form.latitude} onChange={(e) => updateField('latitude', e.target.value)} placeholder="6.0535" />
                        </div>
                        <div>
                          <label className={labelClass}>Longitude</label>
                          <input type="number" step="any" className={inputClass} value={form.longitude} onChange={(e) => updateField('longitude', e.target.value)} placeholder="80.2210" />
                        </div>
                      </div>
                    </Section>

                    {/* Tags */}
                    <Section title="Tags" icon={Tag}>
                      <div>
                        <label className={labelClass}>Tags (comma-separated)</label>
                        <input type="text" className={inputClass} placeholder="beach, nature, historic" value={form.tagNames} onChange={(e) => updateField('tagNames', e.target.value)} />
                      </div>
                      {tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {tags.map((t) => (
                            <button key={t.id} type="button" className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary/[0.05] text-primary/70 text-[11px] font-medium hover:bg-primary/[0.12] hover:text-primary transition-all" onClick={() => {
                              const current = form.tagNames.split(',').map((s) => s.trim()).filter(Boolean);
                              if (!current.includes(t.name)) {
                                updateField('tagNames', [...current, t.name].join(', '));
                              }
                            }}>
                              + {t.name}
                            </button>
                          ))}
                        </div>
                      )}
                    </Section>

                    {/* Visitor Info */}
                    <Section title="Visitor Information" icon={Shield}>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className={labelClass}>Highlights</label>
                          <input type="text" className={inputClass} value={form.highlights} onChange={(e) => updateField('highlights', e.target.value)} placeholder="item1, item2" />
                        </div>
                        <div>
                          <label className={labelClass}>Tips</label>
                          <input type="text" className={inputClass} value={form.tips} onChange={(e) => updateField('tips', e.target.value)} placeholder="tip1, tip2" />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className={labelClass}>What to Carry</label>
                          <input type="text" className={inputClass} value={form.equipment} onChange={(e) => updateField('equipment', e.target.value)} placeholder="sunscreen, water" />
                        </div>
                        <div>
                          <label className={labelClass}>Warnings</label>
                          <input type="text" className={inputClass} value={form.warnings} onChange={(e) => updateField('warnings', e.target.value)} placeholder="warning1, warning2" />
                        </div>
                      </div>
                      <div>
                        <label className={labelClass}>Scams / Watch Out</label>
                        <textarea className={`${inputClass} resize-none`} rows={2} value={form.scams} onChange={(e) => updateField('scams', e.target.value)} placeholder="Common scams to watch for..." />
                      </div>
                    </Section>

                    {/* Hotels */}
                    <Section title={`Hotels (${formHotels.length})`} icon={Hotel}>
                      <button
                        type="button"
                        className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 text-xs font-semibold hover:bg-amber-100 transition-all disabled:opacity-50"
                        onClick={handleAutoFillHotels}
                        disabled={autoFilling !== null || !hasCoords}
                      >
                        {autoFilling === 'hotels' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5" />}
                        {autoFilling === 'hotels' ? 'Fetching nearby hotels...' : 'Auto-fill from OpenStreetMap'}
                      </button>
                      {formHotels.map((hotel, idx) => (
                        <div key={idx} className="p-3 rounded-xl bg-base-100 border border-black/[0.04] space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-semibold text-base-content/40">Hotel {idx + 1}</span>
                            <button type="button" className="text-[11px] text-red-400 hover:text-red-600 font-medium transition-colors" onClick={() => setFormHotels(formHotels.filter((_, i) => i !== idx))}>Remove</button>
                          </div>
                          <input type="text" className={inputClass} value={hotel.name} onChange={e => { const h = [...formHotels]; h[idx] = { ...h[idx], name: e.target.value }; setFormHotels(h); }} placeholder="Hotel name" />
                          <div className="grid grid-cols-3 gap-2">
                            <input type="text" className={inputClass} value={hotel.price} onChange={e => { const h = [...formHotels]; h[idx] = { ...h[idx], price: e.target.value }; setFormHotels(h); }} placeholder="$$$$" />
                            <input type="number" step="0.1" min="0" max="5" className={inputClass} value={hotel.rating || ''} onChange={e => { const h = [...formHotels]; h[idx] = { ...h[idx], rating: e.target.value }; setFormHotels(h); }} placeholder="Rating" />
                            <input type="text" className={inputClass} value={hotel.image} onChange={e => { const h = [...formHotels]; h[idx] = { ...h[idx], image: e.target.value }; setFormHotels(h); }} placeholder="Image URL" />
                          </div>
                        </div>
                      ))}
                      <button type="button" className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 border-dashed border-black/[0.08] text-sm text-base-content/40 font-medium hover:border-primary/30 hover:text-primary/60 hover:bg-primary/[0.02] transition-all" onClick={() => setFormHotels([...formHotels, { name: '', price: '', rating: '', image: '' }])}>
                        + Add Hotel
                      </button>
                    </Section>

                    {/* Restaurants */}
                    <Section title={`Restaurants (${formRestaurants.length})`} icon={UtensilsCrossed}>
                      <button
                        type="button"
                        className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold hover:bg-emerald-100 transition-all disabled:opacity-50"
                        onClick={handleAutoFillRestaurants}
                        disabled={autoFilling !== null || !hasCoords}
                      >
                        {autoFilling === 'restaurants' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5" />}
                        {autoFilling === 'restaurants' ? 'Fetching nearby restaurants...' : 'Auto-fill from OpenStreetMap'}
                      </button>
                      {formRestaurants.map((rest, idx) => (
                        <div key={idx} className="p-3 rounded-xl bg-base-100 border border-black/[0.04] space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-semibold text-base-content/40">Restaurant {idx + 1}</span>
                            <button type="button" className="text-[11px] text-red-400 hover:text-red-600 font-medium transition-colors" onClick={() => setFormRestaurants(formRestaurants.filter((_, i) => i !== idx))}>Remove</button>
                          </div>
                          <input type="text" className={inputClass} value={rest.name} onChange={e => { const r = [...formRestaurants]; r[idx] = { ...r[idx], name: e.target.value }; setFormRestaurants(r); }} placeholder="Restaurant name" />
                          <div className="grid grid-cols-2 gap-2">
                            <input type="text" className={inputClass} value={rest.cuisine} onChange={e => { const r = [...formRestaurants]; r[idx] = { ...r[idx], cuisine: e.target.value }; setFormRestaurants(r); }} placeholder="Cuisine type" />
                            <input type="number" step="0.1" min="0" max="5" className={inputClass} value={rest.rating || ''} onChange={e => { const r = [...formRestaurants]; r[idx] = { ...r[idx], rating: e.target.value }; setFormRestaurants(r); }} placeholder="Rating" />
                          </div>
                        </div>
                      ))}
                      <button type="button" className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 border-dashed border-black/[0.08] text-sm text-base-content/40 font-medium hover:border-primary/30 hover:text-primary/60 hover:bg-primary/[0.02] transition-all" onClick={() => setFormRestaurants([...formRestaurants, { name: '', cuisine: '', rating: '' }])}>
                        + Add Restaurant
                      </button>
                    </Section>

                    {/* Nearby Essential Services */}
                    <Section title={`Nearby Services (${nearbyServices.filter(s => !s._deleted).length})`} icon={Landmark}>
                      {isCreateMode && nearbyServices.length === 0 ? (
                        <p className="text-xs text-base-content/40 italic">Save the place first, then add nearby services.</p>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold hover:bg-blue-100 transition-all disabled:opacity-50"
                            onClick={handleAutoFillServices}
                            disabled={autoFilling !== null || !hasCoords}
                          >
                            {autoFilling === 'services' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5" />}
                            {autoFilling === 'services' ? 'Fetching nearby services...' : 'Auto-fill from OpenStreetMap'}
                          </button>
                          {nearbyServices.filter(s => !s._deleted).map((svc, idx) => {
                            const realIdx = nearbyServices.indexOf(svc);
                            return (
                              <div key={svc.id || `new-${idx}`} className="p-3 rounded-xl bg-base-100 border border-black/[0.04] space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="text-[11px] font-semibold text-base-content/40">Service {idx + 1}</span>
                                  <button type="button" className="text-[11px] text-red-400 hover:text-red-600 font-medium transition-colors" onClick={() => {
                                    const updated = [...nearbyServices];
                                    if (svc.id) {
                                      updated[realIdx] = { ...updated[realIdx], _deleted: true };
                                    } else {
                                      updated.splice(realIdx, 1);
                                    }
                                    setNearbyServices(updated);
                                  }}>Remove</button>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                  <div>
                                    <label className={labelClass}>Type</label>
                                    <select className={`${inputClass} cursor-pointer`} value={svc.type} onChange={e => { const u = [...nearbyServices]; u[realIdx] = { ...u[realIdx], type: e.target.value }; setNearbyServices(u); }}>
                                      <option value="">Select type...</option>
                                      {SERVICE_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                                    </select>
                                  </div>
                                  <div>
                                    <label className={labelClass}>Name *</label>
                                    <input type="text" className={inputClass} value={svc.name} onChange={e => { const u = [...nearbyServices]; u[realIdx] = { ...u[realIdx], name: e.target.value }; setNearbyServices(u); }} placeholder="e.g. Galle Hospital" />
                                  </div>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                  <div>
                                    <label className={labelClass}>Phone</label>
                                    <div className="relative">
                                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-base-content/30" />
                                      <input type="text" className={`${inputClass} pl-8`} value={svc.phone} onChange={e => { const u = [...nearbyServices]; u[realIdx] = { ...u[realIdx], phone: e.target.value }; setNearbyServices(u); }} placeholder="+94 91 2234567" />
                                    </div>
                                  </div>
                                  <div>
                                    <label className={labelClass}>Distance</label>
                                    <div className="relative">
                                      <Navigation className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-base-content/30" />
                                      <input type="text" className={`${inputClass} pl-8`} value={svc.distance} onChange={e => { const u = [...nearbyServices]; u[realIdx] = { ...u[realIdx], distance: e.target.value }; setNearbyServices(u); }} placeholder="2.5 km" />
                                    </div>
                                  </div>
                                </div>
                                <div>
                                  <label className={labelClass}>Address</label>
                                  <input type="text" className={inputClass} value={svc.address} onChange={e => { const u = [...nearbyServices]; u[realIdx] = { ...u[realIdx], address: e.target.value }; setNearbyServices(u); }} placeholder="123 Main Street, Galle" />
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                  <div>
                                    <label className={labelClass}>Latitude</label>
                                    <input type="number" step="any" className={inputClass} value={svc.lat} onChange={e => { const u = [...nearbyServices]; u[realIdx] = { ...u[realIdx], lat: e.target.value }; setNearbyServices(u); }} placeholder="6.0535" />
                                  </div>
                                  <div>
                                    <label className={labelClass}>Longitude</label>
                                    <input type="number" step="any" className={inputClass} value={svc.lng} onChange={e => { const u = [...nearbyServices]; u[realIdx] = { ...u[realIdx], lng: e.target.value }; setNearbyServices(u); }} placeholder="80.2210" />
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                          <button type="button" className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 border-dashed border-black/[0.08] text-sm text-base-content/40 font-medium hover:border-primary/30 hover:text-primary/60 hover:bg-primary/[0.02] transition-all" onClick={() => setNearbyServices([...nearbyServices, { type: '', name: '', phone: '', distance: '', address: '', lat: '', lng: '', _new: true }])}>
                            + Add Service
                          </button>
                        </>
                      )}
                    </Section>
                  </div>

                  {/* Error message */}
                  {errorMsg && (
                    <div className="mx-6 mt-2 mb-0 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2">
                      <X className="w-4 h-4 mt-0.5 shrink-0 cursor-pointer hover:text-red-900" onClick={() => setErrorMsg(null)} />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  {/* Footer */}
                  <div className="shrink-0 flex items-center justify-between gap-3 px-6 py-4 border-t border-black/[0.06] bg-[#fafbfc] rounded-b-2xl">
                    <button className="px-4 py-2.5 rounded-xl text-sm font-medium text-base-content/50 hover:bg-base-200/50 transition-all" onClick={onClose} disabled={saving}>
                      Cancel
                    </button>
                    <button
                      className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-white text-sm font-semibold shadow-sm hover:shadow-md transition-all disabled:opacity-50 ${isCreateMode ? 'bg-green-600 hover:bg-green-700' : 'bg-primary hover:bg-primary/90'}`}
                      onClick={handleSave}
                      disabled={saving || !form.title}
                    >
                      {saving ? (
                        <span className="loading loading-spinner loading-xs" />
                      ) : isCreateMode ? (
                        <Plus className="w-4 h-4" />
                      ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>
                      )}
                      {isCreateMode ? 'Create Place' : 'Save Changes'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
}
