'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Clock,
  Filter,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { MobileBottomNav } from './MobileBottomNav';
import { Chatbot } from '../layout/Navigation';
import { ImageWithFallback } from '../common/ImageWithFallback';
import { TargetReviewsSection } from '../reviews/PoiReviewsSection';
import { useAuth } from '../../context/AuthContext';
import { cancelGuideRequest, getMyGuideProfile, submitGuideApplication, submitGuideRequest } from '../../services/admin.service';
import { Guide, getGuides } from '../../services/trip.service';

type GuideRequestType = 'PROFILE_UPDATE' | 'UNSIGN' | 'SUPPORT';

interface MyGuideProfile {
  application?: any;
  guide?: Guide;
  requests?: Array<{
    id: string;
    type: GuideRequestType;
    status: string;
    subject: string;
    reason?: string;
    createdAt: string;
  }>;
}

const currentYear = new Date().getFullYear();

const buildPricingInfo = (amount: number, currency = 'USD', unit = 'day') => `${currency} ${amount}/${unit}`;

const formatPricingLabel = (guide: Guide) => {
  const currency = (guide.pricingCurrency || 'USD').trim().toUpperCase();
  const unit = (guide.pricingUnit || 'day').trim().toLowerCase();

  if (typeof guide.pricingAmount === 'number' && guide.pricingAmount > 0) {
    return currency === 'USD'
      ? `$${guide.pricingAmount}/${unit}`
      : `${currency} ${guide.pricingAmount}/${unit}`;
  }

  const range = (guide.pricingRange || '').trim();
  if (!range) {
    return 'Price on request';
  }

  if (/^\d+(\.\d+)?$/.test(range)) {
    return currency === 'USD' ? `$${range}/${unit}` : `${currency} ${range}/${unit}`;
  }

  const usdMatch = range.match(/^USD\s+(\d+(?:\.\d+)?)(?:\s*\/\s*(\w+)|\s+per\s+(\w+))?$/i);
  if (usdMatch) {
    const matchedUnit = (usdMatch[2] || usdMatch[3] || unit).toLowerCase();
    return `$${usdMatch[1]}/${matchedUnit}`;
  }

  return range.replace(/\s+per\s+/i, '/');
};

const clampRating = (rating?: number) => {
  if (typeof rating !== 'number' || Number.isNaN(rating)) return 0;
  return Math.min(5, Math.max(0, rating));
};

const getExperienceLabel = (guide: Partial<Guide> & { experienceStartYear?: number }) => {
  if (guide.experienceStartYear) {
    const years = Math.max(currentYear - guide.experienceStartYear, 0);
    return `${years} year${years === 1 ? '' : 's'} experience`;
  }
  return guide.experience || 'Experience pending';
};

const normalizePhone = (value?: string) => (value || '').replace(/[^\d+]/g, '');

const getContactActions = (guide: Guide) => {
  const actions: Array<{ href: string; label: string; icon: React.ReactNode }> = [];
  const whatsapp = normalizePhone(guide.whatsapp || guide.phone);
  const phone = normalizePhone(guide.phone);

  if (whatsapp) {
    actions.push({
      href: `https://wa.me/${whatsapp.replace(/^\+/, '')}`,
      label: 'WhatsApp',
      icon: <MessageCircle className="h-4 w-4" />,
    });
  }

  if (guide.email) {
    actions.push({
      href: `mailto:${guide.email}?subject=${encodeURIComponent(`Guide enquiry for ${guide.name}`)}`,
      label: 'Email',
      icon: <Mail className="h-4 w-4" />,
    });
  }

  if (phone) {
    actions.push({
      href: `tel:${phone}`,
      label: 'Call',
      icon: <Phone className="h-4 w-4" />,
    });
  }

  return actions;
};

const initialApplyForm = {
  fullName: '',
  email: '',
  phone: '',
  whatsapp: '',
  languages: 'English,Sinhala',
  certifications: '',
  specializationAreas: 'Heritage Tours',
  workingAreas: 'Galle',
  islandWide: false,
  experienceStartYear: String(Math.max(currentYear - 3, 2000)),
  profileImage: '',
  preferredContact: 'whatsapp',
  pricingAmount: '7',
  pricingCurrency: 'USD',
  pricingUnit: 'day',
  bio: '',
};

