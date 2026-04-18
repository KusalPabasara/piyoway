'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import {
  X, ImageIcon, MapPin, Star, Hotel, UtensilsCrossed,
  Sparkles, Info, Shield, Plus, Landmark, Phone, Navigation,
  ChevronLeft, ChevronRight, Check, Car,
  ExternalLink, ChevronDown, Bus, Train, Plane, ShoppingBag,
} from 'lucide-react';
import {
  getAdminPoi, updateAdminPoi, createAdminPoi,
  getAdminCategories, getAdminTags, uploadImage,
  getPoiNearbyServices, createPoiNearbyService,
  updateNearbyService, deleteNearbyService,
} from '../../services/admin.service';
import {
  fetchNearbyServices, fetchNearbyStaysDining, fetchNearbyTransport, fetchNearbyShopping,
  type NearbyResult, type StayDiningResult,
} from '../../services/overpass.service';

const LocationPicker = dynamic(() => import('./LocationPicker'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-[220px] rounded-xl bg-base-100 border border-base-300/40">
      <span className="loading loading-spinner loading-sm text-primary" />
    </div>
  ),
});

const MiniLocationPicker = dynamic(() => import('./MiniLocationPicker'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-[120px] rounded-lg bg-base-100 border border-base-300/40">
      <span className="loading loading-spinner loading-xs text-primary" />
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

const SHOPPING_TYPES = [
  { value: 'shopping_mall', label: 'Shopping Mall' },
  { value: 'market', label: 'Market' },
  { value: 'souvenir', label: 'Souvenir Shop' },
  { value: 'handicraft', label: 'Handicraft Shop' },
  { value: 'tea_spice_shop', label: 'Tea & Spice Shop' },
];

const TRANSPORT_TYPES = [
  { value: 'bus_station', label: 'Bus Station' },
  { value: 'train_station', label: 'Train Station' },
  { value: 'taxi_stand', label: 'Taxi Stand' },
  { value: 'airport', label: 'Airport' },
];

const TRANSPORT_MODE_OPTIONS = [
  { key: 'PICKME', label: 'PickMe', icon: Car },
  { key: 'UBER', label: 'Uber', icon: Car },
  { key: 'LOCAL_BUS', label: 'Local Bus', icon: Bus },
  { key: 'TRAIN', label: 'Train', icon: Train },
] as const;

const STAY_DINING_TYPES = [
  { value: 'hotel', label: 'Hotel' },
  { value: 'guest_house', label: 'Guest House' },
  { value: 'hostel', label: 'Hostel' },
  { value: 'restaurant', label: 'Restaurant' },
  { value: 'cafe', label: 'Cafe' },
];

const STEPS = [
  { id: 'basics', label: 'Basics', icon: Info },
  { id: 'details', label: 'Details', icon: Sparkles },
  { id: 'location', label: 'Location', icon: MapPin },
  { id: 'nearby', label: 'Nearby', icon: Landmark },
] as const;

const inputClass = "w-full rounded-xl border border-base-300/60 bg-base-100 px-3.5 py-2.5 text-sm text-base-content focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all";
const labelClass = "block text-[11px] font-semibold text-base-content/50 uppercase tracking-wider mb-1.5";

const DISTRICT_OPTIONS = [
  'Ampara District',
  'Anuradhapura District',
  'Badulla District',
  'Batticaloa District',
  'Colombo District',
  'Galle District',
  'Gampaha District',
  'Hambantota District',
  'Jaffna District',
  'Kalutara District',
  'Kandy District',
  'Kegalle District',
  'Kilinochchi District',
  'Kurunegala District',
  'Mannar District',
  'Matale District',
  'Matara District',
  'Monaragala District',
  'Mullaitivu District',
  'Nuwara Eliya District',
  'Polonnaruwa District',
  'Puttalam District',
  'Ratnapura District',
  'Trincomalee District',
  'Vavuniya District',
];

const EMPTY_FORM = {
  title: '', description: '', latitude: '', longitude: '',
  imageUrl: '', priceLevel: 'FREE', estimatedDuration: '60',
  categoryId: '', tagNames: '',
  subtitle: '', shortDesc: '', bestTime: '', rating: '',
  district: '', scams: '', duration: '', price: '', location: '',
  highlighted: false as boolean,
  highlights: '', tips: '', equipment: '', warnings: '',
  transportModes: [] as string[], transportNotes: '', challenges: '',
};

function Section({
  title,
  defaultOpen = false,
  children,
  count,
  icon,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
  count?: number;
  icon?: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border border-base-300/40 rounded-xl overflow-hidden bg-base-100">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-base-200/30 transition-colors"
      >
        <span className="flex items-center gap-2 text-[11px] font-bold text-base-content/60 uppercase tracking-wider">
          {icon}
          {title}
          {count !== undefined && <span className="text-base-content/30 normal-case tracking-normal">({count})</span>}
        </span>
        <ChevronDown className={`w-4 h-4 text-base-content/30 transition-transform ${open ? 'rotate-180' : ''}`} />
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
            <div className="px-4 pb-4 pt-1 border-t border-base-300/30">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function parseTransportNotes(notes?: string | null) {
  if (!notes) {
    return { transportModes: [] as string[], transportNotes: '' };
  }

  const lines = notes.split('\n');
  const transportLineIndex = lines.findIndex((line) => line.toLowerCase().startsWith('available transport:'));
  const inlineText = transportLineIndex >= 0 ? lines[transportLineIndex].replace(/^available transport:\s*/i, '') : notes;
  const source = inlineText.toLowerCase();
  const transportModes = [
    source.includes('pickme') ? 'PICKME' : null,
    source.includes('uber') ? 'UBER' : null,
    source.includes('local bus') || /\bbus\b/.test(source) ? 'LOCAL_BUS' : null,
    source.includes('train') ? 'TRAIN' : null,
  ].filter((value): value is string => Boolean(value));

  const transportNotes = transportLineIndex >= 0
    ? lines.filter((_, index) => index !== transportLineIndex).join('\n').trim()
    : notes;

  return { transportModes, transportNotes };
}

function buildTransportNotes(transportModes: string[], transportNotes: string) {
  const labels = TRANSPORT_MODE_OPTIONS
    .filter((option) => transportModes.includes(option.key))
    .map((option) => option.label);
  const parts = [
    labels.length > 0 ? `Available transport: ${labels.join(', ')}` : '',
    transportNotes.trim(),
  ].filter(Boolean);

  return parts.length > 0 ? parts.join('\n') : undefined;
}

export function AdminPoiEditModal({ isOpen, onClose, poiId, onSaveSuccess }: AdminPoiEditModalProps) {
  const isCreateMode = !poiId;
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [tags, setTags] = useState<{ id: string; name: string }[]>([]);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [formStaysDining, setFormStaysDining] = useState<{ name: string; type: string; price: string; rating: string; image: string; cuisine: string; lat: string; lng: string }[]>([]);
  const [nearbyServices, setNearbyServices] = useState<{ id?: string; type: string; name: string; phone: string; distance: string; address: string; lat: string; lng: string; _deleted?: boolean; _new?: boolean }[]>([]);
  const [nearbyShopping, setNearbyShopping] = useState<{ id?: string; type: string; name: string; phone: string; distance: string; address: string; lat: string; lng: string; _deleted?: boolean; _new?: boolean }[]>([]);
  const [transportHubs, setTransportHubs] = useState<{ id?: string; type: string; name: string; phone: string; distance: string; address: string; lat: string; lng: string; _deleted?: boolean; _new?: boolean }[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [autoFilling, setAutoFilling] = useState<'services' | 'shopping' | 'staysdining' | 'transport' | null>(null);
  const [picker, setPicker] = useState<{
    type: 'services' | 'shopping' | 'staysdining' | 'transport';
    items: any[];
    selected: Set<number>;
  } | null>(null);
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());
  const [newHighlight, setNewHighlight] = useState('');
  const [newTip, setNewTip] = useState('');
  const [newEquipment, setNewEquipment] = useState('');
  const [newWarning, setNewWarning] = useState('');
  const [newChallenge, setNewChallenge] = useState('');

  const updateCommaList = (field: 'highlights' | 'tips' | 'equipment' | 'warnings' | 'challenges', nextItems: string[]) => {
    updateField(field, nextItems.join(', '));
  };

  const getCommaList = (field: 'highlights' | 'tips' | 'equipment' | 'warnings' | 'challenges') =>
    form[field].split(',').map((item) => item.trim()).filter(Boolean);

  const addCommaListItem = (
    field: 'highlights' | 'tips' | 'equipment' | 'warnings' | 'challenges',
    value: string,
    clear: (value: string) => void,
  ) => {
    if (!value.trim()) return;
    updateCommaList(field, [...getCommaList(field), value.trim()]);
    clear('');
  };

  const removeCommaListItem = (
    field: 'highlights' | 'tips' | 'equipment' | 'warnings' | 'challenges',
    index: number,
  ) => {
    updateCommaList(field, getCommaList(field).filter((_, itemIndex) => itemIndex !== index));
  };

  // Reset step when modal opens
  useEffect(() => {
    if (isOpen) setStep(0);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') return;

    const { body, documentElement } = document;
    const previousBodyOverflow = body.style.overflow;
    const previousBodyPaddingRight = body.style.paddingRight;
    const previousHtmlOverflow = documentElement.style.overflow;
    const scrollbarWidth = window.innerWidth - documentElement.clientWidth;

    body.style.overflow = 'hidden';
    documentElement.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      body.style.overflow = previousBodyOverflow;
      body.style.paddingRight = previousBodyPaddingRight;
      documentElement.style.overflow = previousHtmlOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    setLoading(true);
    setErrorMsg(null);
    const loadData = async () => {
      try {
        const [cats, tgs] = await Promise.all([getAdminCategories(), getAdminTags()]);
        setCategories(cats);
        setTags(tgs);
        if (poiId) {
          const [poi, services] = await Promise.all([getAdminPoi(poiId), getPoiNearbyServices(poiId)]);
          const parsedTransport = parseTransportNotes(poi.transportNotes);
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
            highlights: poi.highlights?.join(', ') || '', tips: poi.tips?.join(', ') || '',
            equipment: poi.equipment?.join(', ') || '', warnings: poi.warnings?.join(', ') || '',
            transportModes: parsedTransport.transportModes,
            transportNotes: parsedTransport.transportNotes,
            challenges: poi.challenges?.join(', ') || '',
          });
          setFormStaysDining([
            ...((poi.hotels as any[])?.map((h: any) => ({ name: h.name || '', type: 'hotel', price: h.price || '', rating: h.rating?.toString() || '', image: h.image || '', cuisine: '', lat: h.lat?.toString() || '', lng: h.lng?.toString() || '' })) || []),
            ...((poi.restaurants as any[])?.map((r: any) => ({ name: r.name || '', type: 'restaurant', price: '', rating: r.rating?.toString() || '', image: '', cuisine: r.cuisine || '', lat: r.lat?.toString() || '', lng: r.lng?.toString() || '' })) || []),
          ]);
          const allServices = (services || []).map((s: any) => ({ id: s.id, type: s.type || '', name: s.name || '', phone: s.phone || '', distance: s.distance || '', address: s.address || '', lat: s.lat?.toString() || '', lng: s.lng?.toString() || '' }));
          const transportTypes = ['bus_station', 'train_station', 'taxi_stand', 'airport'];
          const shoppingTypes = SHOPPING_TYPES.map((t) => t.value);
          setNearbyServices(allServices.filter((s: any) => !transportTypes.includes(s.type) && !shoppingTypes.includes(s.type)));
          setNearbyShopping(allServices.filter((s: any) => shoppingTypes.includes(s.type)));
          setTransportHubs(allServices.filter((s: any) => transportTypes.includes(s.type)));
        } else {
          setForm({ ...EMPTY_FORM });
          setFormStaysDining([]);
          setNearbyServices([]);
          setNearbyShopping([]);
          setTransportHubs([]);
        }
      } catch (err: any) {
        setErrorMsg(err.message || 'Failed to load data');
        onClose();
      } finally {
        setLoading(false);
      }
    };
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, poiId]);

  const handleSave = async () => {
    if (!form.title.trim()) { setErrorMsg('Title is required'); setStep(0); return; }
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
        subtitle: form.subtitle || undefined, shortDesc: form.shortDesc || undefined,
        bestTime: form.bestTime || undefined, rating: form.rating ? parseFloat(form.rating) : undefined,
        district: form.district || undefined, scams: form.scams || undefined,
        duration: form.duration || undefined, price: form.price || undefined,
        location: form.location || undefined, highlighted: form.highlighted,
        highlights: splitList(form.highlights), tips: splitList(form.tips),
        equipment: splitList(form.equipment), warnings: splitList(form.warnings),
        transportNotes: buildTransportNotes(form.transportModes, form.transportNotes),
        challenges: splitList(form.challenges),
        hotels: formStaysDining.filter(h => h.name && ['hotel', 'guest_house', 'hostel'].includes(h.type)).map(h => ({ name: h.name, price: h.price, rating: h.rating ? parseFloat(h.rating) : 0, image: h.image })),
        restaurants: formStaysDining.filter(r => r.name && ['restaurant', 'cafe'].includes(r.type)).map(r => ({ name: r.name, cuisine: r.cuisine, rating: r.rating ? parseFloat(r.rating) : 0 })),
      };
      let savedPoiId = poiId;
      if (isCreateMode) { const created = await createAdminPoi(payload); savedPoiId = created.id; }
      else { await updateAdminPoi(poiId, payload); }
      if (savedPoiId) {
        const allNearby = [...nearbyServices, ...nearbyShopping, ...transportHubs];
        for (const s of allNearby.filter(s => s._deleted && s.id)) await deleteNearbyService(s.id!);
        for (const s of allNearby.filter(s => s._new && !s._deleted && s.name)) {
          await createPoiNearbyService(savedPoiId, { type: s.type, name: s.name, phone: s.phone || undefined, distance: s.distance || undefined, address: s.address || undefined, lat: s.lat ? parseFloat(s.lat) : undefined, lng: s.lng ? parseFloat(s.lng) : undefined });
        }
        for (const s of allNearby.filter(s => !s._new && !s._deleted && s.id)) {
          await updateNearbyService(s.id!, { type: s.type, name: s.name, phone: s.phone || undefined, distance: s.distance || undefined, address: s.address || undefined, lat: s.lat ? parseFloat(s.lat) : undefined, lng: s.lng ? parseFloat(s.lng) : undefined });
        }
      }
      onSaveSuccess();
      onClose();
    } catch (e: any) { setErrorMsg(e.message || 'Failed to save'); }
    finally { setSaving(false); }
  };

  const updateField = (field: string, value: any) => setForm(prev => ({ ...prev, [field]: value }));
  const hasCoords = !!(parseFloat(form.latitude) && parseFloat(form.longitude));
  const toggleTransportMode = (mode: string) => {
    setForm(prev => ({
      ...prev,
      transportModes: prev.transportModes.includes(mode)
        ? prev.transportModes.filter((item) => item !== mode)
        : [...prev.transportModes, mode],
    }));
  };

  const toggleCard = (key: string) => {
    setExpandedCards(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  };

  const handleAutoFillServices = async () => {
    if (!hasCoords) { setErrorMsg('Set location coordinates first (go to Location step)'); return; }
    setAutoFilling('services');
    setErrorMsg(null);
    try {
      const results = await fetchNearbyServices(parseFloat(form.latitude), parseFloat(form.longitude));
      const serviceTypes = new Set(SERVICE_TYPES.map((t) => t.value));
      const filtered = results.filter((r) => serviceTypes.has(r.type));
      if (filtered.length === 0) { setErrorMsg('No nearby services found in this area'); return; }
      setPicker({ type: 'services', items: filtered, selected: new Set(filtered.map((_, i) => i)) });
    } catch { setErrorMsg('Failed to fetch nearby services. Try again.'); }
    finally { setAutoFilling(null); }
  };

  const handleAutoFillShopping = async () => {
    if (!hasCoords) { setErrorMsg('Set location coordinates first (go to Location step)'); return; }
    setAutoFilling('shopping');
    setErrorMsg(null);
    try {
      const results = await fetchNearbyShopping(parseFloat(form.latitude), parseFloat(form.longitude));
      if (results.length === 0) { setErrorMsg('No nearby shopping places found in this area'); return; }
      setPicker({ type: 'shopping', items: results, selected: new Set(results.map((_, i) => i)) });
    } catch { setErrorMsg('Failed to fetch nearby shopping places. Try again.'); }
    finally { setAutoFilling(null); }
  };

  const handleAutoFillStaysDining = async () => {
    if (!hasCoords) { setErrorMsg('Set location coordinates first (go to Location step)'); return; }
    setAutoFilling('staysdining');
    setErrorMsg(null);
    try {
      const results = await fetchNearbyStaysDining(parseFloat(form.latitude), parseFloat(form.longitude));
      if (results.length === 0) { setErrorMsg('No nearby hotels or restaurants found in this area'); return; }
      setPicker({ type: 'staysdining', items: results, selected: new Set(results.map((_, i) => i)) });
    } catch { setErrorMsg('Failed to fetch nearby hotels & restaurants. Try again.'); }
    finally { setAutoFilling(null); }
  };

  const handleAutoFillTransport = async () => {
    if (!hasCoords) { setErrorMsg('Set location coordinates first (go to Location step)'); return; }
    setAutoFilling('transport');
    setErrorMsg(null);
    try {
      const results = await fetchNearbyTransport(parseFloat(form.latitude), parseFloat(form.longitude));
      if (results.length === 0) { setErrorMsg('No nearby transport hubs found in this area'); return; }
      setPicker({ type: 'transport', items: results, selected: new Set(results.map((_, i) => i)) });
    } catch { setErrorMsg('Failed to fetch nearby transport. Try again.'); }
    finally { setAutoFilling(null); }
  };

  const handlePickerToggle = (idx: number) => {
    if (!picker) return;
    const next = new Set(picker.selected);
    if (next.has(idx)) next.delete(idx); else next.add(idx);
    setPicker({ ...picker, selected: next });
  };

  const handlePickerConfirm = () => {
    if (!picker) return;
    const selectedItems = picker.items.filter((_: any, i: number) => picker.selected.has(i));
    if (picker.type === 'services') {
      const newServices = (selectedItems as NearbyResult[]).map(r => ({
        type: r.type, name: r.name, phone: r.phone, distance: r.distance,
        address: r.address, lat: r.lat, lng: r.lng, _new: true as const,
      }));
      setNearbyServices(prev => [...prev.filter(s => !s._new), ...newServices]);
    } else if (picker.type === 'shopping') {
      const newShopping = (selectedItems as NearbyResult[]).map(r => ({
        type: r.type, name: r.name, phone: r.phone, distance: r.distance,
        address: r.address, lat: r.lat, lng: r.lng, _new: true as const,
      }));
      setNearbyShopping(prev => [...prev.filter(s => !s._new), ...newShopping]);
    } else if (picker.type === 'transport') {
      const newTransport = (selectedItems as NearbyResult[]).map(r => ({
        type: r.type, name: r.name, phone: r.phone, distance: r.distance,
        address: r.address, lat: r.lat, lng: r.lng, _new: true as const,
      }));
      setTransportHubs(prev => [...prev.filter(s => !s._new), ...newTransport]);
    } else if (picker.type === 'staysdining') {
      const newItems = (selectedItems as StayDiningResult[]).map(r => ({
        name: r.name, type: r.type, price: r.price || '', rating: r.rating || '',
        image: '', cuisine: r.cuisine || '', lat: (r as any).lat?.toString() || '', lng: (r as any).lng?.toString() || '',
      }));
      setFormStaysDining(prev => [...prev, ...newItems]);
    }
    setPicker(null);
  };

  const handleImageUpload = async (file: File) => {
    setImageUploading(true);
    setErrorMsg(null);
    try {
      const result = await uploadImage(file);
      updateField('imageUrl', result.url);
    } catch (err: any) { setErrorMsg(err.message || 'Image upload failed'); }
    finally { setImageUploading(false); }
  };

  if (typeof document === 'undefined') return null;

  const renderListInput = (
    field: 'highlights' | 'tips' | 'equipment' | 'warnings' | 'challenges',
    inputValue: string,
    setInputValue: (value: string) => void,
    placeholder: string,
  ) => {
    const items = getCommaList(field);

    return (
      <div className="space-y-1.5 pt-1">
        {items.length > 0 && (
          <div className="space-y-1">
            {items.map((item, idx) => (
              <div key={`${field}-${idx}`} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-base-200/40 border border-base-300/40 group/item">
                <span className="text-[10px] font-bold text-base-content/25 w-4 shrink-0">{idx + 1}.</span>
                <span className="flex-1 text-sm text-base-content/70 truncate">{item}</span>
                <button
                  type="button"
                  onClick={() => removeCommaListItem(field, idx)}
                  className="text-base-content/20 hover:text-red-500 transition-colors shrink-0 opacity-0 group-hover/item:opacity-100"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
        <div className="flex gap-2">
          <input
            type="text"
            className={inputClass}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={placeholder}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addCommaListItem(field, inputValue, setInputValue);
              }
            }}
          />
          <button
            type="button"
            onClick={() => addCommaListItem(field, inputValue, setInputValue)}
            className="shrink-0 w-10 h-10 rounded-xl border border-base-300/60 bg-base-100 text-base-content/40 flex items-center justify-center hover:bg-primary hover:text-white hover:border-primary transition-all"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  };

  // ─── Step content renderers ────────────────────────────────

  const renderStep0 = () => (
    <div className="space-y-4">
      {/* Image */}
      <div>
        {form.imageUrl ? (
          <div className="relative h-40 rounded-xl overflow-hidden border border-base-300/40">
            <Image src={form.imageUrl} alt="Preview" fill sizes="(max-width: 768px) 100vw, 600px" className="object-cover" />
            <button type="button" className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition-colors" onClick={() => updateField('imageUrl', '')}>
              <X className="w-3.5 h-3.5" />
            </button>
            <label className={`absolute bottom-2 right-2 flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/25 bg-slate-900/80 text-white shadow-md backdrop-blur-sm text-xs font-semibold cursor-pointer hover:bg-slate-800/90 focus-within:outline-none focus-within:ring-2 focus-within:ring-primary/60 transition-all ${imageUploading ? 'opacity-50 pointer-events-none' : ''}`}>
              {imageUploading ? <span className="loading loading-spinner loading-xs" /> : <ImageIcon className="w-3.5 h-3.5" />}
              {imageUploading ? 'Uploading...' : 'Change'}
              <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleImageUpload(f); e.target.value = ''; }} />
            </label>
          </div>
        ) : (
          <label className={`flex flex-col items-center justify-center gap-2 w-full h-28 rounded-xl border-2 border-dashed border-base-300/60 bg-base-100/50 cursor-pointer hover:border-primary/40 hover:bg-primary/5 focus-within:outline-none focus-within:ring-2 focus-within:ring-primary/20 transition-all ${imageUploading ? 'opacity-50 pointer-events-none' : ''}`}>
            {imageUploading ? (
              <><span className="loading loading-spinner loading-sm" /><span className="text-xs text-base-content/40">Uploading...</span></>
            ) : (
              <><ImageIcon className="w-6 h-6 text-base-content/20" /><span className="text-xs text-base-content/40 font-medium">Click to upload image</span></>
            )}
            <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleImageUpload(f); e.target.value = ''; }} />
          </label>
        )}
      </div>

      {/* Title */}
      <div>
        <label className={labelClass}>Title *</label>
        <input type="text" className={inputClass} value={form.title} onChange={(e) => updateField('title', e.target.value)} placeholder="Enter place name" />
      </div>

      {/* Short Description */}
      <div>
        <label className={labelClass}>Short Description</label>
        <textarea className={`${inputClass} resize-none`} rows={2} value={form.shortDesc} onChange={(e) => updateField('shortDesc', e.target.value)} placeholder="Brief summary shown on cards..." />
      </div>

      {/* Category + Rating */}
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
            <Star className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-base-content/30" />
            <input type="number" step="0.1" min="0" max="5" className={`${inputClass} pl-8`} value={form.rating} onChange={(e) => updateField('rating', e.target.value)} placeholder="4.8" />
          </div>
        </div>
      </div>

      {/* Price + Level */}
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

      {/* Duration */}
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

      {/* Featured */}
      <label className="flex items-center gap-2 cursor-pointer py-1">
        <input type="checkbox" className="checkbox checkbox-primary checkbox-sm" checked={form.highlighted} onChange={(e) => updateField('highlighted', e.target.checked)} />
        <span className="text-sm font-medium text-base-content/70">Featured Destination</span>
      </label>
    </div>
  );

  const renderStep1 = () => (
    <div className="space-y-4">
      <Section title="Content Details" defaultOpen icon={<Sparkles className="w-3.5 h-3.5" />}>
        <div className="space-y-3 pt-1">
          <div>
            <label className={labelClass}>Subtitle</label>
            <input type="text" className={inputClass} value={form.subtitle} onChange={(e) => updateField('subtitle', e.target.value)} placeholder="e.g. Ancient Wonder" />
          </div>
          <div>
            <label className={labelClass}>Full Description</label>
            <textarea className={`${inputClass} resize-none`} rows={4} value={form.description} onChange={(e) => updateField('description', e.target.value)} placeholder="Detailed description of this place..." />
          </div>
          <div>
            <label className={labelClass}>Best Time to Visit</label>
            <input type="text" className={inputClass} value={form.bestTime} onChange={(e) => updateField('bestTime', e.target.value)} placeholder="e.g. Morning, Dec - Apr" />
          </div>
          <div>
            <label className={labelClass}>Tags (comma-separated)</label>
            <input type="text" className={inputClass} placeholder="beach, nature, historic" value={form.tagNames} onChange={(e) => updateField('tagNames', e.target.value)} />
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {tags.map((t) => (
                  <button key={t.id} type="button" className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary/[0.05] text-primary/70 text-[11px] font-medium hover:bg-primary/[0.12] hover:text-primary transition-all" onClick={() => {
                    const current = form.tagNames.split(',').map((s) => s.trim()).filter(Boolean);
                    if (!current.includes(t.name)) updateField('tagNames', [...current, t.name].join(', '));
                  }}>
                    + {t.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </Section>

      <Section title="Highlights" count={getCommaList('highlights').length} icon={<Sparkles className="w-3.5 h-3.5" />}>
        {renderListInput('highlights', newHighlight, setNewHighlight, 'Add a highlight...')}
      </Section>

      <Section title="Tips" count={getCommaList('tips').length} icon={<Info className="w-3.5 h-3.5" />}>
        {renderListInput('tips', newTip, setNewTip, 'Add a visitor tip...')}
      </Section>

      <Section title="What to Carry" count={getCommaList('equipment').length} icon={<Shield className="w-3.5 h-3.5" />}>
        {renderListInput('equipment', newEquipment, setNewEquipment, 'Add an item visitors should carry...')}
      </Section>

      <Section title="Warnings" count={getCommaList('warnings').length} icon={<Shield className="w-3.5 h-3.5" />}>
        {renderListInput('warnings', newWarning, setNewWarning, 'Add a warning...')}
      </Section>

      <Section title="Scams / Watch Out" icon={<Shield className="w-3.5 h-3.5" />}>
        <div className="pt-1">
          <textarea className={`${inputClass} resize-none`} rows={2} value={form.scams} onChange={(e) => updateField('scams', e.target.value)} placeholder="Common scams to watch for..." />
        </div>
      </Section>

      <Section title="Transport & Challenges" defaultOpen icon={<Bus className="w-3.5 h-3.5" />}>
        <div className="space-y-4 pt-1">
          <div>
            <label className={labelClass}>Transport Availability</label>
            <div className="grid grid-cols-2 gap-2">
              {TRANSPORT_MODE_OPTIONS.map((option) => {
                const active = form.transportModes.includes(option.key);
                return (
                  <label
                    key={option.key}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border cursor-pointer transition-all ${active ? 'bg-emerald-500/12 border-emerald-500/35' : 'bg-base-100 border-base-300/50'
                      }`}
                  >
                    <div className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-all ${active ? 'bg-emerald-500 border-emerald-500' : 'border-base-content/20'
                      }`}>
                      {active && <Check className="w-2.5 h-2.5 text-white" />}
                    </div>
                    <input
                      type="checkbox"
                      className="hidden"
                      checked={active}
                      onChange={() => toggleTransportMode(option.key)}
                    />
                    <option.icon className={`w-3.5 h-3.5 ${active ? 'text-emerald-400' : 'text-base-content/35'}`} />
                    <span className={`text-xs font-semibold ${active ? 'text-emerald-300' : 'text-base-content/50'}`}>{option.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div>
            <label className={labelClass}>Transport Notes</label>
            <textarea
              className={`${inputClass} resize-none`}
              rows={3}
              value={form.transportNotes}
              onChange={(e) => updateField('transportNotes', e.target.value)}
              placeholder="Add extra transport details, meeting points, nearest stop, or arrival advice..."
            />
          </div>

          <div>
            <label className={labelClass}>Challenges</label>
            {renderListInput('challenges', newChallenge, setNewChallenge, 'Add a travel challenge...')}
          </div>
        </div>
      </Section>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-4">
      <LocationPicker
        lat={form.latitude}
        lng={form.longitude}
        onLocationChange={(lat, lng, locationName, district) => {
          setForm(prev => ({
            ...prev, latitude: lat, longitude: lng,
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
          <select className={`${inputClass} cursor-pointer`} value={form.district} onChange={(e) => updateField('district', e.target.value)}>
            <option value="">Select district...</option>
            {DISTRICT_OPTIONS.map((district) => (
              <option key={district} value={district}>{district}</option>
            ))}
          </select>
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
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-5">
      {/* Stays & Dining */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Hotel className="w-4 h-4 text-primary/70" />
          <span className="text-[13px] font-semibold text-base-content">Stays & Dining ({formStaysDining.length})</span>
        </div>
        <button type="button" className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-primary/[0.06] border border-primary/20 text-primary text-xs font-semibold hover:bg-primary/[0.1] transition-colors disabled:opacity-50 overflow-hidden outline-none" onClick={handleAutoFillStaysDining} disabled={autoFilling !== null || !hasCoords}>
          {autoFilling === 'staysdining' && <span className="loading loading-spinner loading-xs shrink-0" />}
          <span className="truncate">{autoFilling === 'staysdining' ? 'Fetching hotels & restaurants...' : 'Suggest Nearby Stays & Dining'}</span>
        </button>
        {!hasCoords && <p className="text-[10px] text-base-content/35 mt-1.5">Set coordinates in the Location step first</p>}
        <div className="mt-3">
          {formStaysDining.map((item, idx) => {
            const cardKey = `sd-${idx}`;
            const isExpanded = expandedCards.has(cardKey);
            const typeLabel = STAY_DINING_TYPES.find(t => t.value === item.type)?.label || item.type;
            const isStay = ['hotel', 'guest_house', 'hostel'].includes(item.type);
            return (
              <div key={idx} className="rounded-xl bg-base-100 border border-base-300/40 mb-2 overflow-hidden">
                <button type="button" onClick={() => toggleCard(cardKey)} className="w-full flex items-center gap-3 px-3 py-2.5 text-left hover:bg-base-200/30 transition-colors">
                  <ChevronDown className={`w-3.5 h-3.5 text-base-content/30 shrink-0 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                  <div className="flex-1 min-w-0 flex items-center gap-2">
                    {isStay ? <Hotel className="w-3 h-3 text-base-content/30 shrink-0" /> : <UtensilsCrossed className="w-3 h-3 text-base-content/30 shrink-0" />}
                    <span className="text-sm font-medium text-base-content truncate">{item.name || 'Untitled'}</span>
                    {typeLabel && <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded shrink-0 ${isStay ? 'text-blue-600/60 bg-blue-500/[0.08]' : 'text-orange-600/60 bg-orange-500/[0.08]'}`}>{typeLabel}</span>}
                    {item.rating && <span className="text-[10px] text-base-content/40 shrink-0">{item.rating} stars</span>}
                  </div>
                  <span className="text-[11px] text-red-400 hover:text-red-600 font-medium transition-colors shrink-0" onClick={(e) => { e.stopPropagation(); setFormStaysDining(formStaysDining.filter((_, i) => i !== idx)); }}>Remove</span>
                </button>
                {isExpanded && (
                  <div className="px-3 pb-3 pt-1 space-y-2 border-t border-base-300/30">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className={labelClass}>Name *</label>
                        <input type="text" className={inputClass} value={item.name} onChange={e => { const u = [...formStaysDining]; u[idx] = { ...u[idx], name: e.target.value }; setFormStaysDining(u); }} placeholder="Name" />
                      </div>
                      <div>
                        <label className={labelClass}>Type</label>
                        <select className={`${inputClass} cursor-pointer`} value={item.type} onChange={e => { const u = [...formStaysDining]; u[idx] = { ...u[idx], type: e.target.value }; setFormStaysDining(u); }}>
                          <option value="">Select type...</option>
                          {STAY_DINING_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className={labelClass}>Price</label>
                        <input type="text" className={inputClass} value={item.price} onChange={e => { const u = [...formStaysDining]; u[idx] = { ...u[idx], price: e.target.value }; setFormStaysDining(u); }} placeholder="$$$$" />
                      </div>
                      <div>
                        <label className={labelClass}>Rating</label>
                        <input type="number" step="0.1" min="0" max="5" className={inputClass} value={item.rating || ''} onChange={e => { const u = [...formStaysDining]; u[idx] = { ...u[idx], rating: e.target.value }; setFormStaysDining(u); }} placeholder="4.5" />
                      </div>
                      <div>
                        <label className={labelClass}>{isStay ? 'Image URL' : 'Cuisine'}</label>
                        {isStay ? (
                          <input type="text" className={inputClass} value={item.image} onChange={e => { const u = [...formStaysDining]; u[idx] = { ...u[idx], image: e.target.value }; setFormStaysDining(u); }} placeholder="Image URL" />
                        ) : (
                          <input type="text" className={inputClass} value={item.cuisine} onChange={e => { const u = [...formStaysDining]; u[idx] = { ...u[idx], cuisine: e.target.value }; setFormStaysDining(u); }} placeholder="Sri Lankan" />
                        )}
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>Location</label>
                      <MiniLocationPicker
                        lat={item.lat}
                        lng={item.lng}
                        label="Search location on map"
                        onLocationChange={(lat, lng) => { const u = [...formStaysDining]; u[idx] = { ...u[idx], lat, lng }; setFormStaysDining(u); }}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <button type="button" className="w-full flex items-center justify-center gap-2 py-2 rounded-xl border-2 border-dashed border-base-300/60 text-sm text-base-content/40 font-medium hover:border-primary/30 hover:text-primary/60 hover:bg-primary/[0.02] transition-all" onClick={() => setFormStaysDining([...formStaysDining, { name: '', type: 'hotel', price: '', rating: '', image: '', cuisine: '', lat: '', lng: '' }])}>
          + Add Hotel / Restaurant
        </button>
      </div>

      {/* Divider */}
      <div className="border-t border-base-300/40" />

      {/* Nearby Services (Emergency / Essential only) */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Landmark className="w-4 h-4 text-primary/70" />
          <span className="text-[13px] font-semibold text-base-content">Nearby Services ({nearbyServices.filter(s => !s._deleted).length})</span>
        </div>
        <button type="button" className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-primary/[0.06] border border-primary/20 text-primary text-xs font-semibold hover:bg-primary/[0.1] transition-colors disabled:opacity-50 overflow-hidden outline-none" onClick={handleAutoFillServices} disabled={autoFilling !== null || !hasCoords}>
          {autoFilling === 'services' && <span className="loading loading-spinner loading-xs shrink-0" />}
          <span className="truncate">{autoFilling === 'services' ? 'Fetching nearby services...' : 'Suggest Nearby Services'}</span>
        </button>
        {!hasCoords && <p className="text-[10px] text-base-content/35 mt-1.5">Set coordinates in the Location step first</p>}
        <div className="mt-3">
          {nearbyServices.filter(s => !s._deleted).map((svc, idx) => {
            const realIdx = nearbyServices.indexOf(svc);
            const cardKey = `svc-${svc.id || idx}`;
            const isExpanded = expandedCards.has(cardKey);
            const typeLabel = SERVICE_TYPES.find(t => t.value === svc.type)?.label || svc.type;
            return (
              <div key={svc.id || `new-${idx}`} className="rounded-xl bg-base-100 border border-base-300/40 mb-2 overflow-hidden">
                <button type="button" onClick={() => toggleCard(cardKey)} className="w-full flex items-center gap-3 px-3 py-2.5 text-left hover:bg-base-200/30 transition-colors">
                  <ChevronDown className={`w-3.5 h-3.5 text-base-content/30 shrink-0 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                  <div className="flex-1 min-w-0 flex items-center gap-2">
                    <span className="text-sm font-medium text-base-content truncate">{svc.name || 'Untitled Service'}</span>
                    {typeLabel && <span className="text-[10px] text-base-content/40 bg-base-content/[0.06] px-1.5 py-0.5 rounded shrink-0">{typeLabel}</span>}
                    {svc.distance && <span className="text-[10px] text-base-content/40 shrink-0">{svc.distance}</span>}
                  </div>
                  <span className="text-[11px] text-red-400 hover:text-red-600 font-medium transition-colors shrink-0" onClick={(e) => {
                    e.stopPropagation();
                    const updated = [...nearbyServices];
                    if (svc.id) { updated[realIdx] = { ...updated[realIdx], _deleted: true }; }
                    else { updated.splice(realIdx, 1); }
                    setNearbyServices(updated);
                  }}>Remove</span>
                </button>
                {isExpanded && (
                  <div className="px-3 pb-3 pt-1 space-y-2 border-t border-base-300/30">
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
                    <div>
                      <label className={labelClass}>Location</label>
                      <MiniLocationPicker
                        lat={svc.lat}
                        lng={svc.lng}
                        label="Search location on map"
                        onLocationChange={(lat, lng) => { const u = [...nearbyServices]; u[realIdx] = { ...u[realIdx], lat, lng }; setNearbyServices(u); }}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <button type="button" className="w-full flex items-center justify-center gap-2 py-2 rounded-xl border-2 border-dashed border-base-300/60 text-sm text-base-content/40 font-medium hover:border-primary/30 hover:text-primary/60 hover:bg-primary/[0.02] transition-all" onClick={() => setNearbyServices([...nearbyServices, { type: '', name: '', phone: '', distance: '', address: '', lat: '', lng: '', _new: true }])}>
          + Add Service
        </button>
      </div>

      {/* Divider */}
      <div className="border-t border-base-300/40" />

      {/* Nearby Shopping */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <ShoppingBag className="w-4 h-4 text-primary/70" />
          <span className="text-[13px] font-semibold text-base-content">Nearby Shopping ({nearbyShopping.filter(s => !s._deleted).length})</span>
        </div>
        <button type="button" className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-primary/[0.06] border border-primary/20 text-primary text-xs font-semibold hover:bg-primary/[0.1] transition-colors disabled:opacity-50 overflow-hidden outline-none" onClick={handleAutoFillShopping} disabled={autoFilling !== null || !hasCoords}>
          {autoFilling === 'shopping' && <span className="loading loading-spinner loading-xs shrink-0" />}
          <span className="truncate">{autoFilling === 'shopping' ? 'Fetching nearby shopping...' : 'Suggest Nearby Shopping'}</span>
        </button>
        {!hasCoords && <p className="text-[10px] text-base-content/35 mt-1.5">Set coordinates in the Location step first</p>}
        <div className="mt-3">
          {nearbyShopping.filter(s => !s._deleted).map((svc, idx) => {
            const realIdx = nearbyShopping.indexOf(svc);
            const cardKey = `shop-${svc.id || idx}`;
            const isExpanded = expandedCards.has(cardKey);
            const typeLabel = SHOPPING_TYPES.find(t => t.value === svc.type)?.label || svc.type;
            return (
              <div key={svc.id || `new-${idx}`} className="rounded-xl bg-base-100 border border-base-300/40 mb-2 overflow-hidden">
                <button type="button" onClick={() => toggleCard(cardKey)} className="w-full flex items-center gap-3 px-3 py-2.5 text-left hover:bg-base-200/30 transition-colors">
                  <ChevronDown className={`w-3.5 h-3.5 text-base-content/30 shrink-0 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                  <div className="flex-1 min-w-0 flex items-center gap-2">
                    <Landmark className="w-3 h-3 text-base-content/30 shrink-0" />
                    <span className="text-sm font-medium text-base-content truncate">{svc.name || 'Untitled Place'}</span>
                    {typeLabel && <span className="text-[10px] text-green-600/60 bg-green-500/[0.08] font-medium px-1.5 py-0.5 rounded shrink-0">{typeLabel}</span>}
                    {svc.distance && <span className="text-[10px] text-base-content/40 shrink-0">{svc.distance}</span>}
                  </div>
                  <span className="text-[11px] text-red-400 hover:text-red-600 font-medium transition-colors shrink-0" onClick={(e) => {
                    e.stopPropagation();
                    const updated = [...nearbyShopping];
                    if (svc.id) { updated[realIdx] = { ...updated[realIdx], _deleted: true }; }
                    else { updated.splice(realIdx, 1); }
                    setNearbyShopping(updated);
                  }}>Remove</span>
                </button>
                {isExpanded && (
                  <div className="px-3 pb-3 pt-1 space-y-2 border-t border-base-300/30">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className={labelClass}>Type</label>
                        <select className={`${inputClass} cursor-pointer`} value={svc.type} onChange={e => { const u = [...nearbyShopping]; u[realIdx] = { ...u[realIdx], type: e.target.value }; setNearbyShopping(u); }}>
                          <option value="">Select type...</option>
                          {SHOPPING_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className={labelClass}>Name *</label>
                        <input type="text" className={inputClass} value={svc.name} onChange={e => { const u = [...nearbyShopping]; u[realIdx] = { ...u[realIdx], name: e.target.value }; setNearbyShopping(u); }} placeholder="e.g. Laksala Gift Shop" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className={labelClass}>Phone</label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-base-content/30" />
                          <input type="text" className={`${inputClass} pl-8`} value={svc.phone} onChange={e => { const u = [...nearbyShopping]; u[realIdx] = { ...u[realIdx], phone: e.target.value }; setNearbyShopping(u); }} placeholder="+94 91 2234567" />
                        </div>
                      </div>
                      <div>
                        <label className={labelClass}>Distance</label>
                        <input type="text" className={`${inputClass} pl-8`} value={svc.distance} onChange={e => { const u = [...nearbyShopping]; u[realIdx] = { ...u[realIdx], distance: e.target.value }; setNearbyShopping(u); }} placeholder="2.5 km" />
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>Address</label>
                      <input type="text" className={inputClass} value={svc.address} onChange={e => { const u = [...nearbyShopping]; u[realIdx] = { ...u[realIdx], address: e.target.value }; setNearbyShopping(u); }} placeholder="123 Main Street, Galle" />
                    </div>
                    <div>
                      <label className={labelClass}>Location</label>
                      <MiniLocationPicker
                        lat={svc.lat}
                        lng={svc.lng}
                        label="Search location on map"
                        onLocationChange={(lat, lng) => { const u = [...nearbyShopping]; u[realIdx] = { ...u[realIdx], lat, lng }; setNearbyShopping(u); }}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <button type="button" className="w-full flex items-center justify-center gap-2 py-2 rounded-xl border-2 border-dashed border-base-300/60 text-sm text-base-content/40 font-medium hover:border-primary/30 hover:text-primary/60 hover:bg-primary/[0.02] transition-all" onClick={() => setNearbyShopping([...nearbyShopping, { type: '', name: '', phone: '', distance: '', address: '', lat: '', lng: '', _new: true }])}>
          + Add Shopping Place
        </button>
      </div>

      {/* Divider */}
      <div className="border-t border-base-300/40" />

      {/* Transport Hubs — own section with own list */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Bus className="w-4 h-4 text-primary/70" />
          <span className="text-[13px] font-semibold text-base-content">Transport Hubs ({transportHubs.filter(s => !s._deleted).length})</span>
        </div>
        <button type="button" className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-primary/[0.06] border border-primary/20 text-primary text-xs font-semibold hover:bg-primary/[0.1] transition-colors disabled:opacity-50 overflow-hidden outline-none" onClick={handleAutoFillTransport} disabled={autoFilling !== null || !hasCoords}>
          {autoFilling === 'transport' && <span className="loading loading-spinner loading-xs shrink-0" />}
          <span className="truncate">{autoFilling === 'transport' ? 'Fetching transport hubs...' : 'Suggest Nearby Transport'}</span>
        </button>
        {!hasCoords && <p className="text-[10px] text-base-content/35 mt-1.5">Set coordinates in the Location step first</p>}
        <div className="mt-3">
          {transportHubs.filter(s => !s._deleted).map((hub, idx) => {
            const realIdx = transportHubs.indexOf(hub);
            const cardKey = `th-${hub.id || idx}`;
            const isExpanded = expandedCards.has(cardKey);
            const typeLabel = TRANSPORT_TYPES.find(t => t.value === hub.type)?.label || hub.type;
            const TypeIcon = hub.type === 'train_station' ? Train : hub.type === 'airport' ? Plane : Bus;
            return (
              <div key={hub.id || `new-${idx}`} className="rounded-xl bg-base-100 border border-base-300/40 mb-2 overflow-hidden">
                <button type="button" onClick={() => toggleCard(cardKey)} className="w-full flex items-center gap-3 px-3 py-2.5 text-left hover:bg-base-200/30 transition-colors">
                  <ChevronDown className={`w-3.5 h-3.5 text-base-content/30 shrink-0 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                  <div className="flex-1 min-w-0 flex items-center gap-2">
                    <TypeIcon className="w-3 h-3 text-base-content/30 shrink-0" />
                    <span className="text-sm font-medium text-base-content truncate">{hub.name || 'Untitled Hub'}</span>
                    {typeLabel && <span className="text-[10px] text-green-600/60 bg-green-500/[0.08] font-medium px-1.5 py-0.5 rounded shrink-0">{typeLabel}</span>}
                    {hub.distance && <span className="text-[10px] text-base-content/40 shrink-0">{hub.distance}</span>}
                  </div>
                  <span className="text-[11px] text-red-400 hover:text-red-600 font-medium transition-colors shrink-0" onClick={(e) => {
                    e.stopPropagation();
                    const updated = [...transportHubs];
                    if (hub.id) { updated[realIdx] = { ...updated[realIdx], _deleted: true }; }
                    else { updated.splice(realIdx, 1); }
                    setTransportHubs(updated);
                  }}>Remove</span>
                </button>
                {isExpanded && (
                  <div className="px-3 pb-3 pt-1 space-y-2 border-t border-base-300/30">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className={labelClass}>Type</label>
                        <select className={`${inputClass} cursor-pointer`} value={hub.type} onChange={e => { const u = [...transportHubs]; u[realIdx] = { ...u[realIdx], type: e.target.value }; setTransportHubs(u); }}>
                          <option value="">Select type...</option>
                          {TRANSPORT_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className={labelClass}>Name *</label>
                        <input type="text" className={inputClass} value={hub.name} onChange={e => { const u = [...transportHubs]; u[realIdx] = { ...u[realIdx], name: e.target.value }; setTransportHubs(u); }} placeholder="e.g. Galle Bus Station" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className={labelClass}>Phone</label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-base-content/30" />
                          <input type="text" className={`${inputClass} pl-8`} value={hub.phone} onChange={e => { const u = [...transportHubs]; u[realIdx] = { ...u[realIdx], phone: e.target.value }; setTransportHubs(u); }} placeholder="+94 91 2234567" />
                        </div>
                      </div>
                      <div>
                        <label className={labelClass}>Distance</label>
                        <div className="relative">
                          <Navigation className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-base-content/30" />
                          <input type="text" className={`${inputClass} pl-8`} value={hub.distance} onChange={e => { const u = [...transportHubs]; u[realIdx] = { ...u[realIdx], distance: e.target.value }; setTransportHubs(u); }} placeholder="2.5 km" />
                        </div>
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>Address</label>
                      <input type="text" className={inputClass} value={hub.address} onChange={e => { const u = [...transportHubs]; u[realIdx] = { ...u[realIdx], address: e.target.value }; setTransportHubs(u); }} placeholder="Main Road, Galle" />
                    </div>
                    <div>
                      <label className={labelClass}>Location</label>
                      <MiniLocationPicker
                        lat={hub.lat}
                        lng={hub.lng}
                        label="Search location on map"
                        onLocationChange={(lat, lng) => { const u = [...transportHubs]; u[realIdx] = { ...u[realIdx], lat, lng }; setTransportHubs(u); }}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <button type="button" className="w-full flex items-center justify-center gap-2 py-2 rounded-xl border-2 border-dashed border-base-300/60 text-sm text-base-content/40 font-medium hover:border-primary/30 hover:text-primary/60 hover:bg-primary/[0.02] transition-all" onClick={() => setTransportHubs([...transportHubs, { type: 'bus_station', name: '', phone: '', distance: '', address: '', lat: '', lng: '', _new: true }])}>
          + Add Transport Hub
        </button>
      </div>
    </div>
  );

  const stepRenderers = [renderStep0, renderStep1, renderStep2, renderStep3];

  // ─── Main render ───────────────────────────────────────────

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

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', duration: 0.4, bounce: 0.15 }}
            className="fixed inset-0 z-[201] flex items-center justify-center p-4 pointer-events-none"
          >
            <div
              className="relative w-full max-w-2xl bg-base-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col pointer-events-auto"
              style={{ height: '82vh', maxHeight: '82vh' }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-3.5 bg-base-100 border-b border-base-300/40 shrink-0">
                <div>
                  <h2 className="text-sm font-bold text-base-content">
                    {loading ? 'Loading...' : isCreateMode ? 'Add New Place' : (form.title || 'Edit Place')}
                  </h2>
                  <p className="text-[10px] text-base-content/40 mt-0.5">
                    Step {step + 1} of {STEPS.length}
                  </p>
                </div>
                <button onClick={onClose} className="w-7 h-7 rounded-lg bg-base-200/80 flex items-center justify-center hover:bg-base-300 transition-colors">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Step indicator */}
              {!loading && (
                <div className="px-6 py-2.5 bg-base-100/80 border-b border-base-300/30 shrink-0">
                  <div className="flex gap-0.5">
                    {STEPS.map((s, idx) => {
                      const isDone = idx < step;
                      const isActive = idx === step;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setStep(idx)}
                          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-md text-[11px] font-bold transition-all ${isActive
                              ? 'bg-primary text-white'
                              : isDone
                                ? 'text-primary/60 hover:bg-primary/5'
                                : 'text-base-content/30 hover:text-base-content/50 hover:bg-base-200/60'
                            }`}
                        >
                          {isDone && <Check className="w-3 h-3" />}
                          <span>{s.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="h-0.5 bg-base-300/30 rounded-full mt-1.5 overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all duration-300"
                      style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
                    />
                  </div>
                </div>
              )}

              {loading ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-3 py-20">
                  <span className="loading loading-spinner loading-lg text-primary" />
                  <p className="text-sm text-base-content/40">Loading...</p>
                </div>
              ) : picker ? (
                <>
                  {/* Selection picker panel */}
                  <div className="flex-1 overflow-y-auto px-6 py-4">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h4 className="text-sm font-semibold text-base-content">
                          Select {picker.type === 'services' ? 'Nearby Services' : picker.type === 'shopping' ? 'Shopping Places' : picker.type === 'staysdining' ? 'Hotels & Restaurants' : 'Transport Hubs'}
                        </h4>
                        <p className="text-[11px] text-base-content/40 mt-0.5">
                          {picker.selected.size} of {picker.items.length} selected
                        </p>
                      </div>
                      <button
                        type="button"
                        className="text-[11px] font-medium text-base-content/40 hover:text-base-content/60 transition-colors"
                        onClick={() => setPicker({ ...picker, selected: picker.selected.size === picker.items.length ? new Set() : new Set(picker.items.map((_: any, i: number) => i)) })}
                      >
                        {picker.selected.size === picker.items.length ? 'Deselect all' : 'Select all'}
                      </button>
                    </div>

                    <div className="space-y-1.5">
                      {picker.items.map((item: any, idx: number) => {
                        const isChecked = picker.selected.has(idx);
                        const hasLatLng = item.lat && item.lng;
                        const osmMapUrl = hasLatLng ? `https://www.google.com/maps/search/?api=1&query=${item.lat},${item.lng}` : null;
                        return (
                          <div
                            key={idx}
                            className={`rounded-xl border transition-all ${isChecked
                              ? 'bg-primary/[0.03] border-primary/20'
                              : 'bg-base-100 border-base-300/50'
                              }`}
                          >
                            <button
                              type="button"
                              onClick={() => handlePickerToggle(idx)}
                              className="w-full flex items-start gap-3 px-3.5 py-3 text-left"
                            >
                              <div className={`w-[18px] h-[18px] mt-0.5 rounded border-2 flex items-center justify-center shrink-0 transition-all ${isChecked ? 'bg-primary border-primary' : 'border-base-content/20'
                                }`}>
                                {isChecked && <Check className="w-3 h-3 text-white" />}
                              </div>
                              <div className="flex-1 min-w-0">
                                {/* Name + type badge */}
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-medium text-base-content truncate">{item.name}</span>
                                  {(picker.type === 'services' || picker.type === 'shopping' || picker.type === 'transport') && (
                                    <span className="text-[10px] font-medium text-base-content/40 bg-base-content/[0.06] px-1.5 py-0.5 rounded shrink-0">
                                      {SERVICE_TYPES.find(t => t.value === item.type)?.label || SHOPPING_TYPES.find(t => t.value === item.type)?.label || TRANSPORT_TYPES.find(t => t.value === item.type)?.label || item.type}
                                    </span>
                                  )}
                                  {picker.type === 'staysdining' && (
                                    <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded shrink-0 ${['hotel', 'guest_house', 'hostel'].includes(item.type) ? 'text-blue-600/60 bg-blue-500/[0.08]' : 'text-orange-600/60 bg-orange-500/[0.08]'
                                      }`}>
                                      {STAY_DINING_TYPES.find((t: any) => t.value === item.type)?.label || item.type}
                                    </span>
                                  )}
                                </div>

                                {/* Detail rows */}
                                <div className="mt-1.5 space-y-1">
                                  {/* Distance + Address row */}
                                  {(item.distance || item.address) && (
                                    <div className="flex items-center gap-1.5 text-[11px] text-base-content/50">
                                      <Navigation className="w-3 h-3 shrink-0" />
                                      {item.distance && <span className="font-medium">{item.distance}</span>}
                                      {item.distance && item.address && <span>-</span>}
                                      {item.address && <span className="truncate">{item.address}</span>}
                                    </div>
                                  )}

                                  {/* Phone */}
                                  {item.phone && (
                                    <div className="flex items-center gap-1.5 text-[11px] text-base-content/50">
                                      <Phone className="w-3 h-3 shrink-0" />
                                      <span>{item.phone}</span>
                                    </div>
                                  )}

                                  {/* Cuisine (stays & dining) */}
                                  {picker.type === 'staysdining' && item.cuisine && (
                                    <div className="flex items-center gap-1.5 text-[11px] text-base-content/50">
                                      <UtensilsCrossed className="w-3 h-3 shrink-0" />
                                      <span>{item.cuisine}</span>
                                    </div>
                                  )}

                                  {/* Rating (stays & dining) */}
                                  {picker.type === 'staysdining' && item.rating && (
                                    <div className="flex items-center gap-1.5 text-[11px] text-base-content/50">
                                      <Star className="w-3 h-3 shrink-0" />
                                      <span>{item.rating} stars</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </button>

                            {/* Action links */}
                            <div className="flex items-center gap-3 px-3.5 pb-2.5 pl-[42px]">
                              {osmMapUrl && (
                                <a
                                  href={osmMapUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[11px] font-medium text-primary/70 hover:text-primary transition-colors"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <MapPin className="w-3 h-3" />
                                  View on Map
                                </a>
                              )}
                              {item.website && (
                                <a
                                  href={item.website.startsWith('http') ? item.website : `https://${item.website}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[11px] font-medium text-primary/70 hover:text-primary transition-colors"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <ExternalLink className="w-3 h-3" />
                                  Official Website
                                </a>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Picker footer */}
                  <div className="shrink-0 flex items-center justify-between gap-3 px-6 py-4 border-t border-base-300/40 bg-base-100 rounded-b-2xl">
                    <button className="px-4 py-2.5 rounded-xl text-sm font-medium text-base-content/50 hover:bg-base-200/50 transition-all" onClick={() => setPicker(null)}>
                      Cancel
                    </button>
                    <button
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold shadow-sm hover:shadow-md hover:bg-primary/90 transition-all disabled:opacity-50"
                      onClick={handlePickerConfirm}
                      disabled={picker.selected.size === 0}
                    >
                      <Plus className="w-4 h-4" />
                      Add {picker.selected.size} {picker.selected.size === 1 ? 'item' : 'items'}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  {/* Step content */}
                  <div className="flex-1 overflow-y-auto px-6 py-4">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={step}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.2 }}
                      >
                        {stepRenderers[step]()}
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* Error message */}
                  {errorMsg && (
                    <div className="mx-6 mb-0 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-300 text-sm flex items-start gap-2">
                      <X className="w-4 h-4 mt-0.5 shrink-0 cursor-pointer hover:text-red-200" onClick={() => setErrorMsg(null)} />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  {/* Footer with navigation */}
                  <div className="shrink-0 flex items-center justify-between gap-3 px-6 py-4 border-t border-base-300/40 bg-base-100 rounded-b-2xl">
                    <div className="flex items-center gap-2">
                      {step > 0 ? (
                        <button className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium text-base-content/50 hover:bg-base-200/50 transition-all" onClick={() => setStep(step - 1)}>
                          <ChevronLeft className="w-4 h-4" /> Back
                        </button>
                      ) : (
                        <button className="px-4 py-2.5 rounded-xl text-sm font-medium text-base-content/50 hover:bg-base-200/50 transition-all" onClick={onClose} disabled={saving}>
                          Cancel
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {step < STEPS.length - 1 ? (
                        <button
                          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold shadow-sm hover:shadow-md hover:bg-primary/90 transition-all"
                          onClick={() => setStep(step + 1)}
                        >
                          Next <ChevronRight className="w-4 h-4" />
                        </button>
                      ) : (
                        <button
                          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold shadow-sm hover:shadow-md hover:bg-primary/90 transition-all disabled:opacity-50"
                          onClick={handleSave}
                          disabled={saving || !form.title}
                        >
                          {saving ? (
                            <span className="loading loading-spinner loading-xs" />
                          ) : isCreateMode ? (
                            <Plus className="w-4 h-4" />
                          ) : (
                            <Check className="w-4 h-4" />
                          )}
                          {isCreateMode ? 'Create Place' : 'Save Changes'}
                        </button>
                      )}
                    </div>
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
