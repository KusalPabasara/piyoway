'use client';
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Banknote, Sun, Train, ShieldCheck, Wifi, Globe, Loader2, CheckCircle2, Sparkles, Navigation, Clock, MapPin, Search, X, ChevronDown, Phone, Languages } from 'lucide-react';
import { Header, Footer, Chatbot } from '../../components/layout/Navigation';
import { MobileEssentialsPage } from '../../components/mobile/MobileEssentialsPage';
import { logger } from '../../lib/logger';
import { TRAVEL_ESSENTIALS } from '../../data';
import { useChat } from '../../context/ChatContext';
import { useAuth } from '../../context/AuthContext';
import TravelGlobe from '../../components/home/TravelGlobe';
import { COUNTRY_COORDINATES, COUNTRY_ISO_CODES, calculateDistanceKm, estimateFlightTimeHours, SRI_LANKA_GEO } from '../../lib/geoData';
import { apiGet } from '../../lib/api-client';

const iconMap: Record<string, React.ReactNode> = {
    FileText: <FileText className="w-6 h-6" />,
    Banknote: <Banknote className="w-6 h-6" />,
    Sun: <Sun className="w-6 h-6" />,
    Train: <Train className="w-6 h-6" />,
    ShieldCheck: <ShieldCheck className="w-6 h-6" />,
    Wifi: <Wifi className="w-6 h-6" />,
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
        ? COUNTRIES.filter(c => c.toLowerCase().includes(search.toLowerCase()))
        : COUNTRIES;

    // Close dropdown when clicking outside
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

    // Focus the search input when dropdown opens
    useEffect(() => {
        if (isOpen && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isOpen]);

    function selectCountry(c: string) {
        onChange(c);
        setIsOpen(false);
        setSearch('');
    }

    return (
        <div ref={dropdownRef} className="relative">
            {/* Trigger button */}
            <button
                type="button"
                onClick={() => setIsOpen(prev => !prev)}
                className="w-full bg-base-200/50 border border-base-content/20 text-base-content text-lg rounded-xl pl-12 pr-12 py-3.5 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all cursor-pointer hover:bg-base-300 font-medium text-left flex items-center gap-3 relative"
            >
                <MapPin className="w-5 h-5 text-primary absolute left-4 top-1/2 -translate-y-1/2" />
                {value ? (
                    <>
                        <span>{value}</span>
                        <img
                            src={getFlagUrl(value)}
                            alt={`${value} flag`}
                            className="w-7 h-5 object-cover border border-base-content/10 ml-auto"
                        />
                    </>
                ) : (
                    <span className="text-base-content/50">Select home country...</span>
                )}
                <ChevronDown className={`w-5 h-5 text-base-content/50 absolute right-4 top-1/2 -translate-y-1/2 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown panel */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.15 }}
                        className="absolute top-full left-0 right-0 mt-2 bg-base-100 border border-base-content/15 rounded-2xl shadow-2xl z-50 overflow-hidden"
                    >
                        {/* Search bar */}
                        <div className="p-3 border-b border-base-200">
                            <div className="relative">
                                <Search className="w-4 h-4 text-base-content/40 absolute left-3 top-1/2 -translate-y-1/2" />
                                <input
                                    ref={inputRef}
                                    type="text"
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                    placeholder="Search country..."
                                    className="w-full bg-base-200/60 border border-base-content/10 rounded-xl pl-9 pr-8 py-2.5 text-sm text-base-content placeholder:text-base-content/40 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                                />
                                {search && (
                                    <button
                                        onClick={() => setSearch('')}
                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-base-content/40 hover:text-base-content/70"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Country list */}
                        <ul className="max-h-[9.5rem] overflow-y-auto py-1 scrollbar-thin">
                            {filtered.length === 0 ? (
                                <li className="px-4 py-6 text-center text-sm text-base-content/50">
                                    No countries found
                                </li>
                            ) : (
                                filtered.map(c => (
                                    <li key={c}>
                                        <button
                                            type="button"
                                            onClick={() => selectCountry(c)}
                                            className={`w-full flex items-center gap-3 px-4 py-2.5 text-left text-sm font-medium transition-colors hover:bg-primary/8 ${value === c ? 'bg-primary/10 text-primary' : 'text-base-content'}`}
                                        >
                                            {value === c && <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />}
                                            <span>{c}</span>
                                            <img
                                                src={getFlagUrl(c)}
                                                alt={`${c} flag`}
                                                className="w-7 h-5 object-cover border border-base-content/10 ml-auto shrink-0"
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

function BentoCard({ item, featured = false, country, onAskAI }: { item: typeof TRAVEL_ESSENTIALS[0]; featured?: boolean; country: string; onAskAI: (prompt: string) => void }) {
    if (!item) return null;
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`essentials-card-surface group bg-white rounded-3xl p-6 md:p-8 flex flex-col border border-base-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 ${featured ? 'md:col-span-1 border-primary/20' : ''}`}
        >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-5">
                <div className="flex items-center gap-4">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${featured ? 'text-primary' : 'text-primary'}`}>
                        {iconMap[item.icon] || <FileText className="w-6 h-6" />}
                    </div>
                    <div>
                        <h3 className="text-xl md:text-2xl font-bold text-base-content font-display">{item.title}</h3>
                    </div>
                </div>

                {/* Integrated Ask AI Button (Shows on Hover) */}
                <button
                    onClick={() => country ? onAskAI(`Can you give me more details about the ${item.title.toLowerCase()} for travelers from ${country} visiting Sri Lanka?`) : onAskAI(`What are the ${item.title.toLowerCase()} for travelers visiting Sri Lanka?`)}
                    className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/5 hover:bg-primary/10 text-primary border border-primary/10 text-xs font-bold opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-2 group-hover:translate-x-0"
                    title={`Ask AI about ${item.title}`}
                >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Ask AI</span>
                </button>
            </div>

            <p className="text-base-content/70 text-sm md:text-base leading-relaxed mb-6 flex-1">
                {item.summary}
            </p>

            <div className="space-y-3 mt-auto pt-6 border-t border-base-200/60 pb-2">
                {item.details.map((detail, idx) => (
                    <div key={idx} className="flex gap-3 items-start">
                        <CheckCircle2 className={`w-5 h-5 shrink-0 mt-0.5 ${featured ? 'text-primary' : 'text-secondary'}`} />
                        <span className="text-sm font-medium text-base-content/80 leading-snug">{detail}</span>
                    </div>
                ))}
            </div>
        </motion.div>
    );
}

function BentoCardSkeleton({ featured = false }: { featured?: boolean }) {
    return (
        <div className={`essentials-card-surface bg-white rounded-3xl p-6 md:p-8 flex flex-col border border-base-200 animate-pulse ${featured ? 'md:col-span-1 border-primary/10' : ''}`}>
            <div className="flex items-center gap-4 mb-5">
                <div className="w-14 h-14 rounded-2xl bg-base-200 shrink-0"></div>
                <div className="h-6 bg-base-200 rounded w-1/2"></div>
            </div>
            <div className="space-y-2 mb-6 flex-1">
                <div className="h-4 bg-base-200 rounded w-full"></div>
                <div className="h-4 bg-base-200 rounded w-5/6"></div>
                <div className="h-4 bg-base-200 rounded w-2/3"></div>
            </div>
            <div className="space-y-4 mt-auto pt-6 border-t border-base-200/60">
                {[1, 2, 3].map(i => (
                    <div key={i} className="flex gap-3 items-center">
                        <div className="w-5 h-5 rounded-full bg-base-200 shrink-0"></div>
                        <div className="h-4 bg-base-200 rounded w-3/4"></div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function BentoSkeleton({ country }: { country?: string }) {
    return (
        <div className="space-y-6 md:space-y-8">
            {country && (
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col items-center justify-center p-8 bg-gradient-to-br from-primary/5 to-accent/5 backdrop-blur-sm rounded-3xl border border-primary/20 mb-8"
                >
                    <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
                    <h3 className="text-xl md:text-2xl font-display font-bold text-base-content text-center">
                        Consulting AI Travel Expert...
                    </h3>
                    <p className="text-base-content/60 text-center mt-2 max-w-lg">
                        Curating highly personalized travel essentials, visa requirements, and cultural tips specifically for travelers from <span className="font-bold text-primary">{country}</span>.
                    </p>
                </motion.div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                <BentoCardSkeleton featured />
                <BentoCardSkeleton featured />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 md:gap-8">
                {[1, 2, 3, 4].map(i => <BentoCardSkeleton key={i} />)}
            </div>
        </div>
    );
}

export default function EssentialsPage() {
    const { user } = useAuth();
    const [isMobileView, setIsMobileView] = useState(false);
    const [country, setCountry] = useState<string>('');
    const [essentials, setEssentials] = useState<typeof TRAVEL_ESSENTIALS>(TRAVEL_ESSENTIALS);
    const [isLoading, setIsLoading] = useState(false);
    const [emergencyData, setEmergencyData] = useState<any[]>([]);
    const [locationsData, setLocationsData] = useState<any[]>([]);
    const [phrasesData, setPhrasesData] = useState<any[]>([]);
    const { openChat } = useChat();

    // Auto-select user's country if they are logged in and haven't manually changed it yet
    useEffect(() => {
        if (user?.country && !country) {
            setCountry(user.country);
        }
    }, [user, country]);

    useEffect(() => {
        const media = window.matchMedia('(max-width: 767px)');
        const onChange = () => setIsMobileView(media.matches);
        onChange();
        media.addEventListener('change', onChange);
        return () => media.removeEventListener('change', onChange);
    }, []);

    // Fetch DB-backed essentials once on mount
    useEffect(() => {
        const fetchDbEssentials = async () => {
            try {
                const [em, loc, ph] = await Promise.all([
                    apiGet<any[]>('/essentials/emergency'),
                    apiGet<any[]>('/essentials/locations'),
                    apiGet<any[]>('/essentials/phrases')
                ]);
                if (em.success) setEmergencyData(em.data);
                if (loc.success) setLocationsData(loc.data);
                if (ph.success) setPhrasesData(ph.data);
            } catch (error) {
                logger.error(error, { context: 'Failed to fetch DB essentials' });
            }
        };
        fetchDbEssentials();
    }, []);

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
            } catch (error) {
                logger.error(error, { context: 'Failed to fetch custom essentials' });
                setEssentials(TRAVEL_ESSENTIALS);
            } finally {
                setIsLoading(false);
            }
        };

        const debounce = setTimeout(() => {
            fetchCustomEssentials();
        }, 500);

        return () => clearTimeout(debounce);
    }, [country]);

    // Derived states to arrange the bento layout logically
    const topPriorityIds = ['visa', 'currency'];
    const topCards = essentials.filter(e => topPriorityIds.includes(e.id));
    const otherCards = essentials.filter(e => !topPriorityIds.includes(e.id));

    // Fallback in case ID mapping fails and there are no specific top cards matched
    const displayTop = topCards.length === 2 ? topCards : essentials.slice(0, 2);
    const displayOther = topCards.length === 2 ? otherCards : essentials.slice(2);

    // Calculate dynamic flight metrics
    const originGeo = country ? COUNTRY_COORDINATES[country] : undefined;
    const distanceKm = originGeo ? calculateDistanceKm(originGeo.lat, originGeo.lng, SRI_LANKA_GEO.lat, SRI_LANKA_GEO.lng) : 0;
    const flightTime = originGeo ? estimateFlightTimeHours(distanceKm) : 0;

    if (isMobileView) {
        return <MobileEssentialsPage />;
    }

    return (
        <div className="essentials-page min-h-screen flex flex-col bg-base-100/50 font-sans">
            <Header />

            {/* High-End Split Dashboard Hero */}
            {/* overflow-hidden clips the WebGL globe canvas so it can't bleed horizontally on tablets */}
            <section className="relative pt-28 pb-16 md:pt-32 md:pb-20 lg:pt-40 lg:pb-32 bg-base-200 min-h-[580px] md:min-h-[680px] lg:min-h-[800px] overflow-hidden">
                {/* Subtle gradient background adapting to theme */}
                <div className="absolute inset-0 bg-gradient-to-br from-base-200 via-base-100 to-base-300 z-0" />
                
                {/* GLOBE AS BACKGROUND — positioned absolutely, camera-offset shifts it right */}
                {/* Keep overflow-hidden here too so the globe canvas is clipped within the section */}
                <div className="absolute inset-0 z-[1] flex items-center justify-center overflow-hidden pointer-events-none">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2, ease: "easeOut" }}
                        className="pointer-events-auto"
                    >
                        <TravelGlobe origin={originGeo} originName={country} />
                    </motion.div>
                </div>



                {/* Content overlay — sits on top of the globe */}
                {/* isolate creates a stacking context that wins over the WebGL compositor layer */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-[3] isolate">
                    <div className="max-w-xl md:max-w-lg lg:max-w-xl">

                        {/* Travel Information Panel */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}
                            className="bg-base-100/20 backdrop-blur-xl border border-base-content/10 rounded-3xl p-6 md:p-8 shadow-2xl relative mb-6"
                        >
                            <div className="absolute inset-0 bg-gradient-to-br from-base-100/20 to-transparent rounded-3xl opacity-50 z-0" />
                            <div className="relative z-10">
                                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 mb-6">
                                    <Sparkles className="w-4 h-4 text-primary" />
                                    <span className="text-primary font-medium text-sm">Travel Intelligence</span>
                                </div>
                                <h1 className="text-4xl lg:text-5xl font-bold text-base-content font-display mb-6 leading-tight">
                                    Your Journey to the <span className="text-primary block mt-2">Wonder of Asia</span>
                                </h1>
                                <p className="text-base-content/70 text-lg max-w-lg">
                                    Discover dynamically curated travel essentials tailored specifically for your home country—saving you hours of research.
                                </p>
                            </div>
                        </motion.div>

                        {/* Intelligent Country Widget */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
                            className="bg-base-100/40 backdrop-blur-xl border border-base-content/10 rounded-3xl p-6 shadow-2xl relative"
                        >
                            <div className="absolute inset-0 bg-gradient-to-br from-base-100/20 to-transparent rounded-3xl opacity-50 z-0" />

                            <div className="relative z-10">
                                <label className="block text-base-content/60 text-xs uppercase tracking-wider font-semibold mb-2">Origin Selection</label>
                                <div className="mb-6">
                                    <CountryDropdown value={country} onChange={setCountry} />
                                </div>

                                {/* Flight Metrics (Only visible when country is selected) */}
                                <div className={`grid grid-cols-2 gap-4 transition-all duration-500 overflow-hidden ${country ? 'max-h-32 opacity-100 mt-4' : 'max-h-0 opacity-0 mt-0'}`}>
                                    <div className="bg-base-300/30 rounded-2xl p-4 border border-base-content/10">
                                        <div className="flex items-center gap-2 text-base-content/60 mb-1">
                                            <Navigation className="w-4 h-4" />
                                            <span className="text-xs uppercase tracking-wider font-semibold">Distance</span>
                                        </div>
                                        <div className="text-xl font-bold text-base-content font-display">
                                            {originGeo ? distanceKm.toLocaleString() : 0} <span className="text-sm font-normal text-base-content/60">km</span>
                                        </div>
                                    </div>
                                    <div className="bg-base-300/30 rounded-2xl p-4 border border-base-content/10">
                                        <div className="flex items-center gap-2 text-base-content/60 mb-1">
                                            <Clock className="w-4 h-4" />
                                            <span className="text-xs uppercase tracking-wider font-semibold">Flight Time</span>
                                        </div>
                                        <div className="text-xl font-bold text-base-content font-display">
                                            ~{flightTime} <span className="text-sm font-normal text-base-content/60">hrs</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Empty State Hint */}
                        {!country && (
                            <motion.div
                                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}
                                className="mt-6 flex justify-center"
                            >
                                <div className="bg-base-100/60 backdrop-blur-md border border-base-content/10 px-6 py-3 rounded-full flex items-center gap-3 shadow-lg">
                                    <Globe className="w-5 h-5 text-primary animate-pulse" />
                                    <span className="text-base-content/90 font-medium text-sm">Select origin to map route</span>
                                </div>
                            </motion.div>
                        )}
                    </div>
                </div>
            </section>

            {/* Bento Grid Analytics Layout */}
            <main className="flex-1 py-16 md:py-24 px-4 relative z-10">
                <div className="max-w-7xl mx-auto">
                    {isLoading ? (
                        <BentoSkeleton country={country} />
                    ) : (
                        <div className="space-y-6 md:space-y-8">
                            {/* Top Priority Highlighting */}
                            {displayTop.length > 0 && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                                    {displayTop.map(item => (
                                        <BentoCard key={item.id} item={item} featured country={country} onAskAI={openChat} />
                                    ))}
                                </div>
                            )}

                            {/* Secondary Information */}
                            {displayOther.length > 0 && (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 md:gap-8">
                                    {displayOther.map(item => (
                                        <BentoCard key={item.id} item={item} country={country} onAskAI={openChat} />
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* New Essentials Content Sections */}
                    <div className="mt-16 md:mt-24 space-y-16">
                        
                        {/* Emergency Services Section */}
                        <section className="essentials-emergency-shell bg-red-50/50 rounded-3xl p-8 md:p-12 border border-red-100 shadow-sm">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="essentials-emergency-icon w-12 h-12 bg-red-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-red-200">
                                    <Phone className="w-6 h-6" />
                                </div>
                                <h2 className="text-3xl font-bold font-display text-base-content">Emergency Services</h2>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                                {emergencyData.map(contact => (
                                    <div key={contact.id} className="essentials-emergency-card bg-white p-6 rounded-3xl border border-red-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                                        <div className="text-red-500 font-bold text-sm uppercase tracking-wider mb-1">{contact.name}</div>
                                        <div className="text-3xl font-bold text-base-content mb-2 font-display">{contact.number}</div>
                                        <div className="text-sm text-base-content/60">{contact.description}</div>
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* Local Directory Section */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {/* Key Locations */}
                            <section className="essentials-location-shell md:col-span-1 bg-white rounded-3xl p-8 border border-base-200 shadow-sm">
                                <div className="flex items-center gap-3 mb-6">
                                    <MapPin className="w-6 h-6 text-primary" />
                                    <h2 className="text-2xl font-bold font-display">Key Locations</h2>
                                </div>
                                <div className="space-y-4">
                                    {locationsData.map(loc => (
                                        <div key={loc.id} className="essentials-location-card bg-white p-6 rounded-3xl border border-base-200 border-primary/20 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                                            <div className="flex justify-between items-start mb-2">
                                                <div className="text-xs font-bold text-primary uppercase tracking-wider">{loc.category}</div>
                                            </div>
                                            <div className="font-bold text-base-content mb-2 text-xl font-display">{loc.name}</div>
                                            <div className="space-y-3 mb-4">
                                                <div className="text-sm text-base-content/60 flex items-center gap-2">
                                                    <MapPin className="w-4 h-4 text-primary/40" /> {loc.address}
                                                </div>
                                                {loc.phone && (
                                                    <div className="essentials-location-phone text-sm text-base-content/80 font-medium flex items-center gap-2 px-3 py-1.5 bg-primary/5 rounded-xl w-fit border border-primary/10">
                                                        <Phone className="w-4 h-4 text-primary" /> {loc.phone}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>

                            {/* Sinhala Phrasebook */}
                            <section className="essentials-sinhala-shell md:col-span-2 bg-white rounded-3xl p-8 border border-base-200 shadow-sm">
                                <div className="flex items-center justify-between mb-8">
                                    <div className="flex items-center gap-3">
                                        <Languages className="w-6 h-6 text-primary" />
                                        <h2 className="text-2xl font-bold font-display">Sinhala Helper</h2>
                                    </div>
                                    <div className="essentials-sinhala-badge text-xs font-bold text-primary/60 bg-primary/5 px-3 py-1 rounded-full uppercase tracking-widest">
                                        Language Guide
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    {phrasesData.map(set => (
                                        <div key={set.id} className="essentials-sinhala-card bg-base-100/40 rounded-2xl border border-base-200/80 p-4 md:p-5">
                                            <h3 className="text-base md:text-lg font-bold text-base-content/80 border-b border-primary/10 pb-3 mb-3">{set.name}</h3>
                                            <div className="divide-y divide-base-200/70">
                                                {set.phrases.map((phrase: any) => (
                                                    <div key={phrase.id} className="py-3 first:pt-0 last:pb-0">
                                                        <div className="flex items-start justify-between gap-3 mb-1.5">
                                                            <span className="font-semibold text-base-content text-sm md:text-base">{phrase.english}</span>
                                                            <span className="essentials-sinhala-tag px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary/10 text-primary uppercase tracking-wider shrink-0">SI</span>
                                                        </div>
                                                        <div className="text-lg md:text-xl font-bold text-primary font-display leading-tight">{phrase.sinhala}</div>
                                                        {phrase.pronunciation && (
                                                            <div className="mt-1 text-xs md:text-sm text-base-content/60">
                                                                Pronunciation: <span className="text-base-content/80 font-medium">{phrase.pronunciation}</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        </div>
                    </div>
                </div>

                {/* CTA */}
                <div className="essentials-cta-shell max-w-3xl mx-auto mt-12 bg-white rounded-3xl p-8 border border-base-200">
                    <div className="essentials-cta-panel bg-gradient-to-r from-primary to-accent rounded-2xl p-8 text-white text-center">
                        <h3 className="text-2xl font-bold font-display mb-3">Ready to Plan Your Trip?</h3>
                        <p className="text-white/80 text-base mb-6 max-w-md mx-auto">Use our smart trip planner to build a personalized itinerary based on your interests and travel dates.</p>
                        <a href="/planner" className="essentials-cta-button inline-flex items-center gap-2 bg-secondary text-white px-8 py-3 rounded-full font-bold hover:bg-secondary/90 transition-colors shadow-lg shadow-secondary/20">
                            Start Planning
                        </a>
                    </div>
                </div>
            </main>

            <Footer />
            <Chatbot currentPage="essentials" />
        </div>
    );
}
