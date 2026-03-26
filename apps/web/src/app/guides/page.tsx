'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Star, Globe, Clock, Filter, MessageCircle, Mail, Phone, MapPin, ShieldCheck } from 'lucide-react';
import { Header, Footer, Chatbot } from '../../components/layout/Navigation';
import { MobileGuidesPage } from '../../components/mobile/MobileGuidesPage';
import { ImageWithFallback } from '../../components/common/ImageWithFallback';
import { TargetReviewsSection } from '../../components/reviews/PoiReviewsSection';
import { getGuides, Guide } from '../../services/trip.service';
import { cancelGuideRequest, getMyGuideProfile, submitGuideApplication, submitGuideRequest } from '../../services/admin.service';
import { useAuth } from '../../context/AuthContext';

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

export default function GuidesPage() {
  const { user } = useAuth();
  const [isMobileView, setIsMobileView] = useState(false);
  const [filter, setFilter] = useState('All');
  const [guides, setGuides] = useState<Guide[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedGuideId, setSelectedGuideId] = useState<string | null>(null);
  const [applyLoading, setApplyLoading] = useState(false);
  const [applyMessage, setApplyMessage] = useState('');
  const [guideProfile, setGuideProfile] = useState<MyGuideProfile | null>(null);
  const [guideProfileLoading, setGuideProfileLoading] = useState(false);
  const [guideRequestMessage, setGuideRequestMessage] = useState('');
  const [guideRequestLoading, setGuideRequestLoading] = useState(false);
  const [applyForm, setApplyForm] = useState(initialApplyForm);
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
    if (typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(max-width: 1023px)');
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

  const specializations = useMemo(
    () => ['All', ...Array.from(new Set(guides.flatMap((g) => g.specializationAreas?.length ? g.specializationAreas : g.specialization ? [g.specialization] : [])))],
    [guides],
  );

  const filteredGuides = filter === 'All'
    ? guides
    : guides.filter((guide) => (guide.specializationAreas || []).includes(filter) || guide.specialization === filter);

  const profilePricingPreview = buildPricingInfo(Number(profileRequestForm.pricingAmount || 0), profileRequestForm.pricingCurrency, profileRequestForm.pricingUnit);
  const pendingUnsignRequest = guideProfile?.requests?.find((request) => request.type === 'UNSIGN' && request.status === 'PENDING');
  const isGuideUser = Boolean(guideProfile?.guide || guideProfile?.application?.status === 'APPROVED');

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

  if (isMobileView) {
    return <MobileGuidesPage />;
  }

  return (
    <div className="guides-page min-h-screen flex flex-col bg-base-100 font-sans">
      <Header />

      <section className="relative overflow-hidden bg-primary pb-20 pt-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-secondary">Local Experts</p>
          <h1 className="mb-4 text-4xl font-bold text-white font-display md:text-5xl">Certified Guides</h1>
          <p className="max-w-2xl text-lg text-white/70">
            Explore Sri Lanka with experienced multilingual guides. Profiles include specialization areas, working areas, verified contact methods, and per-day pricing.
          </p>
        </div>
      </section>

      <div className="guides-filter-shell sticky top-20 z-30 border-b border-base-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-3 overflow-x-auto">
            <Filter className="h-4 w-4 shrink-0 text-base-content/40" />
            {specializations.map((spec) => (
              <button
                key={spec}
                onClick={() => setFilter(spec)}
                className={`guides-filter-chip rounded-full px-4 py-2 text-sm font-bold transition-all ${
                  filter === spec ? 'bg-primary text-white' : 'bg-base-200/50 text-base-content/60 hover:bg-base-200'
                }`}
              >
                {spec}
              </button>
            ))}
          </div>
        </div>
      </div>

      <main className="flex-1 px-4 py-12">
        <div className="max-w-7xl mx-auto space-y-16">
          {loading && (
            <div className="flex justify-center py-8">
              <span className="loading loading-spinner loading-lg text-primary" />
            </div>
          )}

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3">
            {filteredGuides.map((guide, index) => {
              const rating = clampRating(guide.rating);
              const actions = getContactActions(guide);
              const isSelected = selectedGuideId === guide.id;
              return (
                <motion.div
                  key={guide.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.06, duration: 0.35 }}
                  className={`guides-card overflow-hidden rounded-3xl border bg-white shadow-sm transition-all ${isSelected ? 'border-primary shadow-lg' : 'border-base-200'}`}
                >
                  <div className="p-8">
                    <div className="guides-avatar-ring relative mx-auto mb-5 h-24 w-24 overflow-hidden rounded-full ring-4 ring-primary/10">
                      <ImageWithFallback src={guide.image} alt={guide.name} className="h-full w-full object-cover" />
                    </div>
                    <div className="text-center">
                      <h3 className="guides-name mb-1 text-xl font-bold text-base-content font-display">{guide.name}</h3>
                      <p className="mb-4 text-sm font-bold text-accent">
                        {(guide.specializationAreas?.join(', ') || guide.specialization || 'General Guide')}
                      </p>
                    </div>

                    <div className="mb-4 flex justify-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`h-4 w-4 ${i < Math.round(rating) ? 'fill-secondary text-secondary' : 'text-base-200'}`} />
                      ))}
                      <span className="ml-1 text-sm text-base-content/50">{rating.toFixed(1)}</span>
                    </div>

                    <div className="mb-5 flex flex-wrap justify-center gap-2">
                      {guide.languages?.map((lang) => (
                        <span key={lang} className="guides-lang-pill flex items-center gap-1 rounded-full bg-primary/5 px-2.5 py-1 text-[10px] font-bold text-primary">
                          <Globe className="h-3 w-3" />
                          {lang}
                        </span>
                      ))}
                    </div>

                    <div className="guides-meta mb-4 grid gap-2 text-sm text-base-content/60">
                      <span className="flex items-center justify-center gap-2">
                        <Clock className="h-4 w-4" />
                        {getExperienceLabel(guide)}
                      </span>
                      <span className="flex items-center justify-center gap-2 font-bold text-secondary">
                        <ShieldCheck className="h-4 w-4" />
                        {formatPricingLabel(guide)}
                      </span>
                      <span className="flex items-center justify-center gap-2">
                        <MapPin className="h-4 w-4" />
                        {guide.islandWide ? 'Island-wide' : (guide.workingAreas?.join(', ') || 'Working area pending')}
                      </span>
                    </div>

                    <button
                      onClick={() => setSelectedGuideId(isSelected ? null : guide.id)}
                      className="btn btn-outline btn-primary w-full"
                    >
                      {isSelected ? 'Hide Details' : 'View Guide Details'}
                    </button>

                    {isSelected && (
                      <div className="guides-detail-panel mt-5 space-y-4 rounded-2xl bg-base-100 p-4">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-base-content/40">Bio</p>
                          <p className="mt-1 text-sm leading-relaxed text-base-content/70">{guide.bio || guide.description || 'No bio yet.'}</p>
                        </div>
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-base-content/40">Specialized Areas</p>
                          <p className="mt-1 text-sm text-base-content/70">{guide.specializationAreas?.join(', ') || guide.specialization || 'General guiding'}</p>
                        </div>
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-base-content/40">Contact</p>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {actions.length > 0 ? actions.map((action) => (
                              <a key={action.label} href={action.href} target="_blank" rel="noreferrer" className="btn btn-sm">
                                {action.icon}
                                {action.label}
                              </a>
                            )) : <p className="text-sm text-base-content/50">No contact method published yet.</p>}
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
                  </div>
                </motion.div>
              );
            })}
          </div>

          {!loading && filteredGuides.length === 0 && (
            <div className="py-20 text-center">
              <p className="text-lg text-base-content/50">No guides found for this specialization.</p>
            </div>
          )}

          <div className="grid gap-10 xl:grid-cols-[1.15fr_0.85fr]">
            <div className="guides-surface-panel rounded-3xl border border-base-200 bg-white p-6 shadow-sm md:p-8">
              <h2 className="mb-2 text-2xl font-bold font-display">Become a Guide</h2>
              <p className="mb-6 text-sm text-base-content/60">
                Submit a complete profile for admin review. Pricing, specialization areas, working areas, and experience are required.
              </p>

              <form onSubmit={handleApply} className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <input className="input input-bordered" placeholder="Full name" value={applyForm.fullName} onChange={(e) => setApplyForm((v) => ({ ...v, fullName: e.target.value }))} required />
                <input className="input input-bordered" placeholder="Email" type="email" value={applyForm.email} onChange={(e) => setApplyForm((v) => ({ ...v, email: e.target.value }))} required />
                <input className="input input-bordered" placeholder="Phone" value={applyForm.phone} onChange={(e) => setApplyForm((v) => ({ ...v, phone: e.target.value }))} />
                <input className="input input-bordered" placeholder="WhatsApp" value={applyForm.whatsapp} onChange={(e) => setApplyForm((v) => ({ ...v, whatsapp: e.target.value }))} />
                <input className="input input-bordered" placeholder="Languages (comma separated)" value={applyForm.languages} onChange={(e) => setApplyForm((v) => ({ ...v, languages: e.target.value }))} required />
                <input className="input input-bordered" placeholder="Certifications (comma separated)" value={applyForm.certifications} onChange={(e) => setApplyForm((v) => ({ ...v, certifications: e.target.value }))} />
                <input className="input input-bordered md:col-span-2" placeholder="Specialized areas (comma separated)" value={applyForm.specializationAreas} onChange={(e) => setApplyForm((v) => ({ ...v, specializationAreas: e.target.value }))} required />
                <input className="input input-bordered md:col-span-2" placeholder="Working areas (comma separated)" value={applyForm.workingAreas} onChange={(e) => setApplyForm((v) => ({ ...v, workingAreas: e.target.value }))} required />
                <input className="input input-bordered" placeholder="Experience start year" type="number" min="1980" max={currentYear} value={applyForm.experienceStartYear} onChange={(e) => setApplyForm((v) => ({ ...v, experienceStartYear: e.target.value }))} required />
                <label className="label cursor-pointer justify-start gap-3 rounded-xl border border-base-300 px-4">
                  <input type="checkbox" className="checkbox checkbox-primary" checked={applyForm.islandWide} onChange={(e) => setApplyForm((v) => ({ ...v, islandWide: e.target.checked }))} />
                  <span className="label-text">Available island-wide</span>
                </label>
                <div className="md:col-span-2 grid gap-4 md:grid-cols-[1fr_120px_110px]">
                  <input className="input input-bordered" placeholder="Profile image URL" value={applyForm.profileImage} onChange={(e) => setApplyForm((v) => ({ ...v, profileImage: e.target.value }))} />
                  <input className="input input-bordered" placeholder="Price" type="number" min="1" value={applyForm.pricingAmount} onChange={(e) => setApplyForm((v) => ({ ...v, pricingAmount: e.target.value }))} required />
                  <select className="select select-bordered" value={applyForm.pricingUnit} onChange={(e) => setApplyForm((v) => ({ ...v, pricingUnit: e.target.value }))}>
                    <option value="day">per day</option>
                    <option value="tour">per tour</option>
                    <option value="hour">per hour</option>
                  </select>
                </div>
                <select className="select select-bordered" value={applyForm.preferredContact} onChange={(e) => setApplyForm((v) => ({ ...v, preferredContact: e.target.value }))}>
                  <option value="whatsapp">Preferred contact: WhatsApp</option>
                  <option value="email">Preferred contact: Email</option>
                  <option value="phone">Preferred contact: Phone</option>
                </select>
                <textarea className="textarea textarea-bordered md:col-span-2" rows={4} placeholder="Short bio" value={applyForm.bio} onChange={(e) => setApplyForm((v) => ({ ...v, bio: e.target.value }))} />
                <button className="btn btn-primary md:col-span-2" disabled={applyLoading} type="submit">
                  {applyLoading ? 'Submitting...' : 'Submit Application'}
                </button>
              </form>

              {applyMessage && <p className="mt-4 text-sm text-base-content/70">{applyMessage}</p>}
            </div>

            <div className="space-y-6">
              <div className="guides-surface-panel rounded-3xl border border-base-200 bg-white p-6 shadow-sm">
                <h2 className="text-2xl font-bold font-display">Guide Self-Service</h2>
                <p className="mt-2 text-sm text-base-content/60">
                  Approved guides can request profile changes, report traveler issues, or ask to leave the platform. Admin review is required before changes go live.
                </p>

                {guideProfileLoading ? (
                  <div className="mt-6 flex justify-center"><span className="loading loading-spinner text-primary" /></div>
                ) : !user ? (
                  <p className="mt-6 text-sm text-base-content/60">Sign in with your guide account to manage your guide profile.</p>
                ) : !isGuideUser ? (
                  <p className="mt-6 text-sm text-base-content/60">This account is not linked to an approved guide profile yet.</p>
                ) : (
                  <div className="mt-6 space-y-6">
                    <form onSubmit={handleProfileUpdateRequest} className="guides-inner-panel space-y-4 rounded-2xl bg-base-100 p-4">
                      <div>
                        <h3 className="font-semibold text-base-content">Profile Change Request</h3>
                        <p className="text-xs text-base-content/50">Changes notify admin and stay pending until reviewed.</p>
                      </div>
                      <input className="input input-bordered w-full" placeholder="Display name" value={profileRequestForm.fullName} onChange={(e) => setProfileRequestForm((v) => ({ ...v, fullName: e.target.value }))} />
                      <textarea className="textarea textarea-bordered w-full" rows={3} placeholder="Bio" value={profileRequestForm.bio} onChange={(e) => setProfileRequestForm((v) => ({ ...v, bio: e.target.value }))} />
                      <input className="input input-bordered w-full" placeholder="Specialized areas" value={profileRequestForm.specializationAreas} onChange={(e) => setProfileRequestForm((v) => ({ ...v, specializationAreas: e.target.value }))} />
                      <input className="input input-bordered w-full" placeholder="Working areas" value={profileRequestForm.workingAreas} onChange={(e) => setProfileRequestForm((v) => ({ ...v, workingAreas: e.target.value }))} />
                      <div className="grid gap-4 md:grid-cols-2">
                        <input className="input input-bordered" placeholder="Experience start year" type="number" min="1980" max={currentYear} value={profileRequestForm.experienceStartYear} onChange={(e) => setProfileRequestForm((v) => ({ ...v, experienceStartYear: e.target.value }))} />
                        <input className="input input-bordered" placeholder="Image URL" value={profileRequestForm.image} onChange={(e) => setProfileRequestForm((v) => ({ ...v, image: e.target.value }))} />
                        <input className="input input-bordered" placeholder="Languages" value={profileRequestForm.languages} onChange={(e) => setProfileRequestForm((v) => ({ ...v, languages: e.target.value }))} />
                        <input className="input input-bordered" placeholder="Email" value={profileRequestForm.email} onChange={(e) => setProfileRequestForm((v) => ({ ...v, email: e.target.value }))} />
                        <input className="input input-bordered" placeholder="Phone" value={profileRequestForm.phone} onChange={(e) => setProfileRequestForm((v) => ({ ...v, phone: e.target.value }))} />
                        <input className="input input-bordered" placeholder="WhatsApp" value={profileRequestForm.whatsapp} onChange={(e) => setProfileRequestForm((v) => ({ ...v, whatsapp: e.target.value }))} />
                      </div>
                      <div className="grid gap-4 md:grid-cols-[1fr_120px_110px]">
                        <select className="select select-bordered" value={profileRequestForm.contactPreference} onChange={(e) => setProfileRequestForm((v) => ({ ...v, contactPreference: e.target.value }))}>
                          <option value="whatsapp">WhatsApp first</option>
                          <option value="email">Email first</option>
                          <option value="phone">Phone first</option>
                        </select>
                        <input className="input input-bordered" placeholder="Price" type="number" min="1" value={profileRequestForm.pricingAmount} onChange={(e) => setProfileRequestForm((v) => ({ ...v, pricingAmount: e.target.value }))} />
                        <select className="select select-bordered" value={profileRequestForm.pricingUnit} onChange={(e) => setProfileRequestForm((v) => ({ ...v, pricingUnit: e.target.value }))}>
                          <option value="day">per day</option>
                          <option value="tour">per tour</option>
                          <option value="hour">per hour</option>
                        </select>
                      </div>
                      <label className="label cursor-pointer justify-start gap-3 rounded-xl border border-base-300 px-4">
                        <input type="checkbox" className="checkbox checkbox-primary" checked={profileRequestForm.islandWide} onChange={(e) => setProfileRequestForm((v) => ({ ...v, islandWide: e.target.checked }))} />
                        <span className="label-text">Available island-wide</span>
                      </label>
                      <div className="rounded-xl bg-primary/5 px-4 py-3 text-sm font-semibold text-primary">
                        Pricing preview: {profilePricingPreview.replace('/', ' per ')}
                      </div>
                      <button className="btn btn-primary" disabled={guideRequestLoading} type="submit">Request Profile Update</button>
                    </form>

                    <form onSubmit={handleSupportRequest} className="guides-inner-panel space-y-4 rounded-2xl bg-base-100 p-4">
                      <div>
                        <h3 className="font-semibold text-base-content">Traveler Review / Problem Report</h3>
                        <p className="text-xs text-base-content/50">Use this when a traveler dispute, abusive review, or trip issue needs admin help.</p>
                      </div>
                      <input className="input input-bordered w-full" placeholder="Subject" value={supportForm.subject} onChange={(e) => setSupportForm((v) => ({ ...v, subject: e.target.value }))} required />
                      <textarea className="textarea textarea-bordered w-full" rows={3} placeholder="Describe the issue" value={supportForm.message} onChange={(e) => setSupportForm((v) => ({ ...v, message: e.target.value }))} required />
                      <button className="btn btn-outline btn-primary" disabled={guideRequestLoading} type="submit">Submit to Admin</button>
                    </form>

                    <form onSubmit={handleUnsignRequest} className="guides-warning-panel space-y-4 rounded-2xl border border-warning/30 bg-warning/5 p-4">
                      <div>
                        <h3 className="font-semibold text-base-content">Leave the Platform</h3>
                        <p className="text-xs text-base-content/50">Like ride-hailing offboarding, this creates a pending request for admin review. You can undo it before approval.</p>
                      </div>
                      <textarea className="textarea textarea-bordered w-full" rows={3} placeholder="Reason for leaving" value={unsignReason} onChange={(e) => setUnsignReason(e.target.value)} required disabled={Boolean(pendingUnsignRequest)} />
                      <div className="flex flex-wrap gap-3">
                        <button className="btn btn-warning" disabled={guideRequestLoading || Boolean(pendingUnsignRequest)} type="submit">Request Unsign</button>
                        {pendingUnsignRequest && (
                          <button className="btn btn-ghost" type="button" disabled={guideRequestLoading} onClick={undoUnsignRequest}>
                            Undo Pending Unsign
                          </button>
                        )}
                      </div>
                    </form>

                    <div className="guides-inner-panel rounded-2xl bg-base-100 p-4">
                      <h3 className="font-semibold text-base-content">Recent Guide Requests</h3>
                      <div className="mt-3 space-y-3">
                        {(guideProfile?.requests || []).slice(0, 5).map((request) => (
                          <div key={request.id} className="guides-request-item rounded-xl border border-base-200 px-4 py-3">
                            <div className="flex items-center justify-between gap-3">
                              <div>
                                <p className="text-sm font-semibold text-base-content">{request.subject}</p>
                                <p className="text-xs text-base-content/50">{request.type} • {new Date(request.createdAt).toLocaleDateString()}</p>
                              </div>
                              <span className="badge badge-outline">{request.status}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {guideRequestMessage && <p className="mt-4 text-sm text-base-content/70">{guideRequestMessage}</p>}
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
      <Chatbot currentPage="guides" />
    </div>
  );
}
