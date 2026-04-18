'use client';

import { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import {
  X, ImageIcon, MapPin, Plus,
  ChevronLeft, ChevronRight, Check, Trash2,
  AlertTriangle, Eye, EyeOff,
  Car, Bus, Train, Flame, Calendar, Hotel,
  Shield, FileText, ChevronDown,
} from 'lucide-react';
import { getAdminDiscoverItem, createDiscoverItem, updateDiscoverItem } from '../../lib/api/discover';
import { getAdminRegions, getAdminTags, uploadImage } from '../../services/admin.service';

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

// ── Types & Constants ──────────────────────────────────────────────────────

interface AdminDiscoverEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  itemId?: string | null;
  onSaveSuccess: () => void;
}

type CategoryGroup = 'culture' | 'cuisine' | 'experience' | 'event';

const CATEGORY_TO_GROUP: Record<string, CategoryGroup> = {
  CULTURE: 'culture',
  CUISINE: 'cuisine',
  EXPERIENCE: 'experience',
  EVENT: 'event',
};

const DISCOVER_CATEGORIES = [
  { value: 'CULTURE', label: 'Culture', desc: 'Traditional arts, customs & heritage' },
  { value: 'CUISINE', label: 'Cuisine', desc: 'Local dishes, street food & restaurants' },
  { value: 'EXPERIENCE', label: 'Experience', desc: 'Adventures, tours & activities' },
  { value: 'EVENT', label: 'Event', desc: 'Festivals, celebrations & seasonal events' },
];

const SPICE_LEVELS = [
  { value: 'NONE', label: 'None' },
  { value: 'MILD', label: 'Mild' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'MEDIUM_HOT', label: 'Medium-Hot' },
  { value: 'HOT', label: 'Hot' },
  { value: 'VARIES', label: 'Varies' },
];

const RECOMMENDATION_TYPES: Record<CategoryGroup, { value: string; label: string }[]> = {
  culture: [
    { value: 'VENUE', label: 'Venue' },
    { value: 'LANDMARK', label: 'Landmark' },
    { value: 'MUSEUM', label: 'Museum' },
    { value: 'OTHER', label: 'Other' },
  ],
  cuisine: [
    { value: 'RESTAURANT', label: 'Restaurant' },
    { value: 'CAFE', label: 'Cafe' },
    { value: 'FOOD_STALL', label: 'Food Stall' },
    { value: 'OTHER', label: 'Other' },
  ],
  experience: [
    { value: 'HOTEL', label: 'Hotel' },
    { value: 'GUESTHOUSE', label: 'Guesthouse' },
    { value: 'HOSTEL', label: 'Hostel' },
    { value: 'OTHER', label: 'Other' },
  ],
  event: [
    { value: 'VENUE', label: 'Venue' },
    { value: 'LANDMARK', label: 'Landmark' },
    { value: 'OTHER', label: 'Other' },
  ],
};

const PRICE_RANGES = ['FREE', 'LOW', 'MEDIUM', 'HIGH'];
const PLACE_TYPES = [
  { value: 'landmark', label: 'Landmark' },
  { value: 'religious', label: 'Religious' },
  { value: 'service', label: 'Service' },
  { value: 'market', label: 'Market' },
];

const TRANSPORT_MODE_OPTIONS = [
  { key: 'PICKME', label: 'PickMe', icon: Car },
  { key: 'UBER', label: 'Uber', icon: Car },
  { key: 'LOCAL_BUS', label: 'Local Bus', icon: Bus },
  { key: 'TRAIN', label: 'Train', icon: Train },
] as const;
type TransportMode = typeof TRANSPORT_MODE_OPTIONS[number]['key'];

const STEPS = [
  { id: 'basics', label: 'Basics', icon: FileText },
  { id: 'content', label: 'Content', icon: FileText },
  { id: 'tips', label: 'Tips & Safety', icon: Shield },
  { id: 'location', label: 'Location & Places', icon: MapPin },
];

const inputClass = "w-full rounded-lg border border-base-300/60 bg-base-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/40 transition-all placeholder:text-base-content/30";
const labelClass = "block text-xs font-semibold text-base-content/60 mb-1";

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

const EMPTY_RECOMMENDATION = {
  name: '',
  type: 'OTHER',
  priceLevel: 'MEDIUM',
  distance: '',
  notes: '',
  lat: '',
  lng: '',
  location: '',
  district: '',
};
const EMPTY_PLACE = { name: '', type: 'landmark', distance: '', description: '', lat: '', lng: '' };

const EMPTY_FORM = {
  slug: '',
  title: '',
  subtitle: '',
  discoverCategory: 'EXPERIENCE',
  shortDescription: '',
  longDescription: '',
  description: '',
  primaryImage: '',
  images: [] as string[],
  lat: '',
  lng: '',
  location: '',
  district: '',
  bestTime: '',
  duration: '',
  price: '',
  priceLevel: 'LOW',
  highlights: [] as string[],
  tips: [] as string[],
  warnings: [] as string[],
  safety: '',
  rating: '',
  highlighted: false,
  published: true,
  spiceLevel: '',
  eventMonth: '',
  eventDate: '',
  startDate: '',
  endDate: '',
  regionId: '',
  tagIds: [] as string[],
  transportModes: [] as TransportMode[],
  transportTips: [] as string[],
  gettingThere: '',
  recommendations: [] as { kind: string; name: string; type: string; priceLevel: string; distance: string; notes: string; lat: string; lng: string; location: string; district: string }[],
  nearbyPlaces: [] as { name: string; type: string; distance: string; description: string; lat: string; lng: string }[],
};

const PRICE_LEVEL_SET = new Set(PRICE_RANGES);
const SPICE_LEVEL_SET = new Set(SPICE_LEVELS.map((s) => s.value));
const TRANSPORT_MODE_SET = new Set<TransportMode>(TRANSPORT_MODE_OPTIONS.map((m) => m.key));

// ── Collapsible Section Component ──────────────────────────────────────

