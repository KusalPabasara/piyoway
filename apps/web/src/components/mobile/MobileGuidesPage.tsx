'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  Bus,
  Building2,
  Clock,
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
import { useAuth } from '../../context/AuthContext';
import { getApiBaseUrl } from '../../lib/api-client';
import { Guide } from '../../services/trip.service';
import { Chatbot } from '../common/Chatbot';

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
    const request = async () => fetch(`${getApiBaseUrl()}/regions/galle/listings?page=1&limit=50`, {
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

export function MobileGuidesPage() {
  const { user, loading: authLoading, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<ServiceTab>('guides');
  const [loading, setLoading] = useState(true);

  const [guides, setGuides] = useState<Guide[]>([]);
  const [hotels, setHotels] = useState<ListingItem[]>([]);
  const [transport, setTransport] = useState<ListingItem[]>([]);
  const [restaurants, setRestaurants] = useState<CuisineItem[]>([]);

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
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
        desc: 'Trusted local experts for cultural and scenic experiences.',
      }
      : activeTab === 'transport'
        ? {
          title: 'Transport Services',
          desc: 'Dependable rides and rentals for effortless travel.',
        }
        : activeTab === 'hotels'
          ? {
            title: 'Hotels & Stays',
            desc: 'Comfortable stays curated for every type of trip.',
          }
          : {
            title: 'Restaurants',
            desc: 'Discover cuisine highlights pulled from Discover content.',
          };

  return (
    <div className="min-h-screen bg-base-100 pb-28 font-sans text-base-content">
      <div className="sticky top-0 z-40 border-b border-base-300/40 bg-base-100/85 backdrop-blur-2xl">
        <div className="px-5 pb-3 pt-4 flex items-center justify-between">
          <Link href="/" className="navbar-brand-logo relative block h-11 w-[140px] shrink-0">
            <Image src="/images/logo1.webp" alt="Piyoway" fill className="navbar-logo-light object-contain object-left" priority unoptimized />
            <Image src="/images/logo2.webp" alt="Piyoway" fill className="navbar-logo-dark object-contain object-left" priority unoptimized />
          </Link>
          <div className="flex items-center gap-2.5">
            <Link
              href="/essentials"
              className="flex h-10 w-10 items-center justify-center rounded-2xl border border-base-300/70 bg-base-100/85 text-base-content/70 shadow-sm backdrop-blur transition-colors hover:text-primary"
            >
              <ShieldCheck className="h-[18px] w-[18px]" />
            </Link>
            {!authLoading && user ? (
              <button
                onClick={logout}
                className="rounded-xl bg-error/10 text-error text-xs font-bold px-3 py-2"
              >
                Sign Out
              </button>
            ) : !authLoading ? (
              <Link href="/register" className="rounded-xl bg-primary text-white text-xs font-bold px-3 py-2">
                Sign Up
              </Link>
            ) : null}
          </div>
        </div>
      </div>

      <main className="px-5 py-5 space-y-5">
        <section className="relative h-56 rounded-[1.8rem] overflow-hidden">
          <ImageWithFallback src="/images/experiences/train.webp" alt="Your Services" className="h-full w-full object-cover object-[center_30%]" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/10" />
          <div className="absolute bottom-0 left-0 right-0 p-5 text-white z-10">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white/80">Service Hub</p>
            <h1 className="text-3xl font-display font-bold mt-2">Your Services</h1>
            <p className="text-xs text-white/75 mt-1">Guides, transport, hotels, and restaurants in one place.</p>
          </div>
        </section>

        <section className="flex justify-center">
          <div className="bg-base-100/90 backdrop-blur-xl border border-base-200/70 shadow-md rounded-full p-1.5 flex gap-1 overflow-x-auto max-w-full no-scrollbar">
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-primary text-white shadow-sm shadow-primary/25'
                      : 'text-base-content/60 hover:bg-base-200/70 hover:text-base-content'
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              );
            })}
          </div>
        </section>

        <div className="text-center px-2 max-w-sm mx-auto">
          <h2 className="text-xl font-display font-bold">{activeInfo.title}</h2>
          <p className="text-xs text-base-content/60 mt-1">{activeInfo.desc}</p>
        </div>

        <div className="flex items-center justify-between px-1">
          <p className="text-xs font-semibold text-base-content/55">{activeCount} {activeCount === 1 ? 'service' : 'services'} found</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <span className="loading loading-spinner loading-lg text-primary" />
          </div>
        ) : (
          <>
            {activeTab === 'guides' && (
              <div className="space-y-3">
                {guides.map((guide) => (
                  <article key={guide.id} className="rounded-2xl border border-base-200/80 bg-base-100 p-4 shadow-sm hover:shadow-md transition-all">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="h-14 w-14 rounded-2xl overflow-hidden border border-base-300">
                        <ImageWithFallback src={guide.image} alt={guide.name} className="h-full w-full object-cover" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-base truncate">{guide.name}</h3>
                        <p className="text-[11px] text-primary font-semibold truncate">{guide.specializationAreas?.join(', ') || guide.specialization || 'General Guide'}</p>
                      </div>
                    </div>
                    <div className="space-y-1.5 text-xs text-base-content/70">
                      <p className="flex items-center gap-2"><Globe className="h-3.5 w-3.5" /> {(guide.languages || []).join(', ') || 'English'}</p>
                      <p className="flex items-center gap-2"><Clock className="h-3.5 w-3.5" /> {guide.experience || 'Experience pending'}</p>
                      <p className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5" /> {guide.islandWide ? 'Island-wide' : (guide.workingAreas?.join(', ') || 'Galle')}</p>
                      <p className="flex items-center gap-2"><Phone className="h-3.5 w-3.5" /> {getGuideContact(guide)}</p>
                    </div>
                    <div className="mt-3 flex items-center gap-1 text-secondary">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`h-3.5 w-3.5 ${i < Math.round(guide.rating || 0) ? 'fill-secondary' : 'text-base-300'}`} />
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            )}

            {activeTab === 'transport' && (
              <div className="space-y-3">
                {transport.map((item) => (
                  <article key={item.id} className="rounded-2xl border border-base-200/80 bg-base-100 p-4 shadow-sm hover:shadow-md transition-all">
                    <p className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 text-primary px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider">
                      <Bus className="h-3.5 w-3.5" /> Transport
                    </p>
                    <h3 className="mt-2 text-lg font-bold font-display">{item.name}</h3>
                    <p className="mt-1 text-xs text-base-content/65 line-clamp-3">{item.description}</p>
                    <div className="mt-3 text-xs text-base-content/60 space-y-1">
                      <p>Contact: {item.contact || 'N/A'}</p>
                      <p>Pricing: {item.pricingRange || 'Price on request'}</p>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {activeTab === 'hotels' && (
              <div className="space-y-3">
                {hotels.map((item) => (
                  <article key={item.id} className="rounded-2xl border border-base-200/80 bg-base-100 p-4 shadow-sm hover:shadow-md transition-all">
                    <p className="inline-flex items-center gap-1.5 rounded-full bg-secondary/10 text-secondary px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider">
                      <Building2 className="h-3.5 w-3.5" /> Hotel
                    </p>
                    <h3 className="mt-2 text-lg font-bold font-display">{item.name}</h3>
                    <p className="mt-1 text-xs text-base-content/65 line-clamp-3">{item.description}</p>
                    <div className="mt-3 text-xs text-base-content/60 space-y-1">
                      <p>Contact: {item.contact || 'N/A'}</p>
                      <p>Pricing: {item.pricingRange || 'Price on request'}</p>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {activeTab === 'restaurants' && (
              <div className="space-y-3">
                {restaurants.map((item) => (
                  <article key={item.id} className="block rounded-2xl border border-base-200/80 bg-base-100 p-3 shadow-sm hover:shadow-md transition-all">
                    <div className="h-36 rounded-2xl overflow-hidden mb-3">
                      <ImageWithFallback src={item.image} alt={item.title} className="h-full w-full object-cover" />
                    </div>
                    <p className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/10 text-orange-600 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider">
                      <Utensils className="h-3.5 w-3.5" /> Restaurant
                    </p>
                    <h3 className="mt-2 text-base font-bold font-display line-clamp-2">{item.title}</h3>
                    <p className="mt-1 text-xs text-base-content/65 line-clamp-2">{item.shortDescription}</p>
                    <div className="mt-2 text-[11px] text-base-content/55 flex items-center gap-3">
                      {item.location && <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {item.location}</span>}
                      {typeof item.rating === 'number' && <span className="inline-flex items-center gap-1"><Star className="h-3.5 w-3.5 text-secondary" /> {item.rating.toFixed(1)}</span>}
                    </div>
                  </article>
                ))}
              </div>
            )}

            {!loading && activeCount === 0 && (
              <div className="rounded-2xl border border-base-200 bg-base-100 p-10 text-center text-sm text-base-content/60">
                No services available right now.
              </div>
            )}
          </>
        )}
      </main>

      <Chatbot currentPage="guides" />
      <MobileBottomNav />
    </div>
  );
}
