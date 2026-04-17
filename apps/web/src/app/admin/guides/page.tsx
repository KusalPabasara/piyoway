'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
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
import {
  createAdminDiscoverItem,
  deleteAdminDiscoverItem,
  getAdminDiscoverItems,
  setAdminDiscoverItemStatus,
  updateAdminDiscoverItem,
} from '../../../services/discover.service';
import { ImageWithFallback } from '../../../components/common/ImageWithFallback';

type GuideStatus = 'DRAFT' | 'PUBLISHED';
type ApplicationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
type RequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED' | 'RESOLVED';
type RequestType = 'PROFILE_UPDATE' | 'UNSIGN' | 'SUPPORT';
type ServiceApplicationCategory = 'guides' | 'transport' | 'hotels' | 'restaurants';
type AdminCreateType = ServiceApplicationCategory;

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

interface RestaurantAdminItem {
  id: string;
  title: string;
  slug: string;
  region?: string;
  location?: string;
  tags: string[];
  price?: string;
  rating?: number;
  image?: string;
  shortDescription?: string;
  longDescription?: string;
  status?: GuideStatus;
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

interface AdminGuidesSnapshot {
  guides: GuideItem[];
  restaurants: RestaurantAdminItem[];
  applications: GuideApplication[];
  requests: GuideRequestItem[];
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

const parseTaggedValue = (values: string[] | undefined, prefix: string) =>
  (values || []).find((value) => value.startsWith(prefix))?.slice(prefix.length).trim();

const parseApplicationType = (app: GuideApplication): AdminCreateType => {
  if (app.specializationAreas?.some((value) => value.includes('SERVICE_TYPE:TRANSPORT'))) return 'transport';
  if (app.specializationAreas?.some((value) => value.includes('SERVICE_TYPE:HOTELS'))) return 'hotels';
  if (app.specializationAreas?.some((value) => value.includes('SERVICE_TYPE:RESTAURANTS'))) return 'restaurants';
  return 'guides';
};

const parseBioField = (bio: string | undefined, prefix: string) =>
  (bio || '')
    .split('\n')
    .find((line) => line.startsWith(prefix))
    ?.slice(prefix.length)
    .trim();

const parsePrice = (price?: string) => {
  if (!price) {
    return { amount: '', currency: 'USD', unit: 'day' };
  }

  const amount = price.match(/[\d.]+/)?.[0] || '';
  const currency = price.match(/[A-Za-z]{3}/)?.[0]?.toUpperCase() || 'USD';
  const unit = price.match(/\/(day|hour|tour)/i)?.[1]?.toLowerCase() || 'day';
  return { amount, currency, unit };
};

export default function AdminGuidesPage() {
  const [guides, setGuides] = useState<GuideItem[]>([]);
  const [restaurants, setRestaurants] = useState<RestaurantAdminItem[]>([]);
  const [applications, setApplications] = useState<GuideApplication[]>([]);
  const [requests, setRequests] = useState<GuideRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [createType, setCreateType] = useState<AdminCreateType>('guides');
  const [form, setForm] = useState<GuideForm>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const cacheRef = useRef<Partial<Record<AdminCreateType, AdminGuidesSnapshot>>>({});

  const applySnapshot = (snapshot: AdminGuidesSnapshot) => {
    setGuides(snapshot.guides);
    setRestaurants(snapshot.restaurants);
    setApplications(snapshot.applications);
    setRequests(snapshot.requests);
  };

  const load = useCallback(async (force = false) => {
    if (!force) {
      const cached = cacheRef.current[createType];
      if (cached) {
        applySnapshot(cached);
        setLoading(false);
        setError('');
        return;
      }
    }

    setLoading(true);
    setError('');
    try {
      const listingType = createType === 'guides' ? 'GUIDE' : createType === 'hotels' ? 'HOTEL' : createType === 'transport' ? 'RENTAL' : undefined;
      const serviceTypeFilter = createType === 'guides' ? 'GUIDES' : createType === 'transport' ? 'TRANSPORT' : createType === 'hotels' ? 'HOTELS' : 'RESTAURANTS';

      const [guideData, applicationData, requestData, discoverData] = await Promise.all([
        listingType ? getAdminGuides(1, 50, undefined, undefined, listingType) : Promise.resolve({ items: [] }),
        getGuideApplications(1, 50, 'PENDING', serviceTypeFilter),
        createType === 'guides' ? getGuideRequests(1, 50, undefined, 'PENDING') : Promise.resolve({ items: [] }),
        createType === 'restaurants' ? getAdminDiscoverItems('CUISINE') : Promise.resolve({ items: [] }),
      ]);

      const snapshot: AdminGuidesSnapshot = {
        guides: guideData.items || [],
        applications: applicationData.items || [],
        requests: requestData.items || [],
        restaurants:
        ((discoverData as any).items || []).map((item: any) => ({
          id: item.id,
          title: item.title,
          slug: item.slug,
          region: item.region,
          location: item.location,
          tags: item.tags || [],
          price: item.price,
          rating: item.rating,
          image: item.image,
          shortDescription: item.shortDescription,
          longDescription: item.longDescription,
          status: (item.status || 'PUBLISHED') as GuideStatus,
        })),
      };

      cacheRef.current[createType] = snapshot;
      applySnapshot(snapshot);
    } catch (e: any) {
      setError(e.message || 'Failed to load guide admin data');
    } finally {
      setLoading(false);
    }
  }, [createType]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      load();
    }, 220);