function Section({
  title,
  defaultOpen = false,
  children,
  count,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
  count?: number;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-base-300/50 rounded-xl overflow-hidden bg-base-100">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-base-200/40 transition-colors"
      >
        <span className="text-xs font-bold text-base-content/70 uppercase tracking-wide">
          {title}
          {count !== undefined && <span className="text-base-content/30 ml-1.5 normal-case tracking-normal">({count})</span>}
        </span>
        <ChevronDown className={`w-4 h-4 text-base-content/30 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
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

// ── Component ──────────────────────────────────────────────────────────────

export function AdminDiscoverEditModal({ isOpen, onClose, itemId, onSaveSuccess }: AdminDiscoverEditModalProps) {
  const isCreateMode = !itemId;
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [regions, setRegions] = useState<{ id: string; name: string }[]>([]);
  const [tags, setTags] = useState<{ id: string; name: string }[]>([]);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [newHighlight, setNewHighlight] = useState('');
  const [newTip, setNewTip] = useState('');
  const [newWarning, setNewWarning] = useState('');
  const [newTransportTip, setNewTransportTip] = useState('');
  const [selectedCuisineLocationIndex, setSelectedCuisineLocationIndex] = useState(0);

  const toNumber = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return undefined;
    const num = Number.parseFloat(trimmed);
    return Number.isFinite(num) ? num : undefined;
  };

  const sanitizeStringArray = (items: string[]) => items.map((item) => item.trim()).filter(Boolean);

  const sanitizePriceLevel = (value: string) => (PRICE_LEVEL_SET.has(value) ? value : undefined);

  const sanitizeSpiceLevel = (value: string) => (SPICE_LEVEL_SET.has(value) ? value : undefined);

  const sanitizeTransportModes = (modes: string[]): TransportMode[] => (
    modes.filter((mode): mode is TransportMode => TRANSPORT_MODE_SET.has(mode as TransportMode))
  );

  const slugify = (value: string) => value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);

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
  const [expandedRecommendationIndexes, setExpandedRecommendationIndexes] = useState<number[]>([0]);

  const group: CategoryGroup = CATEGORY_TO_GROUP[form.discoverCategory] || 'experience';
  const recommendationKind = group === 'cuisine'
    ? 'WHERE_TO_TRY'
    : group === 'experience'
      ? 'WHERE_TO_STAY'
      : 'RELATED_PLACE';
  const recommendationLabel = group === 'cuisine'
    ? 'Where to Try'
    : group === 'experience'
      ? 'Where to Stay'
      : 'Related Places';
  const recommendationItemLabel = group === 'cuisine'
    ? 'Place to Try'
    : group === 'experience'
      ? 'Accommodation'
      : 'Related Place';

  useEffect(() => { if (isOpen) setStep(0); }, [isOpen]);

  useEffect(() => {
    if (group !== 'cuisine') return;
    if (form.recommendations.length === 0) {
      setSelectedCuisineLocationIndex(0);
      setExpandedRecommendationIndexes([]);
      return;
    }
    setSelectedCuisineLocationIndex((prev) => Math.min(prev, form.recommendations.length - 1));
    setExpandedRecommendationIndexes((prev) => {
      if (prev.length > 0) {
        return prev.filter((index) => index < form.recommendations.length);
      }
      return [0];
    });
  }, [group, form.recommendations.length]);

  useEffect(() => {
    if (!isOpen) return;
    setLoading(true);
    setErrorMsg(null);
    const loadData = async () => {
      try {
        const [regs, tgs]: [
          { id: string; name: string }[],
          { id: string; name: string }[],
        ] = await Promise.all([getAdminRegions(), getAdminTags()]);
        setRegions(regs);
        setTags(tgs);
        if (itemId) {
          const item = await getAdminDiscoverItem(itemId);
          const matchedRegion = regs.find((region) =>
            region.name.toLowerCase() === String(item.region || '').toLowerCase(),
          );
          setForm({
            slug: item.slug || '',
            title: item.title || '',
            subtitle: item.subtitle || '',
            discoverCategory: item.category ? item.category.toUpperCase() : 'EXPERIENCE',
            shortDescription: item.shortDescription || '',
            longDescription: item.longDescription || '',
            description: item.longDescription || item.shortDescription || '',
            primaryImage: item.image || '',
            images: [],
            lat: item.coordinates?.lat?.toString() || '',
            lng: item.coordinates?.lng?.toString() || '',
            location: item.location || '',
            district: item.district || '',
            bestTime: item.bestTime || '',
            duration: item.duration || '',
            price: item.price || '',
            priceLevel: 'LOW',
            highlights: item.highlights || [],
            tips: item.tips || [],
            warnings: item.warnings || [],
            safety: item.safety || '',
            rating: item.rating?.toString() || '',
            highlighted: item.highlighted || false,
            published: item.status === 'PUBLISHED',
            spiceLevel: item.spiceLevel || '',
            eventMonth: item.month || '',
            eventDate: item.date || '',
            startDate: '',
            endDate: '',
            regionId: matchedRegion?.id || '',
            tagIds: (item.tags || []).map((t: any) => {
              if (typeof t === 'string') {
                const found = tgs.find((tag: any) => tag.name === t || tag.slug === t.toLowerCase().replace(/\s+/g, '-'));
                return found?.id;
              }
              return t.tag?.id || t.tagId || t.id;
            }).filter(Boolean),
            transportModes: sanitizeTransportModes(item.transportModes || []),
            transportTips: item.transportTips || item.transportOptions?.tips || [],
            gettingThere: item.gettingThere || '',
            recommendations: (item.recommendations || item.stayRecommendations || []).map((s: any) => ({
              kind: s.kind || 'RELATED_PLACE',
              name: s.name || '',
              type: s.type || 'OTHER',
              priceLevel: s.priceLevel || 'MEDIUM',
              distance: s.distance || '',
              notes: s.notes || '',
              lat: s.lat != null ? String(s.lat) : '',
              lng: s.lng != null ? String(s.lng) : '',
              location: s.location || '',
              district: s.district || '',
            })),
            nearbyPlaces: (item.nearbyPlaces || item.importantPlaces || []).map((place: any) => ({
              name: place.name || '',
              type: place.type || 'landmark',
              distance: place.distance || '',
              description: place.description || '',
              lat: place.lat != null ? String(place.lat) : '',
              lng: place.lng != null ? String(place.lng) : '',
            })),
          });
        } else {
          setForm({ ...EMPTY_FORM });
        }
      } catch (err: any) {
        setErrorMsg(err.message || 'Failed to load data');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, itemId]);

  // ── Handlers ─────────────────────────────────────────────────────────

  const updateField = useCallback((field: string, value: any) => setForm(prev => ({ ...prev, [field]: value })), []);

  const handleSave = async () => {
    if (!form.title.trim()) { setErrorMsg('Title is required'); setStep(0); return; }
    if (!form.discoverCategory) { setErrorMsg('Discover Category is required'); setStep(0); return; }
    if (!form.primaryImage.trim()) { setErrorMsg('Cover image or image URL is required'); setStep(0); return; }
    if (!form.shortDescription.trim()) { setErrorMsg('Short description is required'); setStep(0); return; }
    if (!form.longDescription.trim()) { setErrorMsg('Detailed description is required'); setStep(1); return; }
    if (!form.regionId) { setErrorMsg('Region is required'); setStep(0); return; }
    setSaving(true);
    setErrorMsg(null);
    try {
      const resolvedSlug = form.slug.trim() || slugify(form.title);
      const regionLabel = regions.find((region) => region.id === form.regionId)?.name;
      const normalizedTags = form.tagIds
        .map((id) => tags.find((tag) => tag.id === id)?.name)
        .filter((value): value is string => Boolean(value));
      const payload: any = {
        slug: resolvedSlug,
        title: form.title.trim(),
        category: form.discoverCategory,
        subtitle: form.subtitle || undefined,
        image: form.primaryImage.trim(),
        shortDescription: form.shortDescription.trim(),
        longDescription: form.longDescription.trim(),
        lat: toNumber(form.lat),
        lng: toNumber(form.lng),
        location: form.location || undefined,
        district: form.district || undefined,
        bestTime: form.bestTime || undefined,
        duration: form.duration || undefined,
        price: form.price || undefined,
        highlights: sanitizeStringArray(form.highlights),
        tips: sanitizeStringArray(form.tips),
        warnings: sanitizeStringArray(form.warnings),
        rating: toNumber(form.rating),
        highlighted: form.highlighted,
        status: form.published ? 'PUBLISHED' : 'DRAFT',
        regionLabel: regionLabel || undefined,
        tags: normalizedTags,
        transportModes: form.transportModes,
        transportTips: sanitizeStringArray(form.transportTips),
        gettingThere: form.gettingThere.trim() || undefined,
        safety: form.safety.trim() || undefined,
        recommendations: form.recommendations
          .map((item) => ({
            kind: item.kind,
            type: item.type,
            name: item.name.trim(),
            priceLevel: sanitizePriceLevel(item.priceLevel),
            distance: item.distance.trim() || undefined,
            notes: item.notes.trim() || undefined,
            lat: toNumber(item.lat),
            lng: toNumber(item.lng),
            location: item.location.trim() || undefined,
            district: item.district.trim() || undefined,
          }))
          .filter((item) => item.name),
        nearbyPlaces: form.nearbyPlaces
          .map((place) => ({
            name: place.name.trim(),
            type: place.type,
            distance: place.distance.trim() || undefined,
            description: place.description.trim() || undefined,
            lat: toNumber(place.lat),
            lng: toNumber(place.lng),
          }))
          .filter((place) => place.name),
      };

      if (group === 'cuisine') {
        payload.spiceLevel = sanitizeSpiceLevel(form.spiceLevel || '');
      }
      if (group === 'event') {
        payload.monthLabel = form.eventMonth || undefined;
        payload.dateLabel = form.eventDate || undefined;
      }

      if (isCreateMode) {
        await createDiscoverItem(payload);
      } else {
        await updateDiscoverItem(itemId!, payload);
      }
      onSaveSuccess();
      onClose();
    } catch (e: any) {
      setErrorMsg(e.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (file: File) => {
    try {
      setUploadingImage(true);
      const result = await uploadImage(file, 'piyoway/discover');
      setForm(prev => ({ ...prev, primaryImage: result.url }));
    } catch (err: any) {
      alert(err.message || 'Failed to upload image');
    } finally {
      setUploadingImage(false);
    }
  };

  const addToArray = (field: 'highlights' | 'tips' | 'warnings', value: string, setter: (v: string) => void) => {
    if (!value.trim()) return;
    setForm(prev => ({ ...prev, [field]: [...prev[field], value.trim()] }));
    setter('');
  };

  const removeFromArray = (field: 'highlights' | 'tips' | 'warnings', index: number) => {
    setForm(prev => ({ ...prev, [field]: prev[field].filter((_, i) => i !== index) }));
  };

  const addTransportTip = (value: string) => {
    if (!value.trim()) return;
    setForm(prev => ({
      ...prev,
      transportTips: [...prev.transportTips, value.trim()],
    }));
    setNewTransportTip('');
  };

  const removeTransportTip = (index: number) => {
    setForm(prev => ({
      ...prev,
      transportTips: prev.transportTips.filter((_, i) => i !== index),
    }));
  };

  const toggleTag = (tagId: string) => {
    setForm(prev => ({
      ...prev,
      tagIds: prev.tagIds.includes(tagId) ? prev.tagIds.filter(id => id !== tagId) : [...prev.tagIds, tagId],
    }));
  };

  const addRecommendation = () => {
    const nextIndex = form.recommendations.length;
    setSelectedCuisineLocationIndex(nextIndex);
    setExpandedRecommendationIndexes(prev => (prev.includes(nextIndex) ? prev : [...prev, nextIndex]));
    setForm(prev => ({
      ...prev,
      recommendations: [...prev.recommendations, {
        ...EMPTY_RECOMMENDATION,
        kind: recommendationKind,
        type: RECOMMENDATION_TYPES[group][0]?.value || 'OTHER',
      }],
    }));
  };
  const removeRecommendation = (i: number) => {
    setExpandedRecommendationIndexes(prev => prev.filter(index => index !== i).map(index => (index > i ? index - 1 : index)));
    setSelectedCuisineLocationIndex(prev => (prev > i ? prev - 1 : prev === i ? 0 : prev));
    setForm(prev => ({ ...prev, recommendations: prev.recommendations.filter((_, idx) => idx !== i) }));
  };
  const updateRecommendation = (i: number, field: string, value: string) => {
    setForm(prev => ({
      ...prev,
      recommendations: prev.recommendations.map((s, idx) => idx === i ? { ...s, [field]: value } : s),
    }));
  };
  const toggleRecommendationCard = (index: number) => {
    setExpandedRecommendationIndexes(prev => (
      prev.includes(index) ? prev.filter(item => item !== index) : [...prev, index]
    ));
  };

  const toggleTransportMode = (mode: TransportMode) => {
    setForm(prev => ({
      ...prev,
      transportModes: prev.transportModes.includes(mode)
        ? prev.transportModes.filter((item) => item !== mode)
        : [...prev.transportModes, mode],
    }));
  };

  const addPlace = () => setForm(prev => ({ ...prev, nearbyPlaces: [...prev.nearbyPlaces, { ...EMPTY_PLACE }] }));
  const removePlace = (i: number) => setForm(prev => ({ ...prev, nearbyPlaces: prev.nearbyPlaces.filter((_, idx) => idx !== i) }));
  const updatePlace = (i: number, field: string, value: string) => {
    setForm(prev => ({
      ...prev,
      nearbyPlaces: prev.nearbyPlaces.map((p, idx) => idx === i ? { ...p, [field]: value } : p),
    }));
  };

  if (typeof document === 'undefined') return null;

  // ── Reusable: Inline List Input ────────────────────────────────────

  const renderListInput = (
    items: string[],
    field: 'highlights' | 'tips' | 'warnings',
    inputValue: string,
    setInputValue: (v: string) => void,
    placeholder: string,
  ) => (
    <div className="space-y-1.5">
      {items.length > 0 && (
        <div className="space-y-1">
          {items.map((item, idx) => (
            <div key={idx} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-base-200/50 border border-base-300/30 group/item">
              <span className="text-[10px] font-bold text-base-content/25 w-4 shrink-0">{idx + 1}.</span>
              <span className="flex-1 text-sm text-base-content/70 truncate">{item}</span>
              <button type="button" onClick={() => removeFromArray(field, idx)} className="text-base-content/20 hover:text-red-500 transition-colors shrink-0 opacity-0 group-hover/item:opacity-100"><X className="w-3.5 h-3.5" /></button>
            </div>
          ))}
        </div>
      )}
      <div className="flex gap-2">
        <input type="text" className={inputClass} value={inputValue} onChange={e => setInputValue(e.target.value)} placeholder={placeholder}
          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addToArray(field, inputValue, setInputValue); } }}
        />
        <button type="button" onClick={() => addToArray(field, inputValue, setInputValue)}
          className="shrink-0 w-8 h-8 rounded-lg border border-base-300/50 bg-base-100 text-base-content/40 flex items-center justify-center hover:bg-primary hover:text-white hover:border-primary transition-all"
        ><Plus className="w-3.5 h-3.5" /></button>
      </div>
    </div>
  );

  // ══════════════════════════════════════════════════════════════════════
  // STEP 0: Basic Information
  // ══════════════════════════════════════════════════════════════════════

  const renderStep0 = () => (
    <div className="space-y-4">
      {/* Category */}
      <Section title="Category" defaultOpen>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
          {DISCOVER_CATEGORIES.map(c => {
            const selected = form.discoverCategory === c.value;
            return (
              <button type="button" key={c.value}
                onClick={() => updateField('discoverCategory', c.value)}
                className={`flex flex-col items-center text-center gap-1.5 px-3 py-3 rounded-lg border cursor-pointer transition-all ${
                  selected
                    ? 'bg-primary/5 border-primary/30'
                    : 'bg-base-100 border-base-300/40 hover:border-base-300'
                }`}
              >
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                  selected ? 'bg-primary border-primary' : 'border-base-300'
                }`}>
                  {selected && <Check className="w-3 h-3 text-white" />}
                </div>
                <span className={`text-xs font-semibold ${selected ? 'text-base-content' : 'text-base-content/60'}`}>
                  {c.label}
                </span>
                <span className="text-[9px] text-base-content/35 leading-tight">{c.desc}</span>
              </button>
            );
          })}
        </div>
      </Section>

      {/* Cover Image */}
      <Section title="Cover Image" defaultOpen>
        {form.primaryImage ? (
          <div className="relative h-40 rounded-xl overflow-hidden border border-black/[0.06]">
            <Image src={form.primaryImage} alt="Preview" fill sizes="(max-width: 768px) 100vw, 600px" className="object-cover" />
            <button type="button" className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition-colors" onClick={() => updateField('primaryImage', '')}>
              <X className="w-3.5 h-3.5" />
            </button>
            <label className={`absolute bottom-2 right-2 flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/25 bg-slate-900/80 text-white shadow-md backdrop-blur-sm text-xs font-semibold cursor-pointer hover:bg-slate-800/90 focus-within:outline-none focus-within:ring-2 focus-within:ring-primary/60 transition-all ${uploadingImage ? 'opacity-50 pointer-events-none' : ''}`}>
              {uploadingImage ? <span className="loading loading-spinner loading-xs" /> : <ImageIcon className="w-3.5 h-3.5" />}
              {uploadingImage ? 'Uploading...' : 'Change'}
              <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleImageUpload(f); e.target.value = ''; }} />
            </label>
          </div>
        ) : (
          <label className={`flex flex-col items-center justify-center gap-2 w-full h-28 rounded-xl border-2 border-dashed border-base-300/60 bg-base-100/50 cursor-pointer hover:border-primary/40 hover:bg-primary/5 focus-within:outline-none focus-within:ring-2 focus-within:ring-primary/20 transition-all ${uploadingImage ? 'opacity-50 pointer-events-none' : ''}`}>
            {uploadingImage ? (
              <><span className="loading loading-spinner loading-sm" /><span className="text-xs text-base-content/40">Uploading...</span></>
            ) : (
              <><ImageIcon className="w-6 h-6 text-base-content/20" /><span className="text-xs text-base-content/40 font-medium">Click to upload image</span></>
            )}
            <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleImageUpload(f); e.target.value = ''; }} />
          </label>
        )}
      </Section>

      {/* Title & Details */}
      <Section title="Title & Description" defaultOpen>
        <div className="space-y-3 pt-1">
          <div>
            <label className={labelClass}>Title *</label>
            <input type="text" className={inputClass} value={form.title} onChange={e => updateField('title', e.target.value)} placeholder="Enter title" />
          </div>
          <div>
            <label className={labelClass}>Subtitle</label>
            <input type="text" className={inputClass} value={form.subtitle} onChange={e => updateField('subtitle', e.target.value)} placeholder="e.g. The Sacred Rhythm of the Hills" />
          </div>
          <div>
            <label className={labelClass}>Short Description <span className="text-base-content/30 normal-case">({form.shortDescription.length}/200)</span></label>
            <textarea className={`${inputClass} resize-none`} rows={2} value={form.shortDescription} onChange={e => updateField('shortDescription', e.target.value)} maxLength={200} placeholder="Brief description shown on cards" />
          </div>
        </div>
      </Section>

      {/* Region & Settings */}
      <Section title="Region & Settings" defaultOpen>
        <div className="space-y-3 pt-1">
          <div>
            <label className={labelClass}>Region *</label>
            <select className={`${inputClass} cursor-pointer`} value={form.regionId} onChange={e => updateField('regionId', e.target.value)}>
              <option value="">Select region...</option>
              {regions.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-5">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input type="checkbox" className="checkbox checkbox-primary checkbox-xs rounded" checked={form.highlighted} onChange={e => updateField('highlighted', e.target.checked)} />
              <span className="text-xs text-base-content/60">Featured</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input type="checkbox" className="checkbox checkbox-xs rounded" checked={form.published} onChange={e => updateField('published', e.target.checked)} />
              <span className="text-xs text-base-content/60 flex items-center gap-1">
                {form.published ? <><Eye className="w-3 h-3" /> Published</> : <><EyeOff className="w-3 h-3" /> Draft</>}
              </span>
            </label>
          </div>
        </div>
      </Section>
    </div>
  );

  // ══════════════════════════════════════════════════════════════════════
  // STEP 1: Content Details
  // ══════════════════════════════════════════════════════════════════════

  const renderStep1 = () => (
    <div className="space-y-4">
      {/* Category-specific fields */}
      {group === 'cuisine' && (
        <Section title="Cuisine Details" defaultOpen>
          <div className="space-y-3 pt-1">
            <div>
              <label className={labelClass}>Spice Level</label>
              <div className="flex flex-wrap gap-1.5">
                {SPICE_LEVELS.map(s => (
                  <button key={s.value} type="button" onClick={() => updateField('spiceLevel', s.value)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${form.spiceLevel === s.value
                        ? 'bg-primary text-white border-primary'
                        : 'bg-base-100 text-base-content/50 border-base-300/50 hover:border-primary/30'
                      }`}
                  >{s.label}</button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Price</label>
                <input type="text" className={inputClass} value={form.price} onChange={e => updateField('price', e.target.value)} placeholder="e.g. LKR 500" />
              </div>
              <div>
                <label className={labelClass}>Rating</label>
                <input type="number" min="0" max="5" step="0.1" className={inputClass} value={form.rating} onChange={e => updateField('rating', e.target.value)} placeholder="0-5" />
              </div>
            </div>
          </div>
        </Section>
      )}

      {group === 'event' && (
        <Section title="Event Schedule" defaultOpen>
          <div className="space-y-3 pt-1">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Event Month</label>
                <input type="text" className={inputClass} value={form.eventMonth} onChange={e => updateField('eventMonth', e.target.value)} placeholder="e.g. July/August" />
              </div>
              <div>
                <label className={labelClass}>Event Date / Period</label>
                <input type="text" className={inputClass} value={form.eventDate} onChange={e => updateField('eventDate', e.target.value)} placeholder="e.g. Jul - Aug (10 nights)" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Price</label>
                <input type="text" className={inputClass} value={form.price} onChange={e => updateField('price', e.target.value)} placeholder="e.g. Free or LKR 2000" />
              </div>
              <div>
                <label className={labelClass}>Duration</label>
                <input type="text" className={inputClass} value={form.duration} onChange={e => updateField('duration', e.target.value)} placeholder="e.g. 10 Nights" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Start Date</label>
                <input type="date" className={inputClass} value={form.startDate} onChange={e => updateField('startDate', e.target.value)} />
              </div>
              <div>
                <label className={labelClass}>End Date</label>
                <input type="date" className={inputClass} value={form.endDate} onChange={e => updateField('endDate', e.target.value)} />
              </div>
            </div>
          </div>
        </Section>
      )}

      {(group === 'culture' || group === 'experience') && (
        <Section title="Timing & Pricing" defaultOpen>
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label className={labelClass}>Best Time to Visit</label>
              <input type="text" className={inputClass} value={form.bestTime} onChange={e => updateField('bestTime', e.target.value)} placeholder="e.g. Year Round" />
            </div>
            <div>
              <label className={labelClass}>Duration</label>
              <input type="text" className={inputClass} value={form.duration} onChange={e => updateField('duration', e.target.value)} placeholder="e.g. 2 Hours" />
            </div>
            <div>
              <label className={labelClass}>Price</label>
              <input type="text" className={inputClass} value={form.price} onChange={e => updateField('price', e.target.value)} placeholder="e.g. LKR 1500 or Free" />
            </div>
            <div>
              <label className={labelClass}>Rating</label>
              <input type="number" min="0" max="5" step="0.1" className={inputClass} value={form.rating} onChange={e => updateField('rating', e.target.value)} placeholder="0-5" />
            </div>
          </div>
        </Section>
      )}

      {/* Description */}
      <Section title="Detailed Description" defaultOpen>
        <div className="pt-1">
          <textarea className={`${inputClass} resize-none`} rows={4} value={form.longDescription} onChange={e => updateField('longDescription', e.target.value)}
            placeholder={group === 'cuisine' ? 'Describe the dish, its history, flavors...' : 'Full detailed description...'}
          />
        </div>
      </Section>

      {/* Highlights */}
      <Section title="Highlights" count={form.highlights.length}>
        <div className="pt-1">
          {renderListInput(form.highlights, 'highlights', newHighlight, setNewHighlight,
            group === 'cuisine' ? 'e.g. Stir-fried with spices...' : 'Add a highlight...'
          )}
        </div>
      </Section>

      {/* Tags */}
      <Section title="Tags" count={form.tagIds.length}>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {tags.map(t => {
            const selected = form.tagIds.includes(t.id);
            return (
              <button key={t.id} type="button" onClick={() => toggleTag(t.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all border ${
                  selected ? 'bg-primary/10 text-primary border-primary/20' : 'bg-base-100 text-base-content/40 border-base-300/40 hover:border-base-300'
                }`}
              >
                <div className={`w-3 h-3 rounded-sm border flex items-center justify-center shrink-0 transition-all ${
                  selected ? 'bg-primary border-primary' : 'border-base-300'
                }`}>
                  {selected && <Check className="w-2 h-2 text-white" />}
                </div>
                {t.name}
              </button>
            );
          })}
        </div>
      </Section>
    </div>
  );

  // ══════════════════════════════════════════════════════════════════════
  // STEP 2: Tips & Safety
  // ══════════════════════════════════════════════════════════════════════

  const renderStep2 = () => (
    <div className="space-y-4">
      <Section title={group === 'cuisine' ? 'Food Tips' : 'Traveler Tips'} defaultOpen count={form.tips.length}>
        <div className="pt-1">
          {renderListInput(form.tips, 'tips', newTip, setNewTip,
            group === 'cuisine' ? 'e.g. Ask for less chili...' : 'Add a tip...'
          )}
        </div>
      </Section>

      <Section title="Warnings" count={form.warnings.length}>
        <div className="pt-1">
          {renderListInput(form.warnings, 'warnings', newWarning, setNewWarning,
            group === 'cuisine' ? 'e.g. Very spicy for visitors...' : 'Add a warning...'
          )}
        </div>
      </Section>

      <Section title="Safety Information">
        <div className="pt-1">
          <textarea className={`${inputClass} resize-none`} rows={3} value={form.safety} onChange={e => updateField('safety', e.target.value)}
            placeholder={group === 'cuisine' ? 'Food hygiene tips for visitors...' : 'General safety information for visitors...'}
          />
        </div>
      </Section>
    </div>
  );

  // ══════════════════════════════════════════════════════════════════════
  // STEP 3: Location, Transport & Places
  // ══════════════════════════════════════════════════════════════════════

  const renderStep3 = () => (
    <div className="space-y-4">
      {group !== 'cuisine' && (
        <Section title="Map Location" defaultOpen>
          <div className="space-y-3 pt-1">
            <LocationPicker
              lat={form.lat || ''}
              lng={form.lng || ''}
              onLocationChange={(lat: string, lng: string, locationName?: string, district?: string) => {
                updateField('lat', lat);
                updateField('lng', lng);
                if (locationName) updateField('location', locationName);
                if (district) updateField('district', district);
              }}
            />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Location Name</label>
                <input type="text" className={inputClass} value={form.location} onChange={e => updateField('location', e.target.value)} placeholder="e.g. Kandy" />
              </div>
              <div>
                <label className={labelClass}>District</label>
                <select className={`${inputClass} cursor-pointer`} value={form.district} onChange={e => updateField('district', e.target.value)}>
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
                <input type="number" step="any" className={inputClass} value={form.lat} onChange={e => updateField('lat', e.target.value)} placeholder="e.g. 7.2906" />
              </div>
              <div>
                <label className={labelClass}>Longitude</label>
                <input type="number" step="any" className={inputClass} value={form.lng} onChange={e => updateField('lng', e.target.value)} placeholder="e.g. 80.6337" />
              </div>
            </div>
          </div>
        </Section>
      )}

      {group !== 'cuisine' && (
        <Section title="Transport Availability">
          <div className="space-y-3 pt-1">
            <div className="grid grid-cols-2 gap-2">
              {TRANSPORT_MODE_OPTIONS.map(t => {
                const active = form.transportModes.includes(t.key);
                return (
                  <label key={t.key} className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border cursor-pointer transition-all ${
                    active ? 'bg-green-50 border-green-200/50 dark:bg-green-500/5 dark:border-green-500/20' : 'bg-base-100 border-base-300/40'
                  }`}>
                    <div className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-all ${
                      active ? 'bg-green-500 border-green-500' : 'border-base-300'
                    }`}>
                      {active && <Check className="w-2.5 h-2.5 text-white" />}
                    </div>
                    <input type="checkbox" className="hidden"
                      checked={active}
                      onChange={() => toggleTransportMode(t.key)}
                    />
                    <t.icon className={`w-3.5 h-3.5 ${active ? 'text-green-600' : 'text-base-content/30'}`} />
                    <span className={`text-xs font-semibold ${active ? 'text-green-700 dark:text-green-400' : 'text-base-content/40'}`}>{t.label}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </Section>
      )}

      {group !== 'cuisine' && (
        <Section title="Transport Tips" count={form.transportTips.length}>
          <div className="space-y-1.5 pt-1">
            {form.transportTips.length > 0 && (
              <div className="space-y-1">
                {form.transportTips.map((tip, idx) => (
                  <div key={idx} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-base-200/50 border border-base-300/30 group/item">
                    <span className="text-[10px] font-bold text-base-content/25 w-4 shrink-0">{idx + 1}.</span>
                    <span className="flex-1 text-sm text-base-content/70 truncate">{tip}</span>
                    <button type="button" onClick={() => removeTransportTip(idx)} className="text-base-content/20 hover:text-red-500 shrink-0 opacity-0 group-hover/item:opacity-100 transition-colors"><X className="w-3.5 h-3.5" /></button>
                  </div>
                ))}
              </div>
            )}
            <div className="flex gap-2">
              <input type="text" className={inputClass} value={newTransportTip} onChange={e => setNewTransportTip(e.target.value)} placeholder="e.g. Train station is a short tuk-tuk ride away"
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTransportTip(newTransportTip); } }}
              />
              <button type="button" onClick={() => addTransportTip(newTransportTip)}
                className="shrink-0 w-8 h-8 rounded-lg border border-base-300/50 bg-base-100 text-base-content/40 flex items-center justify-center hover:bg-primary hover:text-white hover:border-primary transition-all"
              ><Plus className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        </Section>
      )}

      {(group === 'experience' || group === 'culture' || group === 'event') && (
        <Section title="Getting There">
          <div className="pt-1">
            <textarea className={`${inputClass} resize-none`} rows={2} value={form.gettingThere} onChange={e => updateField('gettingThere', e.target.value)} placeholder="How to reach this place from major cities..." />
          </div>
        </Section>
      )}

      <Section title={recommendationLabel} count={form.recommendations.length}>
        <div className="space-y-3 pt-1">
          {group === 'cuisine' && form.recommendations.length > 0 && (
            <div className="rounded-xl border border-primary/20 bg-gradient-to-br from-primary/[0.08] to-base-100 p-3.5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-primary/70">Cuisine Map Picker</p>
                  <p className="text-xs text-base-content/50 mt-1">
                    Select a place below, then drop or drag its marker on this shared map.
                  </p>
                </div>
                <div className="rounded-lg bg-base-100/90 border border-base-300/60 px-3 py-2 text-right shadow-sm">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-base-content/60">Editing</p>
                  <p className="text-sm font-semibold text-base-content">
                    {form.recommendations[selectedCuisineLocationIndex]?.name || `Place #${selectedCuisineLocationIndex + 1}`}
                  </p>
                </div>
              </div>
              <LocationPicker
                lat={form.recommendations[selectedCuisineLocationIndex]?.lat || ''}
                lng={form.recommendations[selectedCuisineLocationIndex]?.lng || ''}
                onLocationChange={(lat: string, lng: string, locationName?: string, district?: string) => {
                  updateRecommendation(selectedCuisineLocationIndex, 'lat', lat);
                  updateRecommendation(selectedCuisineLocationIndex, 'lng', lng);
                  if (locationName && !form.recommendations[selectedCuisineLocationIndex]?.location) {
                    updateRecommendation(selectedCuisineLocationIndex, 'location', locationName);
                  }
                  if (district && !form.recommendations[selectedCuisineLocationIndex]?.district) {
                    updateRecommendation(selectedCuisineLocationIndex, 'district', district);
                  }
                }}
              />
            </div>
          )}

          {form.recommendations.map((rec, i) => (
            <div key={i} className="space-y-1">
              <div className={`border rounded-xl bg-base-200/30 transition-all ${
                group === 'cuisine' && selectedCuisineLocationIndex === i
                  ? 'border-primary/30 shadow-sm'
                  : 'border-base-300/40'
              }`}>
                <div className="flex items-center gap-2 px-3 py-3">
                  <button
                    type="button"
                    onClick={() => toggleRecommendationCard(i)}
                    className="shrink-0 rounded-md p-1 text-base-content/35 hover:bg-base-100 hover:text-base-content/60 transition-colors"
                    aria-label={expandedRecommendationIndexes.includes(i) ? 'Collapse item' : 'Expand item'}
                  >
                    <ChevronDown className={`w-4 h-4 transition-transform ${expandedRecommendationIndexes.includes(i) ? 'rotate-180' : ''}`} />
                  </button>
                  {group === 'cuisine' && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCuisineLocationIndex(i);
                        if (!expandedRecommendationIndexes.includes(i)) toggleRecommendationCard(i);
                      }}
                      className={`shrink-0 flex items-center gap-1.5 px-2 py-1 rounded-lg border text-[10px] font-bold uppercase tracking-wide transition-all ${
                        selectedCuisineLocationIndex === i
                          ? 'bg-primary text-white border-primary'
                          : 'bg-base-100 text-base-content/70 border-base-300/60 hover:border-primary/30'
                      }`}
                    >
                      <MapPin className="w-3 h-3" />
                      {selectedCuisineLocationIndex === i ? 'Active Pin' : 'Edit Pin'}
                    </button>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-bold text-base-content/30 uppercase">{recommendationItemLabel} #{i + 1}</span>
                      <span className="text-sm font-semibold text-base-content truncate">{rec.name || `Untitled ${recommendationItemLabel}`}</span>
                      <span className="inline-flex items-center px-2 py-0.5 bg-base-100 text-base-content/70 text-[10px] font-bold uppercase rounded-md border border-base-300/60">{rec.type.replace(/_/g, ' ')}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-3 flex-wrap text-[11px] text-base-content/40">
                      {(rec.location || rec.district) && <span>{rec.location || 'Location'}{rec.district ? `, ${rec.district}` : ''}</span>}
                      {rec.lat && rec.lng && <span className="font-mono">{rec.lat}, {rec.lng}</span>}
                    </div>
                  </div>
                  <button type="button" onClick={() => removeRecommendation(i)} className="shrink-0 text-base-content/25 hover:text-red-500 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>

                {expandedRecommendationIndexes.includes(i) && (
                  <div className="border-t border-base-300/30 px-3 pb-3 pt-2 space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <input type="text" className={inputClass} value={rec.name} onChange={e => updateRecommendation(i, 'name', e.target.value)} placeholder="Name" />
                      <select className={`${inputClass} cursor-pointer`} value={rec.type} onChange={e => updateRecommendation(i, 'type', e.target.value)}>
                        {RECOMMENDATION_TYPES[group].map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                      </select>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <select className={`${inputClass} cursor-pointer`} value={rec.priceLevel} onChange={e => updateRecommendation(i, 'priceLevel', e.target.value)}>
                        {PRICE_RANGES.map(p => <option key={p} value={p}>{p}</option>)}
                      </select>
                      <input type="text" className={inputClass} value={rec.distance} onChange={e => updateRecommendation(i, 'distance', e.target.value)} placeholder="Distance" />
                      <input type="text" className={inputClass} value={rec.notes} onChange={e => updateRecommendation(i, 'notes', e.target.value)} placeholder="Notes" />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input type="text" className={inputClass} value={rec.location} onChange={e => updateRecommendation(i, 'location', e.target.value)} placeholder="Location label" />
                      <input type="text" className={inputClass} value={rec.district} onChange={e => updateRecommendation(i, 'district', e.target.value)} placeholder="District" />
                    </div>
                    {group === 'cuisine' ? (
                      <div className="rounded-lg border border-dashed border-primary/20 bg-primary/[0.03] px-3 py-2 text-[11px] text-base-content/55">
                        Use the shared cuisine map above to place or adjust this location pin.
                      </div>
                    ) : (
                      <MiniLocationPicker
                        lat={rec.lat}
                        lng={rec.lng}
                        label={`${rec.name || recommendationItemLabel} location`}
                        onLocationChange={(lat, lng, locationName, district) => {
                          updateRecommendation(i, 'lat', lat);
                          updateRecommendation(i, 'lng', lng);
                          if (locationName && !rec.location) updateRecommendation(i, 'location', locationName);
                          if (district && !rec.district) updateRecommendation(i, 'district', district);
                        }}
                      />
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}

          {form.recommendations.length === 0 && (
            <div className="text-center py-4 text-base-content/25 text-xs border border-dashed border-base-300/40 rounded-lg">
              No {recommendationLabel.toLowerCase()} added yet
            </div>
          )}

          <button type="button" onClick={addRecommendation}
            className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg border border-dashed border-base-300/50 text-xs font-semibold text-base-content/40 hover:text-primary hover:border-primary/30 transition-all"
          ><Plus className="w-3.5 h-3.5" /> Add {recommendationItemLabel}</button>
        </div>
      </Section>

      {group !== 'cuisine' && (
        <Section title="Important Places Nearby" count={form.nearbyPlaces.length}>
        <div className="space-y-3 pt-1">
          {form.nearbyPlaces.map((place, i) => (
            <div key={i} className="border border-base-300/40 rounded-lg p-3 space-y-2 bg-base-200/30">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-base-content/30 uppercase">Place #{i + 1}</span>
                <button type="button" onClick={() => removePlace(i)} className="text-base-content/25 hover:text-red-500 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input type="text" className={inputClass} value={place.name} onChange={e => updatePlace(i, 'name', e.target.value)} placeholder="Place name" />
                <select className={`${inputClass} cursor-pointer`} value={place.type} onChange={e => updatePlace(i, 'type', e.target.value)}>
                  {PLACE_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input type="text" className={inputClass} value={place.distance} onChange={e => updatePlace(i, 'distance', e.target.value)} placeholder="Distance" />
                <input type="text" className={inputClass} value={place.description} onChange={e => updatePlace(i, 'description', e.target.value)} placeholder="Brief description" />
              </div>
              <MiniLocationPicker
                lat={place.lat}
                lng={place.lng}
                label={`${place.name || `Place #${i + 1}`} location`}
                onLocationChange={(lat, lng, locationName, district) => {
                  updatePlace(i, 'lat', lat);
                  updatePlace(i, 'lng', lng);
                  if (locationName && !place.name) updatePlace(i, 'name', locationName);
                }}
              />
            </div>
          ))}

          {form.nearbyPlaces.length === 0 && (
            <div className="text-center py-4 text-base-content/25 text-xs border border-dashed border-base-300/40 rounded-lg">
              No important places added yet
            </div>
          )}

          <button type="button" onClick={addPlace}
            className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg border border-dashed border-base-300/50 text-xs font-semibold text-base-content/40 hover:text-primary hover:border-primary/30 transition-all"
          ><Plus className="w-3.5 h-3.5" /> Add Place</button>
        </div>
        </Section>
      )}
    </div>
  );

  // ── Step Router ──────────────────────────────────────────────────────

  const renderCurrentStep = () => {
    switch (step) {
      case 0: return renderStep0();
      case 1: return renderStep1();
      case 2: return renderStep2();
      case 3: return renderStep3();
      default: return null;
    }
  };

  // ── Modal Shell ──────────────────────────────────────────────────────

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          onClick={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', duration: 0.4, bounce: 0.15 }}
            className="relative w-full max-w-2xl bg-base-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
            style={{ height: '82vh', maxHeight: '82vh' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-3.5 bg-base-100 border-b border-base-300/40 shrink-0">
              <div>
                <h2 className="text-sm font-bold text-base-content">
                  {isCreateMode ? 'Add New Discovery' : 'Edit Discovery'}
                </h2>
                <p className="text-[10px] text-base-content/40 mt-0.5">
                  Step {step + 1} of {STEPS.length}
                </p>
              </div>
              <button onClick={onClose} className="w-7 h-7 rounded-lg bg-base-200/80 flex items-center justify-center hover:bg-base-300 transition-colors">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Step Navigation */}
            <div className="px-6 py-2.5 bg-base-100/80 border-b border-base-300/30 shrink-0">
              <div className="flex gap-0.5">
                {STEPS.map((s, i) => {
                  const isDone = i < step;
                  const isActive = i === step;
                  return (
                    <button
                      key={s.id}
                      onClick={() => setStep(i)}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-md text-[11px] font-bold transition-all ${
                        isActive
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
              {/* Progress bar */}
              <div className="h-0.5 bg-base-300/30 rounded-full mt-1.5 overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-300"
                  style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
                />
              </div>
            </div>

            {/* Error */}
            {errorMsg && (
              <div className="mx-6 mt-3 px-3 py-2 rounded-lg bg-red-50 dark:bg-red-500/10 border border-red-200/50 dark:border-red-500/20 flex items-center gap-2 shrink-0">
                <AlertTriangle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                <span className="text-xs text-red-600 dark:text-red-400">{errorMsg}</span>
                <button onClick={() => setErrorMsg(null)} className="ml-auto text-red-400 hover:text-red-600"><X className="w-3 h-3" /></button>
              </div>
            )}

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 min-h-0">
              {loading ? (
                <div className="flex items-center justify-center py-20">
                  <span className="loading loading-spinner loading-md text-primary" />
                </div>
              ) : (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${step}-${group}`}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.15 }}
                  >
                    {renderCurrentStep()}
                  </motion.div>
                </AnimatePresence>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between gap-3 px-6 py-3.5 bg-base-100 border-t border-base-300/40 shrink-0">
              <button
                onClick={() => setStep(Math.max(0, step - 1))}
                disabled={step === 0}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-base-content/50 hover:bg-base-200 transition-all disabled:opacity-30"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Back
              </button>

              <div className="flex items-center gap-2">
                {step < STEPS.length - 1 ? (
                  <button
                    onClick={() => setStep(step + 1)}
                    className="flex items-center gap-1 px-4 py-1.5 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-primary/90 transition-all"
                  >
                    Next <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-primary/90 transition-all disabled:opacity-50"
                  >
                    {saving ? <span className="loading loading-spinner loading-xs" /> : <Check className="w-3.5 h-3.5" />}
                    {isCreateMode ? 'Create' : 'Save Changes'}
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