export function MobileGuidesPage() {
  const { user, loading: authLoading, logout } = useAuth();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [guides, setGuides] = useState<Guide[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedGuideId, setSelectedGuideId] = useState<string | null>(null);

  const [applyLoading, setApplyLoading] = useState(false);
  const [applyMessage, setApplyMessage] = useState('');
  const [applyForm, setApplyForm] = useState(initialApplyForm);

  const [guideProfile, setGuideProfile] = useState<MyGuideProfile | null>(null);
  const [guideProfileLoading, setGuideProfileLoading] = useState(false);
  const [guideRequestMessage, setGuideRequestMessage] = useState('');
  const [guideRequestLoading, setGuideRequestLoading] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement | null>(null);

  const [profileRequestForm, setProfileRequestForm] = useState({
    fullName: '',
    bio: '',
    specializationAreas: '',
    workingAreas: '',
    islandWide: false,
    experienceStartYear: '',
    image: '',
    languages: '',
    email: '',
    phone: '',
    whatsapp: '',
    contactPreference: 'whatsapp',
    pricingAmount: '',
    pricingCurrency: 'USD',
    pricingUnit: 'day',
  });
  const [supportForm, setSupportForm] = useState({ subject: '', message: '' });
  const [unsignReason, setUnsignReason] = useState('');

  useEffect(() => {
    getGuides('galle')
      .then((items) => setGuides(items))
      .catch(() => setGuides([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!user) return;
    setGuideProfileLoading(true);
    getMyGuideProfile()
      .then((data) => {
        setGuideProfile(data);
        const guide = data.guide;
        const application = data.application;
        const source = guide || application;
        if (source) {
          setProfileRequestForm({
            fullName: source.name || source.fullName || '',
            bio: source.bio || source.description || '',
            specializationAreas: (source.specializationAreas || []).join(', '),
            workingAreas: (source.workingAreas || source.coverageArea || []).join(', '),
            islandWide: Boolean(source.islandWide),
            experienceStartYear: source.experienceStartYear ? String(source.experienceStartYear) : '',
            image: source.image || source.profileImage || '',
            languages: (source.languages || []).join(', '),
            email: source.email || application?.email || user.email,
            phone: source.phone || application?.phone || '',
            whatsapp: source.whatsapp || application?.whatsapp || '',
            contactPreference: source.contactPreference || application?.preferredContact || 'whatsapp',
            pricingAmount: source.pricingAmount ? String(source.pricingAmount) : '',
            pricingCurrency: source.pricingCurrency || application?.pricingCurrency || 'USD',
            pricingUnit: source.pricingUnit || application?.pricingUnit || 'day',
          });
        }
      })
      .catch(() => setGuideProfile(null))
      .finally(() => setGuideProfileLoading(false));
  }, [user]);

  useEffect(() => {
    if (!isProfileMenuOpen) return;

    const handleOutsidePointer = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;
      if (profileMenuRef.current && !profileMenuRef.current.contains(target)) {
        setIsProfileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsidePointer);
    document.addEventListener('touchstart', handleOutsidePointer);

    return () => {
      document.removeEventListener('mousedown', handleOutsidePointer);
      document.removeEventListener('touchstart', handleOutsidePointer);
    };
  }, [isProfileMenuOpen]);

  const specializations = useMemo(
    () => ['All', ...Array.from(new Set(guides.flatMap((g) => g.specializationAreas?.length ? g.specializationAreas : g.specialization ? [g.specialization] : [])))],
    [guides],
  );

  const filteredGuides = useMemo(() => {
    const query = search.trim().toLowerCase();
    return guides.filter((guide) => {
      const specializationMatch =
        filter === 'All' ||
        (guide.specializationAreas || []).includes(filter) ||
        guide.specialization === filter;

      if (!specializationMatch) return false;
      if (!query) return true;

      return [
        guide.name,
        guide.description,
        guide.bio,
        ...(guide.languages || []),
        ...(guide.specializationAreas || []),
        ...(guide.workingAreas || []),
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query));
    });
  }, [filter, guides, search]);

  const pendingUnsignRequest = guideProfile?.requests?.find((request) => request.type === 'UNSIGN' && request.status === 'PENDING');
  const isGuideUser = Boolean(guideProfile?.guide || guideProfile?.application?.status === 'APPROVED');
  const profilePricingPreview = buildPricingInfo(Number(profileRequestForm.pricingAmount || 0), profileRequestForm.pricingCurrency, profileRequestForm.pricingUnit);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setApplyLoading(true);
    setApplyMessage('');
    try {
      const pricingAmount = Number(applyForm.pricingAmount);
      await submitGuideApplication({
        fullName: applyForm.fullName.trim(),
        email: applyForm.email.trim(),
        phone: applyForm.phone.trim() || undefined,
        whatsapp: applyForm.whatsapp.trim() || undefined,
        languages: applyForm.languages.split(',').map((x) => x.trim()).filter(Boolean),
        certifications: applyForm.certifications.split(',').map((x) => x.trim()).filter(Boolean),
        specializationAreas: applyForm.specializationAreas.split(',').map((x) => x.trim()).filter(Boolean),
        workingAreas: applyForm.workingAreas.split(',').map((x) => x.trim()).filter(Boolean),
        islandWide: applyForm.islandWide,
        coverageArea: applyForm.workingAreas.split(',').map((x) => x.trim()).filter(Boolean),
        experienceStartYear: Number(applyForm.experienceStartYear),
        profileImage: applyForm.profileImage.trim() || undefined,
        preferredContact: applyForm.preferredContact,
        pricingAmount,
        pricingCurrency: applyForm.pricingCurrency,
        pricingUnit: applyForm.pricingUnit,
        pricingInfo: buildPricingInfo(pricingAmount, applyForm.pricingCurrency, applyForm.pricingUnit),
        bio: applyForm.bio.trim() || undefined,
      });
      setApplyMessage('Application submitted. The admin team will review your guide profile.');
      setApplyForm(initialApplyForm);
    } catch (err: any) {
      setApplyMessage(err.message || 'Failed to submit application.');
    } finally {
      setApplyLoading(false);
    }
  };

  const submitGuideLifecycleRequest = async (type: GuideRequestType, payload: Record<string, unknown>) => {
    setGuideRequestLoading(true);
    setGuideRequestMessage('');
    try {
      await submitGuideRequest({ type, ...payload });
      setGuideRequestMessage('Request sent to admin for review.');
      const refreshed = await getMyGuideProfile();
      setGuideProfile(refreshed);
    } catch (err: any) {
      setGuideRequestMessage(err.message || 'Failed to send request.');
    } finally {
      setGuideRequestLoading(false);
    }
  };

  const handleProfileUpdateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitGuideLifecycleRequest('PROFILE_UPDATE', {
      subject: 'Guide profile update request',
      reason: 'Guide requested changes to public profile and working setup.',
      fullName: profileRequestForm.fullName.trim(),
      bio: profileRequestForm.bio.trim(),
      specializationAreas: profileRequestForm.specializationAreas.split(',').map((item) => item.trim()).filter(Boolean),
      workingAreas: profileRequestForm.workingAreas.split(',').map((item) => item.trim()).filter(Boolean),
      islandWide: profileRequestForm.islandWide,
      experienceStartYear: Number(profileRequestForm.experienceStartYear),
      image: profileRequestForm.image.trim() || undefined,
      languages: profileRequestForm.languages.split(',').map((item) => item.trim()).filter(Boolean),
      email: profileRequestForm.email.trim(),
      phone: profileRequestForm.phone.trim() || undefined,
      whatsapp: profileRequestForm.whatsapp.trim() || undefined,
      contactPreference: profileRequestForm.contactPreference,
      pricingAmount: Number(profileRequestForm.pricingAmount),
      pricingCurrency: profileRequestForm.pricingCurrency,
      pricingUnit: profileRequestForm.pricingUnit,
    });
  };

  const handleSupportRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitGuideLifecycleRequest('SUPPORT', {
      subject: supportForm.subject.trim(),
      message: supportForm.message.trim(),
      reason: 'Guide support / traveler issue report',
    });
    setSupportForm({ subject: '', message: '' });
  };

  const handleUnsignRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitGuideLifecycleRequest('UNSIGN', {
      subject: 'Guide offboarding request',
      reason: unsignReason.trim(),
      message: 'Guide asked to be removed from public guide availability until admin review.',
    });
    setUnsignReason('');
  };

  const undoUnsignRequest = async () => {
    if (!pendingUnsignRequest) return;
    setGuideRequestLoading(true);
    setGuideRequestMessage('');
    try {
      await cancelGuideRequest(pendingUnsignRequest.id);
      setGuideRequestMessage('Pending unsign request cancelled.');
      const refreshed = await getMyGuideProfile();
      setGuideProfile(refreshed);
    } catch (err: any) {
      setGuideRequestMessage(err.message || 'Failed to cancel request.');
    } finally {
      setGuideRequestLoading(false);
    }
  };

  return (
    <div className="mobile-guides-page min-h-screen bg-base-200/30 pb-28 font-sans">
      <div className="sticky top-0 z-40 border-b border-base-300/40 bg-base-100/85 backdrop-blur-2xl">
        <div className="px-5 pb-3 pt-4">
          <div className="flex items-center justify-between">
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
                <div className="relative" ref={profileMenuRef}>
                  <button
                    type="button"
                    onClick={() => setIsProfileMenuOpen((prev) => !prev)}
                    className="flex items-center gap-2 rounded-2xl border border-base-300/70 bg-base-100/85 px-2.5 py-2 shadow-sm"
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-white overflow-hidden">
                      {user.avatarUrl ? (
                        <Image src={user.avatarUrl} alt="User avatar" width={24} height={24} className="h-full w-full object-cover" />
                      ) : (
                        user.email.charAt(0).toUpperCase()
                      )}
                    </span>
                    <span className="max-w-[72px] truncate text-xs font-bold text-base-content/80">{user.email.split('@')[0]}</span>
                  </button>
                  {isProfileMenuOpen && (
                    <ul className="absolute right-0 z-[70] mt-3 w-52 rounded-box border border-base-200 bg-base-100 p-2 text-base-content shadow-lg">
                      <li>
                        <Link href="/profile" className="block rounded-lg px-3 py-2 text-sm" onClick={() => setIsProfileMenuOpen(false)}>My Profile</Link>
                      </li>
                      <li>
                        <Link href="/itinerary" className="block rounded-lg px-3 py-2 text-sm" onClick={() => setIsProfileMenuOpen(false)}>My Trips</Link>
                      </li>
                      {(user.role === 'ADMIN' || user.role === 'SUPERADMIN') && (
                        <li>
                          <Link href="/admin" className="block rounded-lg px-3 py-2 text-sm" onClick={() => setIsProfileMenuOpen(false)}>Admin Dashboard</Link>
                        </li>
                      )}
                      <div className="my-1 h-px bg-base-200" />
                      <li>
                        <button
                          onClick={() => {
                            setIsProfileMenuOpen(false);
                            logout();
                          }}
                          className="w-full rounded-lg px-3 py-2 text-left text-sm text-error"
                        >
                          Sign Out
                        </button>
                      </li>
                    </ul>
                  )}
                </div>
              ) : null}
            </div>
          </div>
        </div>
        <div className="h-[1px] bg-gradient-to-r from-transparent via-base-content/[0.1] to-transparent" />
      </div>

      <main className="space-y-4 px-5 py-5">
        <section className="rounded-3xl border border-base-200 bg-base-100 p-5 shadow-sm">
          <p className="text-[10px] font-bold uppercase tracking-widest text-secondary">Local Experts</p>
          <h1 className="mt-1 text-2xl font-display font-bold text-base-content">Certified Guides</h1>
          <p className="mt-2 text-sm text-base-content/65">
            Explore Sri Lanka with multilingual verified guides. Filter by specialization and contact the right expert directly.
          </p>

          <div className="mt-3 flex items-center gap-2 rounded-2xl border border-base-300/70 bg-base-100 px-3">
            <Search className="h-4 w-4 text-base-content/40" />
            <input
              className="w-full bg-transparent py-2.5 text-sm text-base-content placeholder:text-base-content/45 focus:outline-none"
              placeholder="Search by name, language, area..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="mt-3 flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-base-300/70 bg-base-100 text-base-content/45">
              <Filter className="h-4 w-4" />
            </div>
            <div className="flex flex-1 overflow-x-auto snap-x gap-2 pb-1 pr-1 scrollbar-hide">
              {specializations.map((spec) => (
                <button
                  key={spec}
                  onClick={() => setFilter(spec)}
                  className={`snap-start shrink-0 rounded-full border px-4 py-1.5 text-sm font-bold transition-all ${
                    filter === spec
                      ? 'border-primary bg-primary text-white shadow-md shadow-primary/20'
                      : 'border-base-300/60 bg-base-100 text-base-content/75'
                  }`}
                >
                  {spec}
                </button>
              ))}
            </div>
          </div>
        </section>

        {loading ? (
          <div className="flex justify-center py-8">
            <span className="loading loading-spinner loading-lg text-primary" />
          </div>
        ) : filteredGuides.length === 0 ? (
          <div className="rounded-3xl border border-base-200 bg-base-100 p-10 text-center shadow-sm">
            <p className="text-sm text-base-content/60">No guides found for this selection.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredGuides.map((guide, index) => {
              const rating = clampRating(guide.rating);
              const actions = getContactActions(guide);
              const isSelected = selectedGuideId === guide.id;

              return (
                <motion.div
                  key={guide.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.04, duration: 0.28 }}
                  className={`overflow-hidden rounded-3xl border bg-base-100 p-4 shadow-sm ${isSelected ? 'border-primary/40' : 'border-base-200'}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-base-300">
                      <ImageWithFallback src={guide.image} alt={guide.name} className="h-full w-full object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-base font-display font-bold text-base-content">{guide.name}</h3>
                      <p className="truncate text-xs font-semibold text-primary">
                        {guide.specializationAreas?.join(', ') || guide.specialization || 'General Guide'}
                      </p>
                      <div className="mt-1 flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={`h-3.5 w-3.5 ${i < Math.round(rating) ? 'fill-secondary text-secondary' : 'text-base-300'}`} />
                        ))}
                        <span className="ml-1 text-[11px] text-base-content/60">{rating.toFixed(1)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 grid gap-1.5 text-xs text-base-content/70">
                    <span className="flex items-center gap-2"><Clock className="h-3.5 w-3.5" />{getExperienceLabel(guide)}</span>
                    <span className="flex items-center gap-2 text-secondary"><ShieldCheck className="h-3.5 w-3.5" />{formatPricingLabel(guide)}</span>
                    <span className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5" />{guide.islandWide ? 'Island-wide' : (guide.workingAreas?.join(', ') || 'Working area pending')}</span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {(guide.languages || []).map((lang) => (
                      <span key={lang} className="flex items-center gap-1 rounded-full bg-primary/10 px-2 py-1 text-[10px] font-bold text-primary">
                        <Globe className="h-3 w-3" />
                        {lang}
                      </span>
                    ))}
                  </div>

                  <button
                    onClick={() => setSelectedGuideId(isSelected ? null : guide.id)}
                    className="btn btn-outline btn-primary mt-3 w-full"
                  >
                    {isSelected ? 'Hide Details' : 'View Guide Details'}
                  </button>

                  {isSelected && (
                    <div className="mt-3 space-y-3 rounded-2xl bg-base-200/45 p-3">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-base-content/45">Bio</p>
                        <p className="mt-1 text-sm text-base-content/75">{guide.bio || guide.description || 'No bio yet.'}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-base-content/45">Contact</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {actions.length > 0 ? actions.map((action) => (
                            <a key={action.label} href={action.href} target="_blank" rel="noreferrer" className="btn btn-sm">
                              {action.icon}
                              {action.label}
                            </a>
                          )) : <p className="text-xs text-base-content/55">No contact method published yet.</p>}
                        </div>
                      </div>
                      <TargetReviewsSection
                        targetType="LISTING"
                        targetId={guide.id}
                        title="Guide Reviews"
                        className="mt-0"
                      />
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}

        <section className="rounded-3xl border border-base-200 bg-base-100 p-5 shadow-sm">
          <details className="group" open>
            <summary className="cursor-pointer list-none text-lg font-display font-bold text-base-content">
              Become a Guide
            </summary>
            <p className="mt-1 text-xs text-base-content/60">Submit your profile for admin review.</p>
            <form onSubmit={handleApply} className="mt-4 grid grid-cols-1 gap-3">
              <input className="input input-bordered" placeholder="Full name" value={applyForm.fullName} onChange={(e) => setApplyForm((v) => ({ ...v, fullName: e.target.value }))} required />
              <input className="input input-bordered" placeholder="Email" type="email" value={applyForm.email} onChange={(e) => setApplyForm((v) => ({ ...v, email: e.target.value }))} required />
              <input className="input input-bordered" placeholder="Languages (comma separated)" value={applyForm.languages} onChange={(e) => setApplyForm((v) => ({ ...v, languages: e.target.value }))} required />
              <input className="input input-bordered" placeholder="Specialized areas (comma separated)" value={applyForm.specializationAreas} onChange={(e) => setApplyForm((v) => ({ ...v, specializationAreas: e.target.value }))} required />
              <input className="input input-bordered" placeholder="Working areas (comma separated)" value={applyForm.workingAreas} onChange={(e) => setApplyForm((v) => ({ ...v, workingAreas: e.target.value }))} required />
              <div className="grid grid-cols-1 gap-2">
                <input className="input input-bordered" placeholder="Profile image URL" value={applyForm.profileImage} onChange={(e) => setApplyForm((v) => ({ ...v, profileImage: e.target.value }))} />
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input className="input input-bordered" placeholder="Price" type="number" min="1" value={applyForm.pricingAmount} onChange={(e) => setApplyForm((v) => ({ ...v, pricingAmount: e.target.value }))} required />
                  <select className="select select-bordered" value={applyForm.pricingUnit} onChange={(e) => setApplyForm((v) => ({ ...v, pricingUnit: e.target.value }))}>
                    <option value="day">per day</option>
                    <option value="tour">per tour</option>
                    <option value="hour">per hour</option>
                  </select>
                </div>
              </div>
              <select className="select select-bordered" value={applyForm.preferredContact} onChange={(e) => setApplyForm((v) => ({ ...v, preferredContact: e.target.value }))}>
                <option value="whatsapp">Preferred contact: WhatsApp</option>
                <option value="email">Preferred contact: Email</option>
                <option value="phone">Preferred contact: Phone</option>
              </select>
              <label className="label cursor-pointer justify-start gap-3 rounded-xl border border-base-300 px-4">
                <input type="checkbox" className="checkbox checkbox-primary" checked={applyForm.islandWide} onChange={(e) => setApplyForm((v) => ({ ...v, islandWide: e.target.checked }))} />
                <span className="label-text">Available island-wide</span>
              </label>
              <textarea className="textarea textarea-bordered" rows={3} placeholder="Short bio" value={applyForm.bio} onChange={(e) => setApplyForm((v) => ({ ...v, bio: e.target.value }))} />
              <button className="btn btn-primary" disabled={applyLoading} type="submit">{applyLoading ? 'Submitting...' : 'Submit Application'}</button>
            </form>
            {applyMessage && <p className="mt-3 text-sm text-base-content/70">{applyMessage}</p>}
          </details>
        </section>

        <section className="rounded-3xl border border-base-200 bg-base-100 p-5 shadow-sm">
          <h2 className="text-lg font-display font-bold text-base-content">Guide Self-Service</h2>
          <p className="mt-1 text-xs text-base-content/60">For approved guides to request profile changes or support.</p>

          {guideProfileLoading ? (
            <div className="mt-4 flex justify-center"><span className="loading loading-spinner text-primary" /></div>
          ) : !user ? (
            <p className="mt-4 text-sm text-base-content/65">Sign in with your guide account to manage your profile.</p>
          ) : !isGuideUser ? (
            <p className="mt-4 text-sm text-base-content/65">This account is not linked to an approved guide profile yet.</p>
          ) : (
            <div className="mt-4 space-y-4">
              <form onSubmit={handleProfileUpdateRequest} className="space-y-3 rounded-2xl bg-base-200/45 p-4">
                <h3 className="text-sm font-semibold text-base-content">Profile Change Request</h3>
                <input className="input input-bordered w-full" placeholder="Display name" value={profileRequestForm.fullName} onChange={(e) => setProfileRequestForm((v) => ({ ...v, fullName: e.target.value }))} />
                <textarea className="textarea textarea-bordered w-full" rows={3} placeholder="Bio" value={profileRequestForm.bio} onChange={(e) => setProfileRequestForm((v) => ({ ...v, bio: e.target.value }))} />
                <input className="input input-bordered w-full" placeholder="Specialized areas" value={profileRequestForm.specializationAreas} onChange={(e) => setProfileRequestForm((v) => ({ ...v, specializationAreas: e.target.value }))} />
                <input className="input input-bordered w-full" placeholder="Working areas" value={profileRequestForm.workingAreas} onChange={(e) => setProfileRequestForm((v) => ({ ...v, workingAreas: e.target.value }))} />
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input className="input input-bordered" placeholder="Price" type="number" min="1" value={profileRequestForm.pricingAmount} onChange={(e) => setProfileRequestForm((v) => ({ ...v, pricingAmount: e.target.value }))} />
                  <select className="select select-bordered" value={profileRequestForm.pricingUnit} onChange={(e) => setProfileRequestForm((v) => ({ ...v, pricingUnit: e.target.value }))}>
                    <option value="day">per day</option>
                    <option value="tour">per tour</option>
                    <option value="hour">per hour</option>
                  </select>
                </div>
                <div className="rounded-xl bg-primary/8 px-4 py-3 text-xs font-semibold text-primary">Pricing preview: {profilePricingPreview.replace('/', ' per ')}</div>
                <button className="btn btn-primary" disabled={guideRequestLoading} type="submit">Request Profile Update</button>
              </form>

              <form onSubmit={handleSupportRequest} className="space-y-3 rounded-2xl bg-base-200/45 p-4">
                <h3 className="text-sm font-semibold text-base-content">Traveler Problem Report</h3>
                <input className="input input-bordered w-full" placeholder="Subject" value={supportForm.subject} onChange={(e) => setSupportForm((v) => ({ ...v, subject: e.target.value }))} required />
                <textarea className="textarea textarea-bordered w-full" rows={3} placeholder="Describe issue" value={supportForm.message} onChange={(e) => setSupportForm((v) => ({ ...v, message: e.target.value }))} required />
                <button className="btn btn-outline btn-primary" disabled={guideRequestLoading} type="submit">Submit to Admin</button>
              </form>

              <form onSubmit={handleUnsignRequest} className="space-y-3 rounded-2xl border border-warning/30 bg-warning/10 p-4">
                <h3 className="text-sm font-semibold text-base-content">Leave the Platform</h3>
                <textarea className="textarea textarea-bordered w-full" rows={3} placeholder="Reason for leaving" value={unsignReason} onChange={(e) => setUnsignReason(e.target.value)} required disabled={Boolean(pendingUnsignRequest)} />
                <div className="flex flex-wrap gap-2">
                  <button className="btn btn-warning" disabled={guideRequestLoading || Boolean(pendingUnsignRequest)} type="submit">Request Unsign</button>
                  {pendingUnsignRequest && (
                    <button className="btn btn-ghost" type="button" disabled={guideRequestLoading} onClick={undoUnsignRequest}>Undo Pending Unsign</button>
                  )}
                </div>
              </form>
            </div>
          )}

          {guideRequestMessage && <p className="mt-4 text-sm text-base-content/70">{guideRequestMessage}</p>}
        </section>
      </main>

      <Chatbot currentPage="guides" />
      <MobileBottomNav />
    </div>
  );
}