    return () => {
      window.clearTimeout(timer);
    };
  }, [load]);

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  const toPayload = () => ({
    listingType: createType === 'guides' ? 'GUIDE' : createType === 'hotels' ? 'HOTEL' : 'RENTAL',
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

  const toRestaurantPayload = () => ({
    slug: form.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, ''),
    category: 'CUISINE' as const,
    title: form.name.trim(),
    image: form.image.trim() || '/images/foods/default_food.webp',
    shortDescription: form.bio.trim() || form.description.trim(),
    longDescription: form.description.trim(),
    tags: form.specializationAreas.split(',').map((x) => x.trim()).filter(Boolean),
    regionLabel: form.regionSlug.trim() || 'galle',
    location: form.workingAreas.split(',').map((x) => x.trim()).filter(Boolean).join(', '),
    price: `${form.pricingCurrency.trim() || 'USD'} ${Number(form.pricingAmount)}/${form.pricingUnit.trim() || 'day'}`,
    rating: form.rating ? Number(form.rating) : undefined,
    status: form.status,
  });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (createType === 'restaurants') {
        if (editingId) {
          await updateAdminDiscoverItem(editingId, toRestaurantPayload());
        } else {
          await createAdminDiscoverItem(toRestaurantPayload());
        }
      } else {
        if (editingId) {
          await updateAdminGuide(editingId, toPayload());
        } else {
          await createAdminGuide(toPayload());
        }
      }
      delete cacheRef.current[createType];
      resetForm();
      await load(true);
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

  const onEditRestaurant = (item: RestaurantAdminItem) => {
    const parsedPrice = parsePrice(item.price);
    setEditingId(item.id);
    setForm((prev) => ({
      ...prev,
      name: item.title,
      description: item.longDescription || item.shortDescription || '',
      regionSlug: item.region || 'galle',
      specializationAreas: (item.tags || []).join(', '),
      workingAreas: item.location || item.region || 'Galle',
      rating: typeof item.rating === 'number' ? String(item.rating) : prev.rating,
      pricingAmount: parsedPrice.amount || prev.pricingAmount,
      pricingCurrency: parsedPrice.currency || prev.pricingCurrency,
      pricingUnit: parsedPrice.unit || prev.pricingUnit,
      pricingRange: item.price || prev.pricingRange,
      image: item.image || prev.image,
      bio: item.shortDescription || prev.bio,
      status: (item.status || 'PUBLISHED') as GuideStatus,
    }));
  };

  const onTogglePublish = async (guide: GuideItem) => {
    const nextStatus: GuideStatus = guide.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    try {
      await setAdminGuideStatus(guide.id, nextStatus);
      delete cacheRef.current[createType];
      await load(true);
    } catch (err: any) {
      setError(err.message || 'Failed to update status');
    }
  };

  const onToggleRestaurantStatus = async (item: RestaurantAdminItem) => {
    const nextStatus: GuideStatus = item.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    try {
      await setAdminDiscoverItemStatus(item.id, nextStatus);
      delete cacheRef.current[createType];
      await load(true);
    } catch (err: any) {
      setError(err.message || 'Failed to update status');
    }
  };

  const onDelete = async (id: string) => {
    if (!confirm('Delete this guide?')) return;
    try {
      await deleteAdminGuide(id);
      delete cacheRef.current[createType];
      await load(true);
    } catch (err: any) {
      setError(err.message || 'Failed to delete guide');
    }
  };

  const onDeleteRestaurant = async (id: string) => {
    if (!confirm('Delete this restaurant item?')) return;
    try {
      await deleteAdminDiscoverItem(id);
      delete cacheRef.current[createType];
      await load(true);
    } catch (err: any) {
      setError(err.message || 'Failed to delete item');
    }
  };

  const reviewApplicationItem = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    const adminNotes = prompt(`Optional notes for ${status.toLowerCase()} decision:`) || undefined;
    setReviewingId(id);
    try {
      await reviewGuideApplication(id, status, adminNotes);
      delete cacheRef.current[createType];
      await load(true);
    } catch (err: any) {
      setError(err.message || 'Failed to review application');
    } finally {
      setReviewingId(null);
    }
  };

  const applyApplicationToForm = (app: GuideApplication) => {
    const targetType = parseApplicationType(app);
    const businessName = parseTaggedValue(app.specializationAreas, 'BUSINESS:');
    const details = parseBioField(app.bio, 'DETAILS:');

    setCreateType(targetType);
    setEditingId(null);
    setForm((prev) => ({
      ...prev,
      name: businessName || app.fullName,
      description: details || app.bio || prev.description,
      regionSlug: app.workingAreas?.[0] || app.coverageArea?.[0] || prev.regionSlug,
      languages: app.languages?.join(', ') || prev.languages,
      specializationAreas: app.specializationAreas?.filter((value) => !value.startsWith('SERVICE_TYPE:') && !value.startsWith('BUSINESS:')).join(', ') || prev.specializationAreas,
      workingAreas: app.workingAreas?.join(', ') || app.coverageArea?.join(', ') || prev.workingAreas,
      email: app.email || prev.email,
      phone: app.phone || prev.phone,
      whatsapp: app.whatsapp || prev.whatsapp,
      contactPreference: app.preferredContact || prev.contactPreference,
      bio: app.bio || prev.bio,
      pricingAmount: app.pricingAmount ? String(app.pricingAmount) : prev.pricingAmount,
      pricingCurrency: app.pricingCurrency || prev.pricingCurrency,
      pricingUnit: app.pricingUnit || prev.pricingUnit,
      pricingRange: app.pricingInfo || prev.pricingRange,
      image: app.profileImage || prev.image,
      status: 'DRAFT',
    }));
  };

  const reviewRequestItem = async (id: string, status: RequestStatus) => {
    const adminNotes = prompt(`Optional notes for ${status.toLowerCase()} decision:`) || undefined;
    setReviewingId(id);
    try {
      await reviewGuideRequest(id, status, adminNotes);
      delete cacheRef.current[createType];
      await load(true);
    } catch (err: any) {
      setError(err.message || 'Failed to review guide request');
    } finally {
      setReviewingId(null);
    }
  };

  const createLabel = createType === 'guides' ? 'Guide' : createType === 'transport' ? 'Transport Service' : createType === 'hotels' ? 'Hotel' : 'Restaurant';
  const applicationTitle = createType === 'guides' ? 'Guide applications' : `${createLabel} applications`;
  const requestsTitle = createType === 'guides' ? 'Pending guide requests' : `Pending ${createLabel.toLowerCase()} requests`;
  const requestsDescription = createType === 'guides'
    ? 'Profile changes, offboarding, and support issues from guides.'
    : `No ${createLabel.toLowerCase()} request workflow is configured yet.`;
  const showGuideSpecificFields = createType === 'guides';

  return (
    <div className="space-y-6 admin-guides-page">
      <div>
        <h1 className="text-2xl font-display font-bold text-base-content">Your Services Management</h1>
        <p className="mt-1 text-sm text-base-content/50">Guide listings and incoming service applications from Guides, Transport, Hotels, and Restaurants.</p>
        <div className="mt-4 inline-flex rounded-xl border border-base-300 bg-base-100 p-1 gap-1">
          {([
            { key: 'guides' as const, label: 'Guides' },
            { key: 'transport' as const, label: 'Transport' },
            { key: 'hotels' as const, label: 'Hotels' },
            { key: 'restaurants' as const, label: 'Restaurants' },
          ]).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setCreateType(item.key);
                setEditingId(null);
                setForm(EMPTY_FORM);
                setError('');
              }}
              className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${createType === item.key ? 'bg-primary text-primary-content' : 'text-base-content/70 hover:bg-base-200'}`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="rounded-xl border border-error/30 bg-error/10 px-4 py-3 text-sm text-error">{error}</div>}

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <form onSubmit={onSubmit} className="admin-guides-form guides-surface-panel grid gap-4 rounded-2xl border border-black/[0.06] bg-white p-5 shadow-soft md:grid-cols-2">
          <div className="md:col-span-2 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-base-content">{editingId ? `Edit ${createLabel}` : `Create ${createLabel}`}</h2>
              <p className="text-sm text-base-content/50">Pricing is required. Fields adapt based on the selected service type.</p>
            </div>
          </div>
          <input className="input input-bordered w-full" placeholder={`${createLabel} name`} value={form.name} onChange={(e) => setForm((v) => ({ ...v, name: e.target.value }))} required />
          <input className="input input-bordered w-full" placeholder="Region slug (galle)" value={form.regionSlug} onChange={(e) => setForm((v) => ({ ...v, regionSlug: e.target.value }))} />

          {showGuideSpecificFields && (
            <>
              <input className="input input-bordered w-full" placeholder="Languages (comma separated)" value={form.languages} onChange={(e) => setForm((v) => ({ ...v, languages: e.target.value }))} required />
              <input className="input input-bordered w-full" placeholder="Primary specialization label" value={form.specialization} onChange={(e) => setForm((v) => ({ ...v, specialization: e.target.value }))} />
            </>
          )}

          <input className="input input-bordered w-full" placeholder={showGuideSpecificFields ? 'Specialization areas (comma separated)' : 'Tags / Categories (comma separated)'} value={form.specializationAreas} onChange={(e) => setForm((v) => ({ ...v, specializationAreas: e.target.value }))} />
          <input className="input input-bordered w-full" placeholder="Working areas (comma separated)" value={form.workingAreas} onChange={(e) => setForm((v) => ({ ...v, workingAreas: e.target.value }))} />

          {showGuideSpecificFields ? (
            <>
              <label className="label cursor-pointer justify-start gap-3 rounded-xl border border-base-300 px-4">
                <input type="checkbox" className="checkbox checkbox-primary" checked={form.islandWide} onChange={(e) => setForm((v) => ({ ...v, islandWide: e.target.checked }))} />
                <span className="label-text">Island-wide</span>
              </label>
              <input className="input input-bordered w-full" placeholder="Experience start year" type="number" min="1980" max={new Date().getFullYear()} value={form.experienceStartYear} onChange={(e) => setForm((v) => ({ ...v, experienceStartYear: e.target.value }))} />
            </>
          ) : (
            <>
              <input className="input input-bordered w-full" placeholder="Availability (Daily/Weekend/etc.)" value={form.contactPreference} onChange={(e) => setForm((v) => ({ ...v, contactPreference: e.target.value }))} />
              <input className="input input-bordered w-full" placeholder="Service support number" value={form.contact} onChange={(e) => setForm((v) => ({ ...v, contact: e.target.value }))} />
            </>
          )}

          <input className="input input-bordered w-full" placeholder="Rating (0-5)" type="number" min="0" max="5" step="0.1" value={form.rating} onChange={(e) => setForm((v) => ({ ...v, rating: e.target.value }))} />
          <input className="input input-bordered w-full" placeholder="Email" value={form.email} onChange={(e) => setForm((v) => ({ ...v, email: e.target.value }))} />
          <input className="input input-bordered w-full" placeholder="Phone" value={form.phone} onChange={(e) => setForm((v) => ({ ...v, phone: e.target.value }))} />
          <input className="input input-bordered w-full" placeholder="WhatsApp" value={form.whatsapp} onChange={(e) => setForm((v) => ({ ...v, whatsapp: e.target.value }))} />
          <select className="select select-bordered w-full" value={showGuideSpecificFields ? form.contactPreference : 'whatsapp'} onChange={(e) => setForm((v) => ({ ...v, contactPreference: e.target.value }))}>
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
          <textarea className="textarea textarea-bordered md:col-span-2" rows={4} placeholder={`${createLabel} description`} value={form.description} onChange={(e) => setForm((v) => ({ ...v, description: e.target.value }))} required />
          <select className="select select-bordered" value={form.status} onChange={(e) => setForm((v) => ({ ...v, status: e.target.value as GuideStatus }))}>
            <option value="DRAFT">DRAFT</option>
            <option value="PUBLISHED">PUBLISHED</option>
          </select>
          <div className="flex items-center gap-2 md:justify-end">
            {editingId && <button type="button" className="btn btn-ghost" onClick={resetForm}>Cancel Edit</button>}
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : editingId ? `Update ${createLabel}` : `Create ${createLabel}`}</button>
          </div>
        </form>

        <div className="space-y-6">
          <section className="admin-guides-panel guides-surface-panel rounded-2xl border border-black/[0.06] bg-white p-5 shadow-soft">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-base-content">Pending applications</h2>
                <p className="text-sm text-base-content/50">{applicationTitle} filtered by selected create type.</p>
              </div>
              <span className="badge badge-warning">{applications.length}</span>
            </div>
            {loading ? (
              <div className="flex justify-center py-6"><span className="loading loading-spinner loading-md" /></div>
            ) : applications.length === 0 ? (
              <p className="text-sm text-base-content/50">No pending applications.</p>
            ) : (
              <div className="space-y-2">
                {applications.map((app) => {
                  const business = parseTaggedValue(app.specializationAreas, 'BUSINESS:');
                  return (
                    <div key={app.id} className="admin-guides-request-item guides-request-item rounded-xl border border-base-200 p-3">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className="relative h-10 w-10 overflow-hidden rounded-full border border-base-300 bg-base-200">
                            {app.profileImage ? (
                              <ImageWithFallback src={app.profileImage} alt={business || app.fullName} className="h-full w-full object-cover" />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-base-content/50">IMG</div>
                            )}
                          </div>
                          <div>
                            <h4 className="font-semibold text-base-content">{business || app.fullName}</h4>
                            <p className="text-xs text-base-content/60">{app.fullName} • {app.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button className="btn btn-xs" onClick={() => applyApplicationToForm(app)}>Use in form</button>
                          <span className={`badge ${badgeClass(app.status)}`}>{app.status}</span>
                        </div>
                      </div>

                      <div className="mt-2 space-y-1 text-xs text-base-content/75">
                        <p><span className="font-medium">Areas:</span> {app.workingAreas?.join(', ') || app.coverageArea.join(', ') || '-'}</p>
                        <p><span className="font-medium">Price:</span> {app.pricingCurrency || 'USD'} {app.pricingAmount} per {app.pricingUnit || 'day'}</p>
                      </div>

                      <div className="mt-3 flex gap-2">
                        <button className="btn btn-xs btn-success" disabled={reviewingId === app.id} onClick={() => reviewApplicationItem(app.id, 'APPROVED')}>Approve</button>
                        <button className="btn btn-xs btn-error" disabled={reviewingId === app.id} onClick={() => reviewApplicationItem(app.id, 'REJECTED')}>Reject</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="admin-guides-panel guides-surface-panel rounded-2xl border border-black/[0.06] bg-white p-5 shadow-soft">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-base-content">{requestsTitle}</h2>
                <p className="text-sm text-base-content/50">{requestsDescription}</p>
              </div>
              <span className="badge badge-warning">{requests.length}</span>
            </div>
            <div className="space-y-3">
              {loading ? (
                <div className="flex justify-center py-6"><span className="loading loading-spinner loading-md" /></div>
              ) : requests.length === 0 ? (
                <p className="text-sm text-base-content/50">No pending {createLabel.toLowerCase()} requests.</p>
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
          <h2 className="text-lg font-semibold text-base-content">Published and draft {createLabel.toLowerCase()} items</h2>
          <p className="text-sm text-base-content/50">Active {createLabel.toLowerCase()} records with edit, publish, and delete actions.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="table w-full">
            <thead>
              <tr>
                <th>Name</th>
                <th>Region</th>
                <th>Status</th>
                <th>{createType === 'guides' ? 'Languages' : 'Category'}</th>
                <th>Pricing</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="py-10 text-center"><span className="loading loading-spinner loading-md" /></td></tr>
              ) : createType === 'restaurants' ? (
                restaurants.length === 0 ? (
                  <tr><td colSpan={6} className="py-8 text-center text-base-content/50">No restaurant items found</td></tr>
                ) : restaurants.map((item) => (
                  <tr key={item.id} className="admin-guides-row">
                    <td>
                      <div className="font-semibold">{item.title}</div>
                      <div className="line-clamp-1 text-xs text-base-content/50">{item.slug}</div>
                    </td>
                    <td>{item.region || '-'}</td>
                    <td><span className={`badge ${badgeClass(item.status || 'DRAFT')}`}>{item.status || 'DRAFT'}</span></td>
                    <td className="text-sm">CUISINE</td>
                    <td>{item.price || '-'}</td>
                    <td className="space-x-2 text-right">
                      <button className="btn btn-xs" onClick={() => onEditRestaurant(item)}>Edit</button>
                      <button className="btn btn-xs" onClick={() => onToggleRestaurantStatus(item)}>{item.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}</button>
                      <button className="btn btn-xs btn-error" onClick={() => onDeleteRestaurant(item.id)}>Delete</button>
                    </td>
                  </tr>
                ))
              ) : guides.length === 0 ? (
                <tr><td colSpan={6} className="py-8 text-center text-base-content/50">No {createLabel.toLowerCase()} items found</td></tr>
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
