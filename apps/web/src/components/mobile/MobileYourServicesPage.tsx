'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  Bus,
  Building2,
  Clock,
  DollarSign,
  Globe,
  Hotel,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  UserRound,
  Utensils,
} from 'lucide-react';
import { ImageWithFallback } from '../common/ImageWithFallback';
import { MobileBottomNav } from './MobileBottomNav';
import { MobilePoweredBy } from './MobilePoweredBy';
import { useAuth } from '../../context/AuthContext';
import { getApiBaseUrl } from '../../lib/api-client';
import { Guide } from '../../services/trip.service';
import { Chatbot } from '../layout/Navigation';
import {
  submitGuideApplication,
  submitHotelApplication,
  submitRestaurantApplication,
  submitTransportApplication,
  uploadPublicServiceImage,
} from '../../services/admin.service';

type ServiceTab = 'guides' | 'transport' | 'hotels' | 'restaurants';

type ListingItem = {
  id: string;
  type: 'HOTEL' | 'GUIDE' | 'RENTAL';
  name: string;
  description: string;
  contact: string | null;
  pricingRange: string | null;
  image?: string;
  languages?: string[];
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
  pricingAmount?: number;
  pricingCurrency?: string;
  pricingUnit?: string;
  bio?: string;
};

type CuisineItem = {
  id: string;
  slug: string;
  title: string;
  image: string;
  shortDescription: string;
  location?: string;
  rating?: number;
};

const TABS: Array<{ id: ServiceTab; label: string; icon: React.ReactNode }> = [
  { id: 'guides', label: 'Guides', icon: <UserRound className="h-4 w-4" /> },
  { id: 'transport', label: 'Transport', icon: <Bus className="h-4 w-4" /> },
  { id: 'hotels', label: 'Hotels', icon: <Hotel className="h-4 w-4" /> },
  { id: 'restaurants', label: 'Restaurants', icon: <Utensils className="h-4 w-4" /> },
];

const LISTINGS_CACHE_TTL_MS = 30_000;
let listingsCache: { ts: number; items: ListingItem[] } | null = null;
let listingsInFlight: Promise<ListingItem[]> | null = null;

const fetchAllListings = async (): Promise<ListingItem[]> => {
  const now = Date.now();
  if (listingsCache && now - listingsCache.ts < LISTINGS_CACHE_TTL_MS) {
    return listingsCache.items;
  }

  if (listingsInFlight) {
    return listingsInFlight;
  }

  listingsInFlight = (async () => {
    const request = async () =>
      fetch(`${getApiBaseUrl()}/regions/galle/listings?page=1&limit=50`, {
        method: 'GET',
        cache: 'no-store',
      });

    let res = await request();
    if (res.status === 429) {
      await new Promise((resolve) => setTimeout(resolve, 700));
      res = await request();
    }

    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.success) {
      return [];
    }

    const items = (json.data?.items || []) as ListingItem[];
    listingsCache = { ts: Date.now(), items };
    return items;
  })().finally(() => {
    listingsInFlight = null;
  });

  return listingsInFlight;
};

const mapListingToGuide = (item: ListingItem): Guide => ({
  id: item.id,
  name: item.name,
  image: item.image || '/images/guides/default_guide.webp',
  languages: item.languages || ['English'],
  specialization: item.specialization || 'General',
  specializationAreas: item.specializationAreas || [],
  workingAreas: item.workingAreas || [],
  islandWide: Boolean(item.islandWide),
  experience: item.experience || 'Experience pending',
  experienceStartYear: item.experienceStartYear,
  rating: typeof item.rating === 'number' ? item.rating : 0,
  email: item.email,
  phone: item.phone,
  whatsapp: item.whatsapp,
  contactPreference: item.contactPreference,
  pricingRange: item.pricingRange || 'Price on request',
  pricingAmount: item.pricingAmount,
  pricingCurrency: item.pricingCurrency,
  pricingUnit: item.pricingUnit,
  bio: item.bio,
  description: item.description || '',
});

const fetchListingsByType = async (type: 'HOTEL' | 'RENTAL'): Promise<ListingItem[]> => {
  const all = await fetchAllListings();
  return all.filter((item) => item.type === type);
};

const fetchGuidesFromListings = async (): Promise<Guide[]> => {
  const all = await fetchAllListings();
  return all.filter((item) => item.type === 'GUIDE').map(mapListingToGuide);
};

const fetchCuisineItemsStrict = async (): Promise<{ items: any[] }> => {
  const res = await fetch(`${getApiBaseUrl()}/discover?category=CUISINE&page=1&limit=100`, {
    method: 'GET',
    cache: 'no-store',
  });

  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success || !Array.isArray(json?.data?.items)) {
    return { items: [] };
  }

  return { items: json.data.items };
};

const getGuideContact = (guide: Guide) => guide.whatsapp || guide.phone || guide.email || 'Contact on request';

