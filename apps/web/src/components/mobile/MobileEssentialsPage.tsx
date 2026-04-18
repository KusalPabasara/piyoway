'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Banknote,
  ChevronDown,
  CheckCircle2,
  Clock,
  FileText,
  Globe,
  Languages,
  Loader2,
  MapPin,
  Navigation,
  Phone,
  Search,
  ShieldCheck,
  Sun,
  Train,
  Wifi,
  X,
} from 'lucide-react';
import { TRAVEL_ESSENTIALS } from '../../data';
import { useAuth } from '../../context/AuthContext';
import { useChat } from '../../context/ChatContext';
import { Chatbot } from '../layout/Navigation';
import { MobilePoweredBy } from './MobilePoweredBy';
import TravelGlobe from '../home/TravelGlobe';
import { COUNTRY_COORDINATES, COUNTRY_ISO_CODES, calculateDistanceKm, estimateFlightTimeHours, SRI_LANKA_GEO } from '../../lib/geoData';
import { apiGet } from '../../lib/api-client';

const iconMap: Record<string, React.ReactNode> = {
  FileText: <FileText className="h-5 w-5" />,
  Banknote: <Banknote className="h-5 w-5" />,
  Sun: <Sun className="h-5 w-5" />,
  Train: <Train className="h-5 w-5" />,
  ShieldCheck: <ShieldCheck className="h-5 w-5" />,
  Wifi: <Wifi className="h-5 w-5" />,
};

const COUNTRIES = Object.keys(COUNTRY_COORDINATES).sort();

function getFlagUrl(countryName: string): string {
  const code = COUNTRY_ISO_CODES[countryName];
  if (!code) return '';
  return `https://flagcdn.com/w40/${code.toLowerCase()}.png`;
}

