'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Bus,
  CheckCircle2,
  Building2,
  DollarSign,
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
import { Header, Footer, Chatbot } from '../../components/layout/Navigation';
import { MobileYourServicesPage } from '../../components/mobile/MobileYourServicesPage';
import { ImageWithFallback } from '../../components/common/ImageWithFallback';
import { Guide } from '../../services/trip.service';
import {
  submitGuideApplication,
  submitHotelApplication,
  submitRestaurantApplication,
  submitTransportApplication,
  uploadPublicServiceImage,
} from '../../services/admin.service';
import { getApiBaseUrl } from '../../lib/api-client';

type ServiceTab = 'guides' | 'transport' | 'hotels' | 'restaurants';
type ServiceFormTab = 'transport' | 'hotels' | 'restaurants';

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

const HERO_IMAGES = [
  '/images/experiences/train.webp',
  '/images/experiences/tea_trails.webp',
  '/images/experiences/stilt_fishing.webp',
  '/images/experiences/leopard_safari.webp',
];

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

export default function GuidesPage() {
  const [isMobileView, setIsMobileView] = useState(false);
  const [activeTab, setActiveTab] = useState<ServiceTab>('guides');
  const [currentHero, setCurrentHero] = useState(0);
  const [loading, setLoading] = useState(true);

  const [guides, setGuides] = useState<Guide[]>([]);
  const [hotels, setHotels] = useState<ListingItem[]>([]);
  const [transport, setTransport] = useState<ListingItem[]>([]);
  const [restaurants, setRestaurants] = useState<CuisineItem[]>([]);
  const [submittingGuideForm, setSubmittingGuideForm] = useState(false);
  const [guideFormMessage, setGuideFormMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [uploadingGuideImage, setUploadingGuideImage] = useState(false);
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
  const [serviceForms, setServiceForms] = useState<Record<ServiceFormTab, {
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
  const [submittingServiceForm, setSubmittingServiceForm] = useState<Record<ServiceFormTab, boolean>>({
    transport: false,
    hotels: false,
    restaurants: false,
  });
  const [serviceFormMessage, setServiceFormMessage] = useState<Record<ServiceFormTab, { type: 'success' | 'error'; text: string } | null>>({
    transport: null,
    hotels: null,
    restaurants: null,
  });
  const [uploadingServiceImage, setUploadingServiceImage] = useState<Record<ServiceFormTab, boolean>>({
    transport: false,
    hotels: false,
    restaurants: false,
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(max-width: 767px)');
    const handleMedia = (event: MediaQueryList | MediaQueryListEvent) => setIsMobileView(event.matches);

    handleMedia(mediaQuery);

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleMedia);
      return () => mediaQuery.removeEventListener('change', handleMedia);
    }

    mediaQuery.addListener(handleMedia);
    return () => mediaQuery.removeListener(handleMedia);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentHero((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 6000);

    return () => clearInterval(timer);
  }, []);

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

  const activeCount = useMemo(() => {
    if (activeTab === 'guides') return guides.length;
    if (activeTab === 'hotels') return hotels.length;
    if (activeTab === 'transport') return transport.length;
    return restaurants.length;
  }, [activeTab, guides.length, hotels.length, restaurants.length, transport.length]);

  const activeInfo = useMemo(() => {
    if (activeTab === 'guides') {
      return {
        title: 'Local Guides',
        desc: 'Trusted local experts to lead immersive journeys across Galle and beyond.',
      };
    }

    if (activeTab === 'transport') {
      return {
        title: 'Transport Services',
        desc: 'Reliable rides and rental options to move comfortably between destinations.',
      };
    }

    if (activeTab === 'hotels') {
      return {
        title: 'Hotels & Stays',
        desc: 'Curated stay options from boutique retreats to convenient city stays.',
      };
    }

    return {
      title: 'Restaurants',
      desc: 'Discover top culinary spots and signature dishes from Discover cuisine entries.',
    };
  }, [activeTab]);

  const updateGuideForm = (key: keyof typeof guideForm, value: string | boolean) => {
    setGuideForm((prev) => ({ ...prev, [key]: value }));
  };

  const toArray = (value: string) =>
    value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

  const handleGuideApplicationSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setGuideFormMessage(null);
    setSubmittingGuideForm(true);

    try {
      await submitGuideApplication({
        fullName: guideForm.fullName.trim(),
        email: guideForm.email.trim(),
        phone: guideForm.phone.trim() || undefined,
        whatsapp: guideForm.whatsapp.trim() || undefined,
        languages: toArray(guideForm.languages),
        certifications: toArray(guideForm.certifications),
        specializationAreas: toArray(guideForm.specialization),
        workingAreas: toArray(guideForm.workingArea),
        islandWide: guideForm.islandWide,
        coverageArea: guideForm.islandWide ? ['Sri Lanka'] : toArray(guideForm.workingArea),
        experienceStartYear: Number(guideForm.experienceStartYear),
        profileImage: guideForm.profileImage.trim() || undefined,
        preferredContact: guideForm.preferredContact.trim() || undefined,
        pricingAmount: Number(guideForm.pricingAmount),
        pricingCurrency: 'USD',
        pricingUnit: guideForm.pricingUnit.trim() || 'day',
        pricingInfo: `$${guideForm.pricingAmount}/${guideForm.pricingUnit}`,
        bio: guideForm.bio.trim() || undefined,
      });

      setGuideFormMessage({ type: 'success', text: 'Application submitted successfully. Our team will review it shortly.' });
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
      setGuideFormMessage({ type: 'error', text: error?.message || 'Failed to submit application. Please try again.' });
    } finally {
      setSubmittingGuideForm(false);
    }
  };

  const updateServiceForm = (tab: ServiceFormTab, key: keyof (typeof serviceForms)[ServiceFormTab], value: string) => {
    setServiceForms((prev) => ({
      ...prev,
      [tab]: {
        ...prev[tab],
        [key]: value,
      },
    }));
  };

  const uploadGuideImage = async (file: File) => {
    setUploadingGuideImage(true);
    setGuideFormMessage(null);
    try {
      const uploaded = await uploadPublicServiceImage(file, 'piyoway/services/guides');
      updateGuideForm('profileImage', uploaded.url);
      setGuideFormMessage({ type: 'success', text: 'Guide profile image uploaded successfully.' });
    } catch (error: any) {
      setGuideFormMessage({ type: 'error', text: error?.message || 'Failed to upload guide image.' });
    } finally {
      setUploadingGuideImage(false);
    }
  };

  const uploadServiceImage = async (tab: ServiceFormTab, file: File) => {
    setUploadingServiceImage((prev) => ({ ...prev, [tab]: true }));
    setServiceFormMessage((prev) => ({ ...prev, [tab]: null }));
    try {
      const uploaded = await uploadPublicServiceImage(file, `piyoway/services/${tab}`);
      updateServiceForm(tab, 'image', uploaded.url);
      setServiceFormMessage((prev) => ({
        ...prev,
        [tab]: { type: 'success', text: 'Service image uploaded successfully.' },
      }));
    } catch (error: any) {
      setServiceFormMessage((prev) => ({
        ...prev,
        [tab]: { type: 'error', text: error?.message || 'Failed to upload service image.' },
      }));
    } finally {
      setUploadingServiceImage((prev) => ({ ...prev, [tab]: false }));
    }
  };

  const handleServiceFormSubmit = (tab: ServiceFormTab) => (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setServiceFormMessage((prev) => ({ ...prev, [tab]: null }));
    setSubmittingServiceForm((prev) => ({ ...prev, [tab]: true }));

    const form = serviceForms[tab];
    const payload = {
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || undefined,
      whatsapp: form.whatsapp.trim() || undefined,
      businessName: form.businessName.trim(),
      serviceAreas: toArray(form.serviceArea),
      pricingInfo: form.pricingInfo.trim(),
      availability: form.availability.trim() || undefined,
      preferredContact: form.preferredContact.trim() || undefined,
      details: form.details.trim() || undefined,
      image: form.image || undefined,
    };

    const submitAction =
      tab === 'transport'
        ? submitTransportApplication(payload)
        : tab === 'hotels'
          ? submitHotelApplication(payload)
          : submitRestaurantApplication(payload);

    submitAction
      .then(() => {
        setServiceFormMessage((prev) => ({
          ...prev,
          [tab]: {
            type: 'success',
            text: 'Request submitted successfully. Our team will review and contact you soon.',
          },
        }));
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
      })
      .catch((error: any) => {
        setServiceFormMessage((prev) => ({
          ...prev,
          [tab]: {
            type: 'error',
            text: error?.message || 'Failed to submit request. Please try again.',
          },
        }));
      })
      .finally(() => {
        setSubmittingServiceForm((prev) => ({ ...prev, [tab]: false }));
      });
  };

  const renderServiceForm = (tab: ServiceFormTab, title: string, description: string) => {
    const form = serviceForms[tab];
    const message = serviceFormMessage[tab];
    const submitting = submittingServiceForm[tab];
    const uploadingImage = uploadingServiceImage[tab];

    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <section className="md:col-span-2 rounded-2xl border border-base-300/70 bg-base-100 p-5 md:p-6 shadow-sm">
          <h3 className="text-base-content text-2xl font-display font-bold">{title}</h3>
          <p className="text-base-content/65 text-sm mt-1 mb-4">{description}</p>

          {message && (
            <div className={`mb-4 rounded-lg border px-3 py-2 text-sm flex items-center gap-2 ${message.type === 'success' ? 'bg-success/10 border-success/30 text-success' : 'bg-error/10 border-error/30 text-error'}`}>
              {message.type === 'success' ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
              {message.text}
            </div>
          )}

          <form onSubmit={handleServiceFormSubmit(tab)} className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <label className="space-y-1 block">
                <span className="text-xs font-semibold text-base-content/80">Your Full Name</span>
                <input value={form.fullName} onChange={(e) => updateServiceForm(tab, 'fullName', e.target.value)} required placeholder="e.g., Pasidu Mihiranga" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm text-base-content placeholder:text-base-content/45" />
              </label>
              <label className="space-y-1 block">
                <span className="text-xs font-semibold text-base-content/80">Email Address</span>
                <input value={form.email} onChange={(e) => updateServiceForm(tab, 'email', e.target.value)} required type="email" placeholder="e.g., service@example.com" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm text-base-content placeholder:text-base-content/45" />
              </label>
              <label className="space-y-1 block">
                <span className="text-xs font-semibold text-base-content/80">Phone Number (optional)</span>
                <input value={form.phone} onChange={(e) => updateServiceForm(tab, 'phone', e.target.value)} placeholder="e.g., +94 71 234 5678" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm text-base-content placeholder:text-base-content/45" />
              </label>
              <label className="space-y-1 block">
                <span className="text-xs font-semibold text-base-content/80">WhatsApp Number (optional)</span>
                <input value={form.whatsapp} onChange={(e) => updateServiceForm(tab, 'whatsapp', e.target.value)} placeholder="e.g., +94 77 123 4567" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm text-base-content placeholder:text-base-content/45" />
              </label>
            </div>

            <label className="space-y-1 block">
              <span className="text-xs font-semibold text-base-content/80">Business / Service Name</span>
              <input value={form.businessName} onChange={(e) => updateServiceForm(tab, 'businessName', e.target.value)} required placeholder="e.g., Southern Trails Transport" className="w-full h-10 rounded-lg border border-base-300 bg-base-100 px-3 text-sm text-base-content placeholder:text-base-content/45" />
            </label>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-base-content/80">Service Cover Image (optional)</p>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/avif"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) uploadServiceImage(tab, file);
                }}
                className="file-input file-input-bordered w-full h-10 rounded-lg"
              />
              {form.image && <p className="text-xs text-base-content/60">Uploaded image ready for admin review.</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <label className="space-y-1 block">
                <span className="text-xs font-semibold text-base-content/80">Service Areas</span>
                <input value={form.serviceArea} onChange={(e) => updateServiceForm(tab, 'serviceArea', e.target.value)} required placeholder="e.g., Galle, Matara (comma separated)" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm text-base-content placeholder:text-base-content/45" />
              </label>
              <label className="space-y-1 block">
                <span className="text-xs font-semibold text-base-content/80">Pricing Information</span>
                <input value={form.pricingInfo} onChange={(e) => updateServiceForm(tab, 'pricingInfo', e.target.value)} required placeholder="e.g., $30/day or LKR 8,000/night" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm text-base-content placeholder:text-base-content/45" />
              </label>
              <label className="space-y-1 block">
                <span className="text-xs font-semibold text-base-content/80">Availability</span>
                <input value={form.availability} onChange={(e) => updateServiceForm(tab, 'availability', e.target.value)} required placeholder="e.g., Daily 8:00 AM - 8:00 PM" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm text-base-content placeholder:text-base-content/45" />
              </label>
            </div>

            <label className="space-y-1 block">
              <span className="text-xs font-semibold text-base-content/80">Preferred Contact Method</span>
              <input value={form.preferredContact} onChange={(e) => updateServiceForm(tab, 'preferredContact', e.target.value)} placeholder="e.g., WhatsApp, Phone call, Email" className="w-full h-10 rounded-lg border border-base-300 bg-base-100 px-3 text-sm text-base-content placeholder:text-base-content/45" />
            </label>
            <label className="space-y-1 block">
              <span className="text-xs font-semibold text-base-content/80">Service Description</span>
              <textarea value={form.details} onChange={(e) => updateServiceForm(tab, 'details', e.target.value)} placeholder="Explain your service, key features, and why travelers should choose you." rows={4} className="w-full rounded-lg border border-base-300 bg-base-100 px-3 py-2 text-sm text-base-content placeholder:text-base-content/45 resize-none" />
            </label>

            <button
              type="submit"
              disabled={submitting || uploadingImage}
              className="w-full h-10 rounded-lg bg-primary text-primary-content text-sm font-semibold hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {uploadingImage ? 'Uploading image...' : submitting ? 'Submitting...' : 'Submit Request'}
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-base-300/70 bg-base-100 p-5 md:p-6 shadow-sm">
          <h3 className="text-base-content text-xl font-display font-bold">Service Notes</h3>
          <p className="text-base-content/70 text-sm mt-2">
            Provide complete contact and pricing details to help our team verify your request faster.
          </p>
          <p className="text-base-content/55 text-xs mt-6">
            You can submit one request per service and update it after review.
          </p>
        </section>
      </div>
    );
  };

  if (isMobileView) {
    return <MobileYourServicesPage />;
  }

  return (
    <div className="min-h-screen bg-base-100 font-sans text-base-content">
      <Header />

      <section className="relative h-[50vh] md:h-[65vh] min-h-[320px] md:min-h-[450px] flex items-end overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentHero}
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            className="absolute inset-0"
          >
            <ImageWithFallback
              src={HERO_IMAGES[currentHero]}
              alt="Your Services"
              className="h-full w-full object-cover object-[center_25%]"
              sizes="100vw"
              priority={currentHero === 0}
            />
          </motion.div>
        </AnimatePresence>

        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10 z-0" />
        <div
          className="absolute bottom-0 left-0 right-0 h-[40%] backdrop-blur-[2px] z-0"
          style={{
            maskImage: 'linear-gradient(to top, black 30%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to top, black 30%, transparent 100%)',
          }}
        />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 md:px-8 pb-8 md:pb-12 text-white">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-[11px] font-bold uppercase tracking-widest border border-white/20 mb-4">
            <ShieldCheck className="h-4 w-4" /> Service Hub
          </span>
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold font-display text-white mb-3 drop-shadow-xl leading-tight max-w-3xl">
            Your Services
          </h1>
          <p className="text-sm md:text-lg text-white/75 max-w-xl leading-relaxed">
            Discover trusted guides, transport, hotels, and restaurants in one place.
          </p>

          <div className="flex items-center gap-2 mt-6">
            {HERO_IMAGES.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentHero(i)}
                className={`h-1 rounded-full transition-all duration-500 ${i === currentHero ? 'w-8 bg-white' : 'w-2 bg-white/40 hover:bg-white/60'}`}
              />
            ))}
          </div>
        </div>
      </section>

      <div className="sticky top-20 z-40 py-4 md:py-6">
        <div className="max-w-7xl mx-auto px-3 md:px-4 flex justify-center">
          <div className="bg-base-100/90 backdrop-blur-xl border border-base-200/60 shadow-lg rounded-full p-1 md:p-1.5 flex gap-0.5 md:gap-1 overflow-x-auto max-w-full no-scrollbar">
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex items-center gap-1.5 md:gap-2 px-3.5 md:px-6 py-2 md:py-2.5 rounded-full text-xs md:text-sm font-bold transition-all duration-200 whitespace-nowrap shrink-0 ${isActive
                      ? 'bg-primary text-white shadow-md shadow-primary/25'
                      : 'text-base-content/60 hover:bg-base-200/60 hover:text-base-content'
                    }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 md:px-8 pb-24">
        <div className="mb-8 text-center max-w-2xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold font-display mb-2">{activeInfo.title}</h2>
          <p className="text-base text-base-content/60 leading-relaxed">{activeInfo.desc}</p>
        </div>

        {!loading && (
          <div className="mb-6 flex items-center justify-between">
            <p className="text-sm font-medium text-base-content/50">
              {activeCount} {activeCount === 1 ? 'service' : 'services'} found
            </p>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-base-100 rounded-2xl overflow-hidden border border-base-200/80 shadow-sm">
                <div className="aspect-[16/10] bg-base-200 animate-pulse" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-16 bg-base-200 rounded-full animate-pulse" />
                  <div className="h-5 w-3/4 bg-base-200 rounded-lg animate-pulse" />
                  <div className="h-3 w-full bg-base-200 rounded-lg animate-pulse" />
                  <div className="h-3 w-2/3 bg-base-200 rounded-lg animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            {activeTab === 'guides' && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {guides.map((guide, index) => (
                    <motion.article
                      key={guide.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.05 * index }}
                      className="rounded-2xl border border-base-300/70 bg-base-100 p-5 shadow-sm hover:shadow-md transition-shadow"
                    >
                      <div className="flex flex-col items-center text-center">
                        <div className="relative h-20 w-20 rounded-full overflow-hidden ring-2 ring-primary/25 mb-3">
                          <ImageWithFallback src={guide.image} alt={guide.name} className="h-full w-full object-cover" />
                        </div>
                        <h3 className="text-base-content font-bold text-lg leading-tight">{guide.name}</h3>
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

                        <div className="mt-4 w-full space-y-2 text-xs text-base-content/75 text-left">
                          <p className="flex items-center gap-2"><Clock className="h-3.5 w-3.5 text-primary/70" /> {guide.experience || 'Experience pending'}</p>
                          <p className="flex items-center gap-2"><DollarSign className="h-3.5 w-3.5 text-primary/70" /> ${guide.pricingAmount || 30} / day</p>
                          <p className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 text-primary/70" /> {guide.islandWide ? 'Island-wide' : (guide.workingAreas?.join(', ') || 'Working area pending')}</p>
                        </div>

                        <Link href={`/listings/${guide.id}`} className="mt-4 block w-full rounded-lg border border-base-300 bg-base-200/70 py-2 text-xs font-semibold text-base-content hover:bg-base-300/70 transition-colors text-center">
                          View Guide Details
                        </Link>
                      </div>
                    </motion.article>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <section className="md:col-span-2 rounded-2xl border border-base-300/70 bg-base-100 p-5 md:p-6 shadow-sm">
                    <h3 className="text-base-content text-2xl font-display font-bold">Become a Guide</h3>
                    <p className="text-base-content/65 text-sm mt-1 mb-4">
                      Submit a complete profile for admin review. Pricing, specialization areas, working areas, and experience are required.
                    </p>

                    {guideFormMessage && (
                      <div className={`mb-4 rounded-lg border px-3 py-2 text-sm flex items-center gap-2 ${guideFormMessage.type === 'success' ? 'bg-success/10 border-success/30 text-success' : 'bg-error/10 border-error/30 text-error'}`}>
                        {guideFormMessage.type === 'success' ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                        {guideFormMessage.text}
                      </div>
                    )}

                    <form onSubmit={handleGuideApplicationSubmit} className="space-y-3">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <label className="space-y-1 block">
                          <span className="text-xs font-semibold text-base-content/80">Full Name</span>
                          <input value={guideForm.fullName} onChange={(e) => updateGuideForm('fullName', e.target.value)} required placeholder="e.g., Nimal Perera" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm text-base-content placeholder:text-base-content/45" />
                        </label>
                        <label className="space-y-1 block">
                          <span className="text-xs font-semibold text-base-content/80">Email Address</span>
                          <input value={guideForm.email} onChange={(e) => updateGuideForm('email', e.target.value)} required type="email" placeholder="e.g., guide@example.com" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm text-base-content placeholder:text-base-content/45" />
                        </label>
                        <label className="space-y-1 block">
                          <span className="text-xs font-semibold text-base-content/80">Phone Number (optional)</span>
                          <input value={guideForm.phone} onChange={(e) => updateGuideForm('phone', e.target.value)} placeholder="e.g., +94 71 234 5678" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm text-base-content placeholder:text-base-content/45" />
                        </label>
                        <label className="space-y-1 block">
                          <span className="text-xs font-semibold text-base-content/80">WhatsApp Number (optional)</span>
                          <input value={guideForm.whatsapp} onChange={(e) => updateGuideForm('whatsapp', e.target.value)} placeholder="e.g., +94 77 123 4567" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm text-base-content placeholder:text-base-content/45" />
                        </label>
                        <label className="space-y-1 block">
                          <span className="text-xs font-semibold text-base-content/80">Languages You Speak</span>
                          <input value={guideForm.languages} onChange={(e) => updateGuideForm('languages', e.target.value)} placeholder="e.g., English, Sinhala, German" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm text-base-content placeholder:text-base-content/45" />
                        </label>
                        <label className="space-y-1 block">
                          <span className="text-xs font-semibold text-base-content/80">Certifications (optional)</span>
                          <input value={guideForm.certifications} onChange={(e) => updateGuideForm('certifications', e.target.value)} placeholder="e.g., National Tour Guide License" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm text-base-content placeholder:text-base-content/45" />
                        </label>
                      </div>

                      <label className="space-y-1 block">
                        <span className="text-xs font-semibold text-base-content/80">Specialization Areas</span>
                        <input value={guideForm.specialization} onChange={(e) => updateGuideForm('specialization', e.target.value)} required placeholder="e.g., Heritage Tours, Wildlife Safari" className="w-full h-10 rounded-lg border border-base-300 bg-base-100 px-3 text-sm text-base-content placeholder:text-base-content/45" />
                      </label>
                      <label className="space-y-1 block">
                        <span className="text-xs font-semibold text-base-content/80">Working Areas</span>
                        <input value={guideForm.workingArea} onChange={(e) => updateGuideForm('workingArea', e.target.value)} required placeholder="e.g., Galle, Matara" className="w-full h-10 rounded-lg border border-base-300 bg-base-100 px-3 text-sm text-base-content placeholder:text-base-content/45" />
                      </label>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <label className="space-y-1 block">
                          <span className="text-xs font-semibold text-base-content/80">Experience Start Year</span>
                          <input value={guideForm.experienceStartYear} onChange={(e) => updateGuideForm('experienceStartYear', e.target.value)} required type="number" min="1990" max="2100" placeholder="e.g., 2021" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm text-base-content placeholder:text-base-content/45" />
                        </label>
                        <label className="flex items-center gap-2 text-sm text-base-content/75">
                          <input checked={guideForm.islandWide} onChange={(e) => updateGuideForm('islandWide', e.target.checked)} type="checkbox" className="rounded border-base-300 bg-base-100 text-primary" />
                          Available island-wide
                        </label>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/avif"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) uploadGuideImage(file);
                          }}
                          className="file-input file-input-bordered h-10 rounded-lg border-base-300"
                        />
                      </div>

                      {guideForm.profileImage && (
                        <p className="text-xs text-base-content/60">Guide profile image uploaded and attached to your application.</p>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <label className="space-y-1 block">
                          <span className="text-xs font-semibold text-base-content/80">Pricing Amount (USD)</span>
                          <input value={guideForm.pricingAmount} onChange={(e) => updateGuideForm('pricingAmount', e.target.value)} required type="number" min="1" placeholder="e.g., 30" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm text-base-content placeholder:text-base-content/45" />
                        </label>
                        <label className="space-y-1 block">
                          <span className="text-xs font-semibold text-base-content/80">Pricing Unit</span>
                          <input value={guideForm.pricingUnit} onChange={(e) => updateGuideForm('pricingUnit', e.target.value)} required placeholder="e.g., day" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm text-base-content placeholder:text-base-content/45" />
                        </label>
                        <label className="space-y-1 block">
                          <span className="text-xs font-semibold text-base-content/80">Preferred Contact</span>
                          <input value={guideForm.preferredContact} onChange={(e) => updateGuideForm('preferredContact', e.target.value)} placeholder="e.g., WhatsApp" className="h-10 w-full rounded-lg border border-base-300 bg-base-100 px-3 text-sm text-base-content placeholder:text-base-content/45" />
                        </label>
                      </div>

                      <label className="space-y-1 block">
                        <span className="text-xs font-semibold text-base-content/80">Short Bio</span>
                        <textarea value={guideForm.bio} onChange={(e) => updateGuideForm('bio', e.target.value)} placeholder="Briefly describe your experience, strengths, and tour style." rows={4} className="w-full rounded-lg border border-base-300 bg-base-100 px-3 py-2 text-sm text-base-content placeholder:text-base-content/45 resize-none" />
                      </label>

                      <button
                        type="submit"
                        disabled={submittingGuideForm || uploadingGuideImage}
                        className="w-full h-10 rounded-lg bg-primary text-primary-content text-sm font-semibold hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        {uploadingGuideImage ? 'Uploading image...' : submittingGuideForm ? 'Submitting...' : 'Submit Application'}
                      </button>
                    </form>
                  </section>

                  <section className="rounded-2xl border border-base-300/70 bg-base-100 p-5 md:p-6 shadow-sm">
                    <h3 className="text-base-content text-xl font-display font-bold">Guide Self-Service</h3>
                    <p className="text-base-content/70 text-sm mt-2">
                      Approved guides can request profile changes, report traveler issues, or ask to leave the platform.
                    </p>
                    <p className="text-base-content/55 text-xs mt-6">
                      This account is not linked to an approved guide profile yet.
                    </p>
                  </section>
                </div>
              </div>
            )}

            {activeTab === 'transport' && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {transport.map((item, index) => (
                    <motion.article
                      key={item.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.05 * index }}
                      className="rounded-2xl border border-base-300/70 bg-base-100 p-5 shadow-sm hover:shadow-md transition-shadow"
                    >
                      <div className="flex flex-col items-center text-center">
                        <div className="relative h-20 w-20 rounded-full bg-primary/10 border border-primary/25 flex items-center justify-center mb-3 overflow-hidden">
                          {item.image ? (
                            <ImageWithFallback src={item.image} alt={item.name} className="h-full w-full object-cover" />
                          ) : (
                            <Bus className="h-8 w-8 text-primary" />
                          )}
                        </div>
                        <h3 className="text-base-content font-bold text-lg leading-tight">{item.name}</h3>
                        <p className="text-base-content/65 text-xs mt-1">Transport</p>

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
                      </div>

                      <div className="mt-4 w-full space-y-2 text-xs text-base-content/75 text-left">
                        <p className="flex items-center gap-2"><Clock className="h-3.5 w-3.5 text-primary/70" /> On-demand availability</p>
                        <p className="flex items-center gap-2"><DollarSign className="h-3.5 w-3.5 text-primary/70" /> {item.pricingRange || 'Price on request'}</p>
                        <p className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 text-primary/70" /> {item.workingAreas?.join(', ') || item.contact || 'Galle'}</p>
                      </div>

                      <Link href={`/listings/${item.id}`} className="mt-4 block w-full rounded-lg border border-base-300 bg-base-200/70 py-2 text-xs font-semibold text-base-content hover:bg-base-300/70 transition-colors text-center">
                        View Transport Details
                      </Link>
                    </motion.article>
                  ))}
                </div>

                {renderServiceForm('transport', 'Add Your Transport Service', 'Share your transport details for review and onboarding to the services directory.')}
              </div>
            )}

            {activeTab === 'hotels' && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {hotels.map((item, index) => (
                    <motion.article
                      key={item.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.05 * index }}
                      className="rounded-2xl border border-base-300/70 bg-base-100 p-5 shadow-sm hover:shadow-md transition-shadow"
                    >
                      <div className="flex flex-col items-center text-center">
                        <div className="h-20 w-20 rounded-full bg-primary/10 border border-primary/25 flex items-center justify-center mb-3">
                          <Building2 className="h-8 w-8 text-primary" />
                        </div>
                        <h3 className="text-base-content font-bold text-lg leading-tight">{item.name}</h3>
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
                      </div>

                      <div className="mt-4 w-full space-y-2 text-xs text-base-content/75 text-left">
                        <p className="flex items-center gap-2"><Clock className="h-3.5 w-3.5 text-primary/70" /> Daily check-in support</p>
                        <p className="flex items-center gap-2"><DollarSign className="h-3.5 w-3.5 text-primary/70" /> {item.pricingRange || 'Price on request'}</p>
                        <p className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 text-primary/70" /> {item.workingAreas?.join(', ') || item.contact || 'Galle'}</p>
                      </div>

                      <Link href={`/listings/${item.id}`} className="mt-4 block w-full rounded-lg border border-base-300 bg-base-200/70 py-2 text-xs font-semibold text-base-content hover:bg-base-300/70 transition-colors text-center">
                        View Hotel Details
                      </Link>
                    </motion.article>
                  ))}
                </div>

                {renderServiceForm('hotels', 'Add Your Hotel', 'Submit your stay listing details so our team can review and onboard your property.')}
              </div>
            )}

            {activeTab === 'restaurants' && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {restaurants.map((item, index) => (
                    <motion.article
                      key={item.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.05 * index }}
                      className="rounded-2xl border border-base-300/70 bg-base-100 p-5 shadow-sm hover:shadow-md transition-shadow"
                    >
                      <div className="block h-full">
                        <div className="flex flex-col items-center text-center">
                          <div className="relative h-20 w-20 rounded-full overflow-hidden ring-2 ring-primary/25 mb-3">
                            <ImageWithFallback src={item.image} alt={item.title} className="h-full w-full object-cover" />
                          </div>
                          <h3 className="text-base-content font-bold text-lg leading-tight line-clamp-2">{item.title}</h3>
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
                        </div>

                        <div className="mt-4 w-full space-y-2 text-xs text-base-content/75 text-left">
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

                {renderServiceForm('restaurants', 'Add Your Restaurant', 'Submit your restaurant details to be considered for listing and discovery highlights.')}
              </div>
            )}

            {!loading && activeCount === 0 && (
              <div className="rounded-2xl border border-base-200 bg-base-100 p-10 text-center text-base-content/60">
                No services available right now.
              </div>
            )}
          </>
        )}
      </main>

      <Footer />
      <Chatbot currentPage="guides" />
    </div>
  );
}