const formatGuidePrice = (guide: Guide) => {
  if (typeof guide.pricingAmount === 'number' && guide.pricingAmount > 0) {
    const unit = guide.pricingUnit || 'day';
    return `$${guide.pricingAmount} / ${unit}`;
  }
  return guide.pricingRange || 'Price on request';
};

const toList = (value: string) =>
  value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

const buildPricingInfo = (amount: string, unit: string) => {
  const parsed = Number(amount);
  if (!Number.isFinite(parsed) || parsed <= 0) return '';
  return `$${parsed} / ${unit || 'day'}`;
};

export function MobileYourServicesPage() {
  const { user, loading: authLoading, logout } = useAuth();
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement | null>(null);

  const [activeTab, setActiveTab] = useState<ServiceTab>('guides');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [guides, setGuides] = useState<Guide[]>([]);
  const [hotels, setHotels] = useState<ListingItem[]>([]);
  const [transport, setTransport] = useState<ListingItem[]>([]);
  const [restaurants, setRestaurants] = useState<CuisineItem[]>([]);

  const [guideForm, setGuideForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    whatsapp: '',
    languages: 'English,Sinhala',
    certifications: '',
    specialization: 'Heritage Tours',
    workingArea: 'Galle',
    experienceStartYear: String(new Date().getFullYear() - 2),
    islandWide: false,
    profileImage: '',
    pricingAmount: '30',
    pricingUnit: 'day',
    preferredContact: 'WhatsApp',
    bio: '',
  });
  const [guideSubmitting, setGuideSubmitting] = useState(false);
  const [guideUploading, setGuideUploading] = useState(false);
  const [guideMessage, setGuideMessage] = useState<string>('');

  const [serviceForms, setServiceForms] = useState<Record<'transport' | 'hotels' | 'restaurants', {
    fullName: string;
    email: string;
    phone: string;
    whatsapp: string;
    businessName: string;
    serviceArea: string;
    pricingInfo: string;
    availability: string;
    preferredContact: string;
    details: string;
    image: string;
  }>>({
    transport: {
      fullName: '',
      email: '',
      phone: '',
      whatsapp: '',
      businessName: '',
      serviceArea: 'Galle',
      pricingInfo: '',
      availability: 'Daily',
      preferredContact: 'WhatsApp',
      details: '',
      image: '',
    },
    hotels: {
      fullName: '',
      email: '',
      phone: '',
      whatsapp: '',
      businessName: '',
      serviceArea: 'Galle',
      pricingInfo: '',
      availability: 'Daily',
      preferredContact: 'WhatsApp',
      details: '',
      image: '',
    },
    restaurants: {
      fullName: '',
      email: '',
      phone: '',
      whatsapp: '',
      businessName: '',
      serviceArea: 'Galle',
      pricingInfo: '',
      availability: 'Daily',
      preferredContact: 'WhatsApp',
      details: '',
      image: '',
    },
  });
  const [serviceSubmitting, setServiceSubmitting] = useState<Record<'transport' | 'hotels' | 'restaurants', boolean>>({
    transport: false,
    hotels: false,
    restaurants: false,
  });
  const [serviceUploading, setServiceUploading] = useState<Record<'transport' | 'hotels' | 'restaurants', boolean>>({
    transport: false,
    hotels: false,
    restaurants: false,
  });
  const [serviceMessage, setServiceMessage] = useState<Record<'transport' | 'hotels' | 'restaurants', string>>({
    transport: '',
    hotels: '',
    restaurants: '',
  });

  useEffect(() => {
    if (!isProfileMenuOpen) return;
    const handler = (e: MouseEvent | TouchEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) {
        setIsProfileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handler);
    document.addEventListener('touchstart', handler);
    return () => {
      document.removeEventListener('mousedown', handler);
      document.removeEventListener('touchstart', handler);
    };
  }, [isProfileMenuOpen]);

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [guideItems, hotelItems, transportItems, cuisineData] = await Promise.all([
          fetchGuidesFromListings().catch(() => []),
          fetchListingsByType('HOTEL').catch(() => []),
          fetchListingsByType('RENTAL').catch(() => []),
          fetchCuisineItemsStrict().catch(() => ({ items: [] })),
        ]);

        if (!active) return;

        setGuides(guideItems || []);
        setHotels(hotelItems || []);
        setTransport(transportItems || []);
        setRestaurants(
          (cuisineData.items || []).map((item: any) => ({
            id: item.id,
            slug: item.slug || item.id,
            title: item.title,
            image: item.image,
            shortDescription: item.shortDescription || item.longDescription || '',
            location: item.location || item.region,
            rating: item.rating,
          }))
        );
      } catch (e: any) {
        if (active) {
          setError(e?.message || 'Failed to load services');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, []);

  const activeCount =
    activeTab === 'guides'
      ? guides.length
      : activeTab === 'hotels'
        ? hotels.length
        : activeTab === 'transport'
          ? transport.length
          : restaurants.length;

  const activeInfo =
    activeTab === 'guides'
      ? {
          title: 'Local Guides',
          desc: 'Trusted local experts to lead immersive journeys across Galle and beyond.',
        }
      : activeTab === 'transport'
        ? {
            title: 'Transport Services',
            desc: 'Reliable rides and rental options to move comfortably between destinations.',
          }
        : activeTab === 'hotels'
          ? {
              title: 'Hotels & Stays',
              desc: 'Curated stay options from boutique retreats to convenient city stays.',
            }
          : {
              title: 'Restaurants',
              desc: 'Discover top culinary spots and signature dishes from Discover cuisine entries.',
            };

      const renderGuideForm = () => (
        <section className="rounded-2xl border border-base-300/70 bg-base-100 p-4 shadow-sm">
          <h3 className="text-lg font-display font-bold text-base-content">Become a Guide</h3>
          <p className="mt-1 text-xs text-base-content/60">Submit a complete profile for admin review.</p>

          {guideMessage && <p className="mt-3 text-xs text-success">{guideMessage}</p>}

          <form
            className="mt-4 space-y-3"
            onSubmit={async (event) => {
              event.preventDefault();
              setGuideSubmitting(true);
              setGuideMessage('');
              try {
                await submitGuideApplication({
                  fullName: guideForm.fullName.trim(),
                  email: guideForm.email.trim(),
                  phone: guideForm.phone.trim() || undefined,
                  whatsapp: guideForm.whatsapp.trim() || undefined,
                  languages: toList(guideForm.languages),
                  certifications: toList(guideForm.certifications),
                  specializationAreas: toList(guideForm.specialization),
                  workingAreas: toList(guideForm.workingArea),
                  islandWide: guideForm.islandWide,
                  coverageArea: guideForm.islandWide ? ['Sri Lanka'] : toList(guideForm.workingArea),
                  experienceStartYear: Number(guideForm.experienceStartYear),
                  profileImage: guideForm.profileImage.trim() || undefined,
                  preferredContact: guideForm.preferredContact.trim() || undefined,
                  pricingAmount: Number(guideForm.pricingAmount),
                  pricingCurrency: 'USD',
                  pricingUnit: guideForm.pricingUnit.trim() || 'day',
                  pricingInfo: buildPricingInfo(guideForm.pricingAmount, guideForm.pricingUnit),
                  bio: guideForm.bio.trim() || undefined,
                });
                setGuideMessage('Application submitted successfully.');
                setGuideForm((prev) => ({
                  ...prev,
                  fullName: '',
                  email: '',
                  phone: '',
                  whatsapp: '',
                  certifications: '',
                  profileImage: '',
                  bio: '',
                }));
              } catch (error: any) {
                setGuideMessage(error?.message || 'Failed to submit application.');
              } finally {
                setGuideSubmitting(false);
              }
            }}
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="space-y-1 block">
                <span className="text-[11px] font-semibold text-base-content/80">Full Name</span>
                <input value={guideForm.fullName} onChange={(e) => setGuideForm((prev) => ({ ...prev, fullName: e.target.value }))} required placeholder="e.g., Nimal Perera" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm" />
              </label>
              <label className="space-y-1 block">
                <span className="text-[11px] font-semibold text-base-content/80">Email Address</span>
                <input value={guideForm.email} onChange={(e) => setGuideForm((prev) => ({ ...prev, email: e.target.value }))} required type="email" placeholder="e.g., guide@example.com" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm" />
              </label>
              <label className="space-y-1 block">
                <span className="text-[11px] font-semibold text-base-content/80">Phone Number (optional)</span>
                <input value={guideForm.phone} onChange={(e) => setGuideForm((prev) => ({ ...prev, phone: e.target.value }))} placeholder="e.g., +94 71 234 5678" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm" />
              </label>
              <label className="space-y-1 block">
                <span className="text-[11px] font-semibold text-base-content/80">WhatsApp Number (optional)</span>
                <input value={guideForm.whatsapp} onChange={(e) => setGuideForm((prev) => ({ ...prev, whatsapp: e.target.value }))} placeholder="e.g., +94 77 123 4567" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm" />
              </label>
              <label className="space-y-1 block">
                <span className="text-[11px] font-semibold text-base-content/80">Languages You Speak</span>
                <input value={guideForm.languages} onChange={(e) => setGuideForm((prev) => ({ ...prev, languages: e.target.value }))} placeholder="e.g., English, Sinhala" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm" />
              </label>
              <label className="space-y-1 block">
                <span className="text-[11px] font-semibold text-base-content/80">Certifications (optional)</span>
                <input value={guideForm.certifications} onChange={(e) => setGuideForm((prev) => ({ ...prev, certifications: e.target.value }))} placeholder="e.g., National Tour Guide License" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm" />
              </label>
            </div>
            <label className="space-y-1 block">
              <span className="text-[11px] font-semibold text-base-content/80">Specialization Areas</span>
              <input value={guideForm.specialization} onChange={(e) => setGuideForm((prev) => ({ ...prev, specialization: e.target.value }))} required placeholder="e.g., Heritage Tours, Wildlife Safari" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm" />
            </label>
            <label className="space-y-1 block">
              <span className="text-[11px] font-semibold text-base-content/80">Working Areas</span>
              <input value={guideForm.workingArea} onChange={(e) => setGuideForm((prev) => ({ ...prev, workingArea: e.target.value }))} required placeholder="e.g., Galle, Matara" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm" />
            </label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="space-y-1 block">
                <span className="text-[11px] font-semibold text-base-content/80">Experience Start Year</span>
                <input value={guideForm.experienceStartYear} onChange={(e) => setGuideForm((prev) => ({ ...prev, experienceStartYear: e.target.value }))} required type="number" min="1990" max="2100" placeholder="e.g., 2021" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm" />
              </label>
              <label className="space-y-1 block">
                <span className="text-[11px] font-semibold text-base-content/80">Pricing Amount (USD)</span>
                <input value={guideForm.pricingAmount} onChange={(e) => setGuideForm((prev) => ({ ...prev, pricingAmount: e.target.value }))} required type="number" min="1" placeholder="e.g., 30" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm" />
              </label>
              <label className="space-y-1 block">
                <span className="text-[11px] font-semibold text-base-content/80">Pricing Unit</span>
                <input value={guideForm.pricingUnit} onChange={(e) => setGuideForm((prev) => ({ ...prev, pricingUnit: e.target.value }))} required placeholder="e.g., day" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm" />
              </label>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="space-y-1 block">
                <span className="text-[11px] font-semibold text-base-content/80">Preferred Contact Method</span>
                <input value={guideForm.preferredContact} onChange={(e) => setGuideForm((prev) => ({ ...prev, preferredContact: e.target.value }))} placeholder="e.g., WhatsApp" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm" />
              </label>
              <label className="flex items-center gap-2 rounded-lg border border-base-300 bg-base-100 px-3 text-sm text-base-content/75">
                <input checked={guideForm.islandWide} onChange={(e) => setGuideForm((prev) => ({ ...prev, islandWide: e.target.checked }))} type="checkbox" />
                Available island-wide
              </label>
            </div>
            <div className="space-y-2">
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/avif"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setGuideUploading(true);
                  try {
                    const uploaded = await uploadPublicServiceImage(file, 'piyoway/services/guides');
                    setGuideForm((prev) => ({ ...prev, profileImage: uploaded.url }));
                  } finally {
                    setGuideUploading(false);
                  }
                }}
                className="file-input file-input-bordered w-full h-10 rounded-lg"
              />
              {guideForm.profileImage && <p className="text-[11px] text-base-content/60">Image uploaded and attached.</p>}
            </div>
            <label className="space-y-1 block">
              <span className="text-[11px] font-semibold text-base-content/80">Short Bio</span>
              <textarea value={guideForm.bio} onChange={(e) => setGuideForm((prev) => ({ ...prev, bio: e.target.value }))} placeholder="Briefly describe your experience, strengths, and tour style." rows={4} className="w-full rounded-lg border border-base-300 bg-base-100 px-3 py-2 text-sm" />
            </label>
            <button type="submit" disabled={guideSubmitting || guideUploading} className="w-full h-10 rounded-lg bg-primary text-primary-content text-sm font-semibold disabled:opacity-60">
              {guideUploading ? 'Uploading image...' : guideSubmitting ? 'Submitting...' : 'Submit Application'}
            </button>
          </form>
        </section>
      );

      const renderServiceForm = (tab: 'transport' | 'hotels' | 'restaurants', title: string, description: string) => {
        const form = serviceForms[tab];
        const submitting = serviceSubmitting[tab];
        const uploading = serviceUploading[tab];
        const message = serviceMessage[tab];

        return (
          <section className="rounded-2xl border border-base-300/70 bg-base-100 p-4 shadow-sm">
            <h3 className="text-lg font-display font-bold text-base-content">{title}</h3>
            <p className="mt-1 text-xs text-base-content/60">{description}</p>
            {message && <p className="mt-3 text-xs text-success">{message}</p>}
            <form
              className="mt-4 space-y-3"
              onSubmit={async (event) => {
                event.preventDefault();
                setServiceSubmitting((prev) => ({ ...prev, [tab]: true }));
                setServiceMessage((prev) => ({ ...prev, [tab]: '' }));
                try {
                  const payload = {
                    fullName: form.fullName.trim(),
                    email: form.email.trim(),
                    phone: form.phone.trim() || undefined,
                    whatsapp: form.whatsapp.trim() || undefined,
                    businessName: form.businessName.trim(),
                    serviceAreas: toList(form.serviceArea),
                    pricingInfo: form.pricingInfo.trim(),
                    availability: form.availability.trim() || undefined,
                    preferredContact: form.preferredContact.trim() || undefined,
                    details: form.details.trim() || undefined,
                    image: form.image || undefined,
                  };

                  if (tab === 'transport') {
                    await submitTransportApplication(payload);
                  } else if (tab === 'hotels') {
                    await submitHotelApplication(payload);
                  } else {
                    await submitRestaurantApplication(payload);
                  }

                  setServiceMessage((prev) => ({ ...prev, [tab]: 'Request submitted successfully.' }));
                  setServiceForms((prev) => ({
                    ...prev,
                    [tab]: {
                      ...prev[tab],
                      fullName: '',
                      email: '',
                      phone: '',
                      whatsapp: '',
                      businessName: '',
                      pricingInfo: '',
                      details: '',
                      image: '',
                    },
                  }));
                } catch (error: any) {
                  setServiceMessage((prev) => ({ ...prev, [tab]: error?.message || 'Failed to submit request.' }));
                } finally {
                  setServiceSubmitting((prev) => ({ ...prev, [tab]: false }));
                }
              }}
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="space-y-1 block">
                  <span className="text-[11px] font-semibold text-base-content/80">Your Full Name</span>
                  <input value={form.fullName} onChange={(e) => setServiceForms((prev) => ({ ...prev, [tab]: { ...prev[tab], fullName: e.target.value } }))} required placeholder="e.g., Pasidu Mihiranga" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm" />
                </label>
                <label className="space-y-1 block">
                  <span className="text-[11px] font-semibold text-base-content/80">Email Address</span>
                  <input value={form.email} onChange={(e) => setServiceForms((prev) => ({ ...prev, [tab]: { ...prev[tab], email: e.target.value } }))} required type="email" placeholder="e.g., service@example.com" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm" />
                </label>
                <label className="space-y-1 block">
                  <span className="text-[11px] font-semibold text-base-content/80">Phone Number (optional)</span>
                  <input value={form.phone} onChange={(e) => setServiceForms((prev) => ({ ...prev, [tab]: { ...prev[tab], phone: e.target.value } }))} placeholder="e.g., +94 71 234 5678" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm" />
                </label>
                <label className="space-y-1 block">
                  <span className="text-[11px] font-semibold text-base-content/80">WhatsApp Number (optional)</span>
                  <input value={form.whatsapp} onChange={(e) => setServiceForms((prev) => ({ ...prev, [tab]: { ...prev[tab], whatsapp: e.target.value } }))} placeholder="e.g., +94 77 123 4567" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm" />
                </label>
              </div>
              <label className="space-y-1 block">
                <span className="text-[11px] font-semibold text-base-content/80">Business / Service Name</span>
                <input value={form.businessName} onChange={(e) => setServiceForms((prev) => ({ ...prev, [tab]: { ...prev[tab], businessName: e.target.value } }))} required placeholder="e.g., Southern Trails Transport" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm" />
              </label>
              <label className="space-y-1 block">
                <span className="text-[11px] font-semibold text-base-content/80">Service Areas</span>
                <input value={form.serviceArea} onChange={(e) => setServiceForms((prev) => ({ ...prev, [tab]: { ...prev[tab], serviceArea: e.target.value } }))} required placeholder="e.g., Galle, Matara (comma separated)" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm" />
              </label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <label className="space-y-1 block">
                  <span className="text-[11px] font-semibold text-base-content/80">Pricing Information</span>
                  <input value={form.pricingInfo} onChange={(e) => setServiceForms((prev) => ({ ...prev, [tab]: { ...prev[tab], pricingInfo: e.target.value } }))} required placeholder="e.g., $30/day or LKR 8,000/night" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm" />
                </label>
                <label className="space-y-1 block">
                  <span className="text-[11px] font-semibold text-base-content/80">Availability</span>
                  <input value={form.availability} onChange={(e) => setServiceForms((prev) => ({ ...prev, [tab]: { ...prev[tab], availability: e.target.value } }))} required placeholder="e.g., Daily 8:00 AM - 8:00 PM" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm" />
                </label>
                <label className="space-y-1 block">
                  <span className="text-[11px] font-semibold text-base-content/80">Preferred Contact Method</span>
                  <input value={form.preferredContact} onChange={(e) => setServiceForms((prev) => ({ ...prev, [tab]: { ...prev[tab], preferredContact: e.target.value } }))} placeholder="e.g., WhatsApp" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm" />
                </label>
              </div>
              <div className="space-y-2">
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/avif"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setServiceUploading((prev) => ({ ...prev, [tab]: true }));
                    try {
                      const uploaded = await uploadPublicServiceImage(file, `piyoway/services/${tab}`);
                      setServiceForms((prev) => ({ ...prev, [tab]: { ...prev[tab], image: uploaded.url } }));
                    } finally {
                      setServiceUploading((prev) => ({ ...prev, [tab]: false }));
                    }
                  }}
                  className="file-input file-input-bordered w-full h-10 rounded-lg"
                />
                {form.image && <p className="text-[11px] text-base-content/60">Image uploaded and attached.</p>}
              </div>
              <label className="space-y-1 block">
                <span className="text-[11px] font-semibold text-base-content/80">Service Description</span>
                <textarea value={form.details} onChange={(e) => setServiceForms((prev) => ({ ...prev, [tab]: { ...prev[tab], details: e.target.value } }))} placeholder="Explain your service, key features, and why travelers should choose you." rows={4} className="w-full rounded-lg border border-base-300 bg-base-100 px-3 py-2 text-sm" />
              </label>
              <button type="submit" disabled={submitting || uploading} className="w-full h-10 rounded-lg bg-primary text-primary-content text-sm font-semibold disabled:opacity-60">
                {uploading ? 'Uploading image...' : submitting ? 'Submitting...' : 'Submit Request'}
              </button>
            </form>
          </section>
        );
      };

  return (
    <div className="mobile-guides-shell min-h-screen bg-base-200/35 pb-28 font-sans">
      <div className="mobile-guides-header sticky top-0 z-40 bg-base-100/80 backdrop-blur-3xl border-b border-base-300/40">
        <div className="px-5 pt-4 pb-3 flex items-center justify-between">
          <Link href="/" className="navbar-brand-logo relative block h-11 w-[140px] cursor-pointer flex-shrink-0">
            <Image src="/images/logo1.webp" alt="Piyoway" fill className="navbar-logo-light object-contain object-left" priority unoptimized />
            <Image src="/images/logo2.webp" alt="Piyoway" fill className="navbar-logo-dark object-contain object-left" priority unoptimized />
          </Link>
          <div className="flex items-center gap-2.5">
            <Link
              href="/essentials"
              className="w-10 h-10 rounded-2xl bg-base-100/85 backdrop-blur flex items-center justify-center text-base-content/70 hover:text-primary transition-colors shadow-sm border border-base-300/70"
            >
              <ShieldCheck className="w-[18px] h-[18px]" />
            </Link>
            {!authLoading && user ? (
              <div className="relative" ref={profileMenuRef}>
                <button
                  type="button"
                  onClick={() => setIsProfileMenuOpen((prev) => !prev)}
                  className="flex items-center gap-2 rounded-2xl bg-base-100/85 backdrop-blur border border-base-300/70 px-2.5 py-2 shadow-sm"
                >
                  <span className="w-6 h-6 rounded-full bg-primary text-white text-[11px] font-bold flex items-center justify-center overflow-hidden">
                    {user.avatarUrl ? (
                      <Image src={user.avatarUrl} alt="User avatar" width={24} height={24} className="h-full w-full object-cover" />
                    ) : (
                      user.email.charAt(0).toUpperCase()
                    )}
                  </span>
                  <span className="text-xs font-bold text-base-content/80 max-w-[72px] truncate">
                    {user.email.split('@')[0]}
                  </span>
                </button>
                {isProfileMenuOpen && (
                  <ul className="absolute right-0 z-[70] mt-3 w-52 rounded-box border border-base-200 bg-base-100 p-2 text-base-content shadow-lg">
                    <li><Link href="/profile" className="block rounded-lg px-3 py-2 text-sm" onClick={() => setIsProfileMenuOpen(false)}>My Profile</Link></li>
                    <li><Link href="/itinerary" className="block rounded-lg px-3 py-2 text-sm" onClick={() => setIsProfileMenuOpen(false)}>My Trips</Link></li>
                    {(user.role === 'ADMIN' || user.role === 'SUPERADMIN') && (
                      <li><Link href="/admin" className="block rounded-lg px-3 py-2 text-sm" onClick={() => setIsProfileMenuOpen(false)}>Admin Dashboard</Link></li>
                    )}
                    <div className="my-1 h-px bg-base-200" />
                    <li>
                      <button onClick={() => { setIsProfileMenuOpen(false); logout(); }} className="w-full rounded-lg px-3 py-2 text-left text-sm text-error">
                        Sign Out
                      </button>
                    </li>
                  </ul>
                )}
              </div>
            ) : !authLoading ? (
              <Link href="/login" className="flex items-center gap-1.5 rounded-2xl bg-primary text-white px-3 py-2 text-xs font-bold shadow-sm shadow-primary/25">
                Sign In
              </Link>
            ) : null}
          </div>
        </div>
      </div>

      <div className="sticky top-[68px] z-30 bg-base-100/90 backdrop-blur-xl border-b border-base-200/50">
        <div className="flex flex-wrap justify-center gap-2 px-4 py-2.5">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold whitespace-nowrap border transition-all ${
                  isActive
                    ? 'bg-primary text-white border-primary shadow-md shadow-primary/20'
                    : 'bg-base-100 text-base-content/75 border-base-300/60'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <main className="px-5 py-5 space-y-4">
        <div className="text-center px-2 max-w-sm mx-auto">
          <h2 className="text-xl font-display font-bold text-base-content">{activeInfo.title}</h2>
          <p className="text-xs text-base-content/55 mt-1">{activeInfo.desc}</p>
          {error && <p className="text-xs text-warning mt-2">{error}</p>}
        </div>

        <div className="flex items-center justify-between px-1">
          <p className="text-xs font-semibold text-base-content/55">{activeCount} {activeCount === 1 ? 'service' : 'services'} found</p>
        </div>

        {loading && (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="rounded-2xl border border-base-200/80 bg-base-100 p-4 shadow-sm">
                <div className="flex flex-col items-center text-center">
                  <div className="h-16 w-16 rounded-full bg-base-200 animate-pulse mb-3" />
                  <div className="h-5 w-40 bg-base-200 animate-pulse rounded mb-2" />
                  <div className="h-3 w-24 bg-base-200 animate-pulse rounded" />
                </div>
                <div className="mt-4 space-y-2">
                  <div className="h-3 w-full bg-base-200 animate-pulse rounded" />
                  <div className="h-3 w-4/5 bg-base-200 animate-pulse rounded" />
                  <div className="h-3 w-3/5 bg-base-200 animate-pulse rounded" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && activeTab === 'guides' && (
          <div className="space-y-3">
            {guides.map((guide, index) => (
              <motion.article
                key={guide.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.04 * index }}
                className="rounded-2xl border border-base-300/70 bg-base-100 p-4 shadow-sm"
              >
                <div className="flex flex-col items-center text-center">
                  <div className="relative h-16 w-16 rounded-full overflow-hidden ring-2 ring-primary/25 mb-3">
                    <ImageWithFallback src={guide.image} alt={guide.name} className="h-full w-full object-cover" />
                  </div>
                  <h3 className="text-base-content font-bold text-2xl leading-tight">{guide.name}</h3>
                  <p className="text-base-content/65 text-xs mt-1">{guide.specializationAreas?.[0] || guide.specialization || 'General Guide'}</p>

                  <div className="mt-3 flex items-center gap-1 text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`h-3.5 w-3.5 ${i < Math.round(guide.rating || 0) ? 'fill-amber-400' : 'text-base-300'}`} />
                    ))}
                    <span className="text-xs text-base-content/70 ml-1">{(guide.rating || 0).toFixed(1)}</span>
                  </div>

                  <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                    {(guide.languages || ['English']).slice(0, 3).map((language) => (
                      <span key={`${guide.id}-${language}`} className="px-2 py-0.5 rounded-full text-[10px] bg-primary/10 text-primary border border-primary/25">
                        {language}
                      </span>
                    ))}
                  </div>

                  <div className="mt-4 w-full space-y-1.5 text-xs text-base-content/75 text-left">
                    <p className="flex items-center gap-2"><Clock className="h-3.5 w-3.5 text-primary/70" /> {guide.experience || 'Experience pending'}</p>
                    <p className="flex items-center gap-2"><DollarSign className="h-3.5 w-3.5 text-primary/70" /> {formatGuidePrice(guide)}</p>
                    <p className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 text-primary/70" /> {guide.islandWide ? 'Island-wide' : (guide.workingAreas?.join(', ') || 'Working area pending')}</p>
                  </div>

                  <Link href={`/listings/${guide.id}`} className="mt-4 block w-full rounded-lg border border-base-300 bg-base-200/70 py-2 text-xs font-semibold text-base-content hover:bg-base-300/70 transition-colors text-center">
                    View Guide Details
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        )}

        {!loading && activeTab === 'guides' && (
          <div className="pt-1">
            {renderGuideForm()}
          </div>
        )}

        {!loading && activeTab === 'transport' && (
          <div className="space-y-3">
            {transport.map((item, index) => (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.04 * index }}
                className="rounded-2xl border border-base-300/70 bg-base-100 p-4 shadow-sm"
              >
                <div className="flex flex-col items-center text-center">
                  <div className="h-16 w-16 rounded-full bg-primary/10 border border-primary/25 flex items-center justify-center mb-3">
                    <Bus className="h-7 w-7 text-primary" />
                  </div>
                  <h3 className="text-base-content font-bold text-2xl leading-tight">{item.name}</h3>
                  <p className="text-base-content/65 text-xs mt-1">Transport Service</p>

                  <div className="mt-3 flex items-center gap-1 text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`h-3.5 w-3.5 ${i < Math.round(item.rating || 0) ? 'fill-amber-400' : 'text-base-300'}`} />
                    ))}
                    <span className="text-xs text-base-content/70 ml-1">{(item.rating || 0).toFixed(1)}</span>
                  </div>

                  <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-primary/10 text-primary border border-primary/25">Private Trips</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-primary/10 text-primary border border-primary/25">Airport Pickup</span>
                  </div>

                  <div className="mt-4 w-full space-y-1.5 text-xs text-base-content/75 text-left">
                    <p className="flex items-center gap-2"><Clock className="h-3.5 w-3.5 text-primary/70" /> On-demand availability</p>
                    <p className="flex items-center gap-2"><DollarSign className="h-3.5 w-3.5 text-primary/70" /> {item.pricingRange || 'Price on request'}</p>
                    <p className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 text-primary/70" /> {item.workingAreas?.join(', ') || item.contact || 'Galle'}</p>
                  </div>

                  <Link href={`/listings/${item.id}`} className="mt-4 block w-full rounded-lg border border-base-300 bg-base-200/70 py-2 text-xs font-semibold text-base-content hover:bg-base-300/70 transition-colors text-center">
                    View Transport Details
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        )}

        {!loading && activeTab === 'transport' && (
          <div className="pt-1">
            {renderServiceForm('transport', 'Add Your Transport Service', 'Share your transport details for review and onboarding to the services directory.')}
          </div>
        )}

        {!loading && activeTab === 'hotels' && (
          <div className="space-y-3">
            {hotels.map((item, index) => (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.04 * index }}
                className="rounded-2xl border border-base-300/70 bg-base-100 p-4 shadow-sm"
              >
                <div className="flex flex-col items-center text-center">
                  <div className="h-16 w-16 rounded-full bg-primary/10 border border-primary/25 flex items-center justify-center mb-3">
                    <Building2 className="h-7 w-7 text-primary" />
                  </div>
                  <h3 className="text-base-content font-bold text-2xl leading-tight">{item.name}</h3>
                  <p className="text-base-content/65 text-xs mt-1">Hotel</p>

                  <div className="mt-3 flex items-center gap-1 text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`h-3.5 w-3.5 ${i < Math.round(item.rating || 0) ? 'fill-amber-400' : 'text-base-300'}`} />
                    ))}
                    <span className="text-xs text-base-content/70 ml-1">{(item.rating || 0).toFixed(1)}</span>
                  </div>

                  <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-primary/10 text-primary border border-primary/25">Stay</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-primary/10 text-primary border border-primary/25">Family Friendly</span>
                  </div>

                  <div className="mt-4 w-full space-y-1.5 text-xs text-base-content/75 text-left">
                    <p className="flex items-center gap-2"><Clock className="h-3.5 w-3.5 text-primary/70" /> Daily check-in support</p>
                    <p className="flex items-center gap-2"><DollarSign className="h-3.5 w-3.5 text-primary/70" /> {item.pricingRange || 'Price on request'}</p>
                    <p className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 text-primary/70" /> {item.workingAreas?.join(', ') || item.contact || 'Galle'}</p>
                  </div>

                  <Link href={`/listings/${item.id}`} className="mt-4 block w-full rounded-lg border border-base-300 bg-base-200/70 py-2 text-xs font-semibold text-base-content hover:bg-base-300/70 transition-colors text-center">
                    View Hotel Details
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        )}

        {!loading && activeTab === 'hotels' && (
          <div className="pt-1">
            {renderServiceForm('hotels', 'Add Your Hotel', 'Submit your stay listing details so our team can review and onboard your property.')}
          </div>
        )}

        {!loading && activeTab === 'restaurants' && (
          <div className="space-y-3">
            {restaurants.map((item, index) => (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.04 * index }}
                className="rounded-2xl border border-base-300/70 bg-base-100 p-4 shadow-sm"
              >
                <div className="flex flex-col items-center text-center">
                  <div className="relative h-16 w-16 rounded-full overflow-hidden ring-2 ring-primary/25 mb-3">
                    <ImageWithFallback src={item.image} alt={item.title} className="h-full w-full object-cover" />
                  </div>
                  <h3 className="text-base-content font-bold text-2xl leading-tight line-clamp-2">{item.title}</h3>
                  <p className="text-base-content/65 text-xs mt-1">Restaurant</p>

                  <div className="mt-3 flex items-center gap-1 text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`h-3.5 w-3.5 ${i < Math.round(item.rating || 0) ? 'fill-amber-400' : 'text-base-300'}`} />
                    ))}
                    <span className="text-xs text-base-content/70 ml-1">{(item.rating || 0).toFixed(1)}</span>
                  </div>

                  <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-primary/10 text-primary border border-primary/25">Cuisine</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-primary/10 text-primary border border-primary/25">Local Favorites</span>
                  </div>

                  <div className="mt-4 w-full space-y-1.5 text-xs text-base-content/75 text-left">
                    <p className="flex items-center gap-2"><Clock className="h-3.5 w-3.5 text-primary/70" /> Open hours vary</p>
                    <p className="flex items-center gap-2"><DollarSign className="h-3.5 w-3.5 text-primary/70" /> Price details on listing</p>
                    <p className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 text-primary/70" /> {item.location || 'Galle'}</p>
                  </div>

                  <Link href={`/discover/${item.slug}`} className="mt-4 block w-full rounded-lg border border-base-300 bg-base-200/70 py-2 text-xs font-semibold text-base-content hover:bg-base-300/70 transition-colors text-center">
                    View Restaurant Details
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        )}

        {!loading && activeTab === 'restaurants' && (
          <div className="pt-1">
            {renderServiceForm('restaurants', 'Add Your Restaurant', 'Submit your restaurant details to be considered for listing and discovery highlights.')}
          </div>
        )}

        {!loading && activeCount === 0 && (
          <div className="rounded-2xl border border-base-200 bg-base-100 p-10 text-center text-sm text-base-content/60">
            No services available right now.
          </div>
        )}
      </main>

      <MobilePoweredBy />
      <Chatbot currentPage="guides" />
      <MobileBottomNav />
    </div>
  );
}