function CountryDropdown({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = search
    ? COUNTRIES.filter((c) => c.toLowerCase().includes(search.toLowerCase()))
    : COUNTRIES;

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setSearch('');
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen && inputRef.current) inputRef.current.focus();
  }, [isOpen]);

  function selectCountry(countryName: string) {
    onChange(countryName);
    setIsOpen(false);
    setSearch('');
  }

  return (
    <div ref={dropdownRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="relative w-full rounded-2xl border border-base-content/15 bg-base-100/90 py-3.5 pl-12 pr-4 text-left text-base font-medium text-base-content transition-all hover:bg-base-100"
      >
        <MapPin className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-primary" />
        <span className="flex items-center justify-between gap-2 pl-1">
          {value ? (
            <span className="truncate">{value}</span>
          ) : (
            <span className="truncate text-base-content/50">Select home country...</span>
          )}
          <span className="flex items-center gap-2">
            {value ? (
              <img
                src={getFlagUrl(value)}
                alt={`${value} flag`}
                className="h-5 w-7 border border-base-content/10 object-cover"
              />
            ) : null}
            <ChevronDown className={`h-5 w-5 shrink-0 text-base-content/50 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
          </span>
        </span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-base-content/15 bg-base-100 shadow-2xl"
          >
            <div className="border-b border-base-200 p-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-base-content/40" />
                <input
                  ref={inputRef}
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search country..."
                  className="w-full rounded-xl border border-base-content/10 bg-base-200/60 py-2.5 pl-9 pr-8 text-sm text-base-content placeholder:text-base-content/40 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
                {search && (
                  <button
                    onClick={() => setSearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-base-content/40 hover:text-base-content/70"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            <ul className="max-h-[11rem] overflow-y-auto py-1">
              {filtered.length === 0 ? (
                <li className="px-4 py-5 text-center text-sm text-base-content/50">No countries found</li>
              ) : (
                filtered.map((countryName) => (
                  <li key={countryName}>
                    <button
                      type="button"
                      onClick={() => selectCountry(countryName)}
                      className={`flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-medium transition-colors hover:bg-primary/8 ${value === countryName ? 'bg-primary/10 text-primary' : 'text-base-content'}`}
                    >
                      <span>{countryName}</span>
                      <img
                        src={getFlagUrl(countryName)}
                        alt={`${countryName} flag`}
                        className="ml-auto h-5 w-7 shrink-0 border border-base-content/10 object-cover"
                      />
                    </button>
                  </li>
                ))
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function MobileEssentialsPage() {
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const { openChat } = useChat();

  const [country, setCountry] = useState('');
  const [essentials, setEssentials] = useState<typeof TRAVEL_ESSENTIALS>(TRAVEL_ESSENTIALS);
  const [isLoading, setIsLoading] = useState(false);
  const [emergencyData, setEmergencyData] = useState<any[]>([]);
  const [locationsData, setLocationsData] = useState<any[]>([]);
  const [phrasesData, setPhrasesData] = useState<any[]>([]);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (user?.country && !country) setCountry(user.country);
  }, [user, country]);

  useEffect(() => {
    const fetchDbSections = async () => {
      try {
        const [em, loc, ph] = await Promise.all([
          apiGet<any[]>('/essentials/emergency'),
          apiGet<any[]>('/essentials/locations'),
          apiGet<any[]>('/essentials/phrases'),
        ]);
        if (em.success) setEmergencyData(em.data);
        if (loc.success) setLocationsData(loc.data);
        if (ph.success) setPhrasesData(ph.data);
      } catch {
        setEmergencyData([]);
        setLocationsData([]);
        setPhrasesData([]);
      }
    };
    fetchDbSections();
  }, []);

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

  useEffect(() => {
    if (!country) {
      setEssentials(TRAVEL_ESSENTIALS);
      return;
    }

    const fetchCustomEssentials = async () => {
      setIsLoading(true);
      try {
        const result = await apiGet<typeof TRAVEL_ESSENTIALS>(`/essentials?country=${encodeURIComponent(country)}`);
        if (Array.isArray(result.data) && result.data.length > 0) {
          setEssentials(result.data);
        } else {
          setEssentials(TRAVEL_ESSENTIALS);
        }
      } catch {
        setEssentials(TRAVEL_ESSENTIALS);
      } finally {
        setIsLoading(false);
      }
    };

    const timer = setTimeout(fetchCustomEssentials, 450);
    return () => clearTimeout(timer);
  }, [country]);

  const originGeo = country ? COUNTRY_COORDINATES[country] : undefined;
  const distanceKm = originGeo
    ? calculateDistanceKm(originGeo.lat, originGeo.lng, SRI_LANKA_GEO.lat, SRI_LANKA_GEO.lng)
    : 0;
  const flightTime = originGeo ? estimateFlightTimeHours(distanceKm) : 0;

  const topPriorityIds = ['visa', 'currency'];
  const topCards = useMemo(() => essentials.filter((e) => topPriorityIds.includes(e.id)), [essentials]);
  const otherCards = useMemo(() => essentials.filter((e) => !topPriorityIds.includes(e.id)), [essentials]);
  const displayTop = topCards.length === 2 ? topCards : essentials.slice(0, 2);
  const displayOther = topCards.length === 2 ? otherCards : essentials.slice(2);

  return (
    <div className="min-h-screen bg-base-200/30 pb-10 font-sans">
      <div className="sticky top-0 z-40 border-b border-base-300/40 bg-base-100/85 backdrop-blur-2xl">
        <div className="px-5 pb-3 pt-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => (window.history.length > 1 ? router.back() : router.push('/'))}
                aria-label="Go back"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-base-300/70 bg-base-100 text-base-content/75 shadow-sm active:scale-95 transition-transform"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <Link href="/" className="navbar-brand-logo relative block h-11 w-[140px] shrink-0">
                <Image src="/images/logo1.webp" alt="Piyoway" fill className="navbar-logo-light object-contain object-left" priority unoptimized />
                <Image src="/images/logo2.webp" alt="Piyoway" fill className="navbar-logo-dark object-contain object-left" priority unoptimized />
              </Link>
            </div>
            <div className="flex items-center gap-2.5">
              {!loading && user ? (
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
          <h1 className="text-2xl font-display font-bold text-base-content">Travel Essentials</h1>
          <p className="mt-1 text-sm text-base-content/60">Country-specific essentials with emergency contacts and language help.</p>

          <div className="mt-3">
            <CountryDropdown value={country} onChange={setCountry} />
          </div>

          {country && (
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl border border-base-300/70 bg-base-100/85 p-3">
                <div className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-base-content/50">
                  <Navigation className="h-3.5 w-3.5" /> Distance
                </div>
                <p className="text-sm font-bold text-base-content">{distanceKm.toLocaleString()} km</p>
              </div>
              <div className="rounded-2xl border border-base-300/70 bg-base-100/85 p-3">
                <div className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-base-content/50">
                  <Clock className="h-3.5 w-3.5" /> Flight
                </div>
                <p className="text-sm font-bold text-base-content">~{flightTime} hrs</p>
              </div>
            </div>
          )}
        </section>

        <section className="relative overflow-hidden rounded-3xl border border-base-200 bg-gradient-to-br from-base-100 to-base-200/70 p-4 shadow-sm">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-base-100/65 via-transparent to-transparent" />
          <div className="relative z-10 mb-3 flex items-center gap-2">
            <Globe className="h-4.5 w-4.5 text-primary" />
            <p className="text-xs font-bold uppercase tracking-wider text-base-content/55">Route Preview</p>
          </div>
          <div className="relative z-10 flex h-[220px] items-center justify-center overflow-hidden rounded-2xl border border-base-content/10 bg-base-100/40">
            <TravelGlobe origin={originGeo} originName={country || undefined} alignRight={false} />
          </div>
        </section>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-7 w-7 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {[...displayTop, ...displayOther].map((item) => (
              <div key={item.id} className="rounded-3xl border border-base-200 bg-base-100 p-5 shadow-sm">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                      {iconMap[item.icon] || <FileText className="h-5 w-5" />}
                    </div>
                    <h3 className="text-lg font-display font-bold text-base-content">{item.title}</h3>
                  </div>
                  <button
                    onClick={() => openChat(country ? `Explain ${item.title} for travelers from ${country}` : `Explain ${item.title} for Sri Lanka travel`)}
                    className="rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-primary"
                  >
                    AI
                  </button>
                </div>
                <p className="mb-4 text-sm text-base-content/70">{item.summary}</p>
                <div className="space-y-2.5">
                  {item.details.map((detail, idx) => (
                    <div key={idx} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-secondary" />
                      <span className="text-sm text-base-content/80">{detail}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </>
        )}

        <section className="rounded-3xl border border-base-200 bg-base-100 p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-500 text-white">
              <Phone className="h-4.5 w-4.5" />
            </div>
            <h2 className="text-lg font-display font-bold text-base-content">Emergency Services</h2>
          </div>
          <div className="space-y-3">
            {emergencyData.map((c) => (
              <div key={c.id} className="rounded-2xl border border-base-200 bg-base-200/45 p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-red-500">{c.name}</p>
                <p className="mt-1 text-2xl font-display font-bold text-base-content">{c.number}</p>
                <p className="mt-1 text-xs text-base-content/60">{c.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-base-200 bg-base-100 p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2.5">
            <MapPin className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-display font-bold text-base-content">Key Locations</h2>
          </div>
          <div className="space-y-3">
            {locationsData.map((loc) => (
              <div key={loc.id} className="rounded-2xl border border-base-300 bg-base-200/45 p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-primary">{loc.category}</p>
                <p className="mt-1 text-base font-display font-bold text-base-content">{loc.name}</p>
                <p className="mt-1 text-xs text-base-content/65">{loc.address}</p>
                {loc.phone ? <p className="mt-2 text-xs font-semibold text-base-content/80">{loc.phone}</p> : null}
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-base-200 bg-base-100 p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2.5">
            <Languages className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-display font-bold text-base-content">Sinhala Helper</h2>
          </div>
          <div className="space-y-3">
            {phrasesData.map((set) => (
              <div key={set.id} className="rounded-2xl border border-base-300 bg-base-200/45 p-4">
                <h3 className="mb-2 text-sm font-bold text-base-content/85">{set.name}</h3>
                <div className="space-y-2">
                  {set.phrases?.map((phrase: any) => (
                    <div key={phrase.id} className="rounded-xl bg-base-100 px-3 py-2">
                      <p className="text-xs font-semibold text-base-content">{phrase.english}</p>
                      <p className="text-sm font-bold text-primary">{phrase.sinhala}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-base-200 bg-base-100 p-5 shadow-sm">
          <div className="rounded-2xl bg-gradient-to-r from-primary to-accent px-5 py-6 text-center text-white">
            <h3 className="text-xl font-display font-bold">Ready to Plan Your Trip?</h3>
            <p className="mt-2 text-sm text-white/80">Build your personalized itinerary with the trip planner.</p>
            <Link href="/planner" className="mt-4 inline-flex items-center justify-center rounded-full bg-secondary px-6 py-2.5 text-sm font-bold text-white">
              Start Planning
            </Link>
          </div>
        </section>
      </main>

      <MobilePoweredBy />
      <Chatbot currentPage="essentials" />
    </div>
  );
}
