'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ArrowRight, Calendar, Clock, Compass, Coffee, Flame,
    MapPin, Mountain, CalendarHeart, ShieldCheck, Star, Sparkles,
} from 'lucide-react';
import { ImageWithFallback } from '../common/ImageWithFallback';
import { MobileBottomNav } from './MobileBottomNav';
import { MobilePoweredBy } from './MobilePoweredBy';
import { Chatbot } from '../layout/Navigation';
import { useAuth } from '../../context/AuthContext';
import {
    DiscoverCategory,
    DiscoverContentItem,
    getAdminDiscoverItems,
    getDiscoverItems,
} from '../../services/discover.service';

/* ─── Constants ─── */

const CATEGORY_MAP: Record<string, Uppercase<DiscoverCategory>> = {
    experience: 'EXPERIENCE',
    culture: 'CULTURE',
    cuisine: 'CUISINE',
    event: 'EVENT',
};

const CATEGORY_ACCENT: Record<string, { bg: string; gradient: string }> = {
    experience: { bg: 'bg-emerald-500', gradient: 'from-emerald-500 to-teal-600' },
    culture: { bg: 'bg-purple-500', gradient: 'from-purple-500 to-indigo-600' },
    cuisine: { bg: 'bg-orange-500', gradient: 'from-orange-500 to-red-500' },
    event: { bg: 'bg-rose-500', gradient: 'from-rose-500 to-pink-600' },
};

const TABS = [
    { id: 'all', label: 'All', icon: Compass },
    { id: 'experience', label: 'Experiences', icon: Mountain },
    { id: 'culture', label: 'Culture', icon: CalendarHeart },
    { id: 'cuisine', label: 'Cuisine', icon: Coffee },
    { id: 'event', label: 'Events', icon: Flame },
];

const SPICE_COLORS: Record<string, string> = {
    Mild: 'bg-green-500/80',
    Medium: 'bg-yellow-500/80',
    'Medium-Hot': 'bg-orange-500/80',
    Hot: 'bg-red-500/80',
};

const fadeInUp = {
    initial: { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-40px' as any },
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] },
};

/* ─── Component ─── */

export const MobileDiscoverPage = () => {
    const { user, loading: authLoading, logout } = useAuth();
    const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPERADMIN';
    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
    const profileMenuRef = useRef<HTMLDivElement | null>(null);

    const [activeTab, setActiveTab] = useState('all');
    const [items, setItems] = useState<DiscoverContentItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Close profile menu on outside tap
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

    // Hash-based initial tab
    useEffect(() => {
        const hash = window.location.hash.replace('#', '');
        if (hash === 'experiences') setActiveTab('experience');
        else if (hash === 'culture') setActiveTab('culture');
        else if (hash === 'cuisine') setActiveTab('cuisine');
        else if (hash === 'events') setActiveTab('event');
    }, []);

    // Load items
    useEffect(() => {
        let active = true;
        const load = async () => {
            setLoading(true);
            setError(null);
            try {
                const cat = activeTab === 'all' ? undefined : CATEGORY_MAP[activeTab];
                const data = isAdmin ? await getAdminDiscoverItems(cat) : await getDiscoverItems(cat);
                if (active) setItems(data.items || []);
            } catch (err: any) {
                if (active) setError(err.message || 'Failed to load content');
            } finally {
                if (active) setLoading(false);
            }
        };
        load();
        return () => { active = false; };
    }, [activeTab, isAdmin]);

    // Derive sections
    const highlighted = items.filter((i) => i.highlighted);
    const rest = items.filter((i) => !i.highlighted);

    // Group first item as hero spotlight (when showing "all")
    const spotlightItem = activeTab === 'all' && highlighted.length > 0 ? highlighted[0] : null;
    const storyItems = activeTab === 'all' && highlighted.length > 1 ? highlighted.slice(1) : activeTab === 'all' ? [] : highlighted;
    const feedItems = rest;

    return (
        <div className="mobile-discover-shell min-h-screen bg-base-200/35 pb-28 font-sans">
            {/* ─── Frosted App Bar ─── */}
            <div className="mobile-discover-header sticky top-0 z-40 bg-base-100/80 backdrop-blur-3xl border-b border-base-300/40">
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
                                        {isAdmin && (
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

            {/* ─── Category Tabs (scrollable pill bar) ─── */}
            <div className="sticky top-[68px] z-30 bg-base-100/90 backdrop-blur-xl border-b border-base-200/50">
                <div className="flex flex-wrap justify-center gap-2 px-4 py-2.5">
                    {TABS.map((tab) => {
                        const Icon = tab.icon;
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
                                <Icon className="w-3.5 h-3.5" />
                                {tab.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            <main className="px-5 py-5 space-y-8">
                {/* ─── Loading Skeleton ─── */}
                {loading && (
                    <div className="space-y-6">
                        {/* Spotlight skeleton */}
                        <div className="h-[340px] rounded-[2rem] bg-base-200 animate-pulse" />
                        {/* Story row skeleton */}
                        <div className="flex gap-3 overflow-hidden">
                            {[...Array(3)].map((_, i) => (
                                <div key={i} className="shrink-0 w-[200px] h-[260px] rounded-3xl bg-base-200 animate-pulse" />
                            ))}
                        </div>
                        {/* Card skeletons */}
                        {[...Array(3)].map((_, i) => (
                            <div key={i} className="flex bg-base-100 rounded-3xl overflow-hidden h-[130px] border border-base-200/80">
                                <div className="w-[120px] shrink-0 bg-base-200 animate-pulse rounded-2xl m-2" />
                                <div className="p-3 flex-1 space-y-2">
                                    <div className="h-2.5 w-16 bg-base-200 rounded-full animate-pulse" />
                                    <div className="h-3.5 w-3/4 bg-base-200 rounded-lg animate-pulse" />
                                    <div className="h-2.5 w-full bg-base-200 rounded-lg animate-pulse" />
                                    <div className="h-2.5 w-2/3 bg-base-200 rounded-lg animate-pulse" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* ─── Error ─── */}
                {!loading && error && (
                    <div className="text-center py-8">
                        <p className="text-xs text-warning">{error}</p>
                    </div>
                )}

                {/* ─── Empty State ─── */}
                {!loading && !error && items.length === 0 && (
                    <div className="text-center py-20">
                        <div className="w-16 h-16 bg-base-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <Compass className="w-7 h-7 text-base-content/25" />
                        </div>
                        <h3 className="font-bold text-lg text-base-content/60 mb-1">No discoveries yet</h3>
                        <p className="text-xs text-base-content/40 max-w-[240px] mx-auto">Check back soon for new content in this category.</p>
                    </div>
                )}

                {/* ─── Content (loaded) ─── */}
                {!loading && !error && items.length > 0 && (
                    <>
                        {/* ── 1. Spotlight Hero Card ── */}
                        {spotlightItem && (
                            <motion.section {...fadeInUp}>
                                <Link
                                    href={`/discover/${spotlightItem.slug}`}
                                    className="relative block w-full h-[340px] rounded-[2rem] overflow-hidden shadow-[0_12px_40px_rgba(0,0,0,0.15)] active:scale-[0.97] transition-transform duration-200"
                                >
                                    <ImageWithFallback
                                        src={spotlightItem.image}
                                        alt={spotlightItem.title}
                                        className="w-full h-full object-cover"
                                    />
                                    <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] pointer-events-none" style={{
                                        maskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 35%, rgba(0,0,0,0) 70%, rgba(0,0,0,0) 100%)',
                                        WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 35%, rgba(0,0,0,0) 70%, rgba(0,0,0,0) 100%)',
                                    }} />

                                    {/* Category + Highlighted badge */}
                                    <div className="absolute top-3.5 left-3.5 flex items-center gap-2 z-10">
                                        <span className={`${CATEGORY_ACCENT[spotlightItem.category]?.bg || 'bg-primary'} text-white px-3 py-1 rounded-xl text-[9px] font-bold uppercase tracking-wider shadow-lg`}>
                                            {spotlightItem.category}
                                        </span>
                                        <span className="bg-white/20 backdrop-blur-md text-white text-[9px] font-bold px-2.5 py-1 rounded-xl border border-white/20 flex items-center gap-1">
                                            <Sparkles className="w-3 h-3" /> Featured
                                        </span>
                                    </div>

                                    {spotlightItem.rating && (
                                        <div className="absolute top-3.5 right-3.5 bg-black/30 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1 rounded-xl flex items-center gap-1 z-10">
                                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> {spotlightItem.rating}
                                        </div>
                                    )}

                                    <div className="absolute bottom-0 left-0 right-0 p-5 z-10">
                                        {spotlightItem.location && (
                                            <div className="flex items-center gap-1 text-[9px] text-white/80 font-medium mb-1.5">
                                                <MapPin className="w-3 h-3" /> {spotlightItem.location}
                                            </div>
                                        )}
                                        <h2 className="text-xl font-black font-display text-white tracking-tight leading-tight mb-1.5">
                                            {spotlightItem.title}
                                        </h2>
                                        <p className="text-[11px] text-white/70 line-clamp-2 leading-relaxed mb-3">
                                            {spotlightItem.shortDescription}
                                        </p>
                                        <div className="flex items-center gap-2">
                                            {spotlightItem.duration && (
                                                <span className="inline-flex items-center gap-1 text-[9px] text-white/80 bg-white/15 backdrop-blur px-2 py-1 rounded-lg">
                                                    <Clock className="w-2.5 h-2.5" /> {spotlightItem.duration}
                                                </span>
                                            )}
                                            {spotlightItem.bestTime && (
                                                <span className="inline-flex items-center gap-1 text-[9px] text-white/80 bg-white/15 backdrop-blur px-2 py-1 rounded-lg">
                                                    <Calendar className="w-2.5 h-2.5" /> {spotlightItem.bestTime}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </Link>
                            </motion.section>
                        )}

                        {/* ── 2. Highlighted Stories Row (horizontal scroll) ── */}
                        {storyItems.length > 0 && (
                            <motion.section {...fadeInUp}>
                                <div className="flex items-center justify-between mb-4">
                                    <div>
                                        <h2 className="text-lg font-black text-base-content font-display tracking-tight">Highlights</h2>
                                        <p className="text-[11px] text-base-content/45 mt-0.5">Editor&apos;s picks for you</p>
                                    </div>
                                </div>
                                <div className="flex overflow-x-auto snap-x snap-mandatory gap-3.5 pb-3 scrollbar-hide pl-6 pr-5">
                                    {storyItems.map((item, i) => {
                                        const accent = CATEGORY_ACCENT[item.category] || CATEGORY_ACCENT.culture;
                                        return (
                                            <motion.div
                                                key={item.id}
                                                initial={{ opacity: 0, x: 30 }}
                                                whileInView={{ opacity: 1, x: 0 }}
                                                viewport={{ once: true }}
                                                transition={{ duration: 0.4, delay: i * 0.06 }}
                                            >
                                                <Link
                                                    href={`/discover/${item.slug}`}
                                                    className="snap-start shrink-0 w-[180px] relative h-[250px] rounded-3xl overflow-hidden shadow-[0_8px_25px_rgba(0,0,0,0.12)] active:scale-95 transition-transform block"
                                                >
                                                    <ImageWithFallback src={item.image} alt={item.title} className="w-full h-full object-cover" />
                                                    <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] pointer-events-none" style={{
                                                        maskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 65%, rgba(0,0,0,0) 100%)',
                                                        WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 65%, rgba(0,0,0,0) 100%)',
                                                    }} />

                                                    <div className="absolute top-2.5 left-2.5 z-10">
                                                        <span className={`bg-gradient-to-r ${accent.gradient} text-white px-2.5 py-0.5 rounded-lg text-[8px] font-bold uppercase tracking-wider shadow`}>
                                                            {item.category}
                                                        </span>
                                                    </div>

                                                    {item.rating && (
                                                        <div className="absolute top-2.5 right-2.5 bg-black/30 backdrop-blur-md text-white text-[9px] font-bold px-2 py-0.5 rounded-lg flex items-center gap-0.5 z-10">
                                                            <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" /> {item.rating}
                                                        </div>
                                                    )}

                                                    <div className="absolute bottom-0 left-0 right-0 p-3.5 text-white z-10">
                                                        {item.location && (
                                                            <div className="flex items-center gap-1 text-[8px] text-white/70 font-medium mb-1">
                                                                <MapPin className="w-2.5 h-2.5" /> {item.location}
                                                            </div>
                                                        )}
                                                        <h3 className="font-black font-display text-sm tracking-tight leading-snug line-clamp-2">{item.title}</h3>
                                                    </div>
                                                </Link>
                                            </motion.div>
                                        );
                                    })}
                                </div>
                            </motion.section>
                        )}

                        {/* ── 3. Feed Cards ── */}
                        {feedItems.length > 0 && (
                            <motion.section {...fadeInUp}>
                                <div className="flex items-center justify-between mb-4">
                                    <div>
                                        <h2 className="text-lg font-black text-base-content font-display tracking-tight">
                                            {activeTab === 'all' ? 'Explore All' : (TABS.find(t => t.id === activeTab)?.label || 'Discover')}
                                        </h2>
                                        <p className="text-[11px] text-base-content/45 mt-0.5">
                                            {feedItems.length} {feedItems.length === 1 ? 'discovery' : 'discoveries'}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex flex-col gap-4">
                                    {feedItems.map((item, i) => {
                                        const accent = CATEGORY_ACCENT[item.category] || CATEGORY_ACCENT.culture;
                                        return (
                                            <motion.div
                                                key={item.id}
                                                initial={{ opacity: 0, y: 16 }}
                                                whileInView={{ opacity: 1, y: 0 }}
                                                viewport={{ once: true }}
                                                transition={{ duration: 0.4, delay: i * 0.05 }}
                                            >
                                                <Link
                                                    href={`/discover/${item.slug}`}
                                                    className="flex bg-base-100 rounded-3xl shadow-[0_6px_24px_rgba(0,0,0,0.08)] overflow-hidden min-h-[136px] border border-base-300/50 p-2 active:scale-[0.97] transition-transform"
                                                >
                                                    {/* Thumbnail */}
                                                    <div className="w-[106px] sm:w-[120px] shrink-0 relative rounded-2xl overflow-hidden">
                                                        <ImageWithFallback src={item.image} alt={item.title} className="w-full h-full object-cover" />
                                                        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />

                                                        {item.rating && (
                                                            <div className="absolute top-1.5 left-1.5 bg-black/30 backdrop-blur-md text-white text-[8px] font-bold px-1.5 py-0.5 rounded-lg flex items-center gap-0.5">
                                                                <Star className="w-2.5 h-2.5 fill-yellow-400 text-yellow-400" /> {item.rating}
                                                            </div>
                                                        )}

                                                        {item.spiceLevel && (
                                                            <div className={`absolute bottom-1.5 left-1.5 ${SPICE_COLORS[item.spiceLevel] || 'bg-gray-500/80'} backdrop-blur-md text-white text-[7px] font-bold px-1.5 py-0.5 rounded-lg flex items-center gap-0.5`}>
                                                                <Flame className="w-2.5 h-2.5" /> {item.spiceLevel}
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* Details */}
                                                    <div className="p-3 pl-3.5 flex flex-col justify-center flex-1 min-w-0">
                                                        <div className="flex items-center gap-1.5 mb-1.5 min-w-0">
                                                            <span className={`shrink-0 bg-gradient-to-r ${accent.gradient} text-white px-2 py-0.5 rounded-md text-[7px] font-bold uppercase tracking-wider`}>
                                                                {item.category}
                                                            </span>
                                                            {item.location && (
                                                                <span className="min-w-0 max-w-[52%] flex items-center gap-0.5 text-[9px] text-base-content/40 font-medium truncate">
                                                                    <MapPin className="w-2.5 h-2.5 shrink-0" /> {item.location}
                                                                </span>
                                                            )}
                                                        </div>

                                                        <h3 className="font-black text-[13px] leading-snug text-base-content mb-1 line-clamp-2 tracking-tight">
                                                            {item.title}
                                                        </h3>

                                                        <p className="text-[10px] text-base-content/45 line-clamp-2 leading-relaxed mb-2">
                                                            {item.shortDescription}
                                                        </p>

                                                        <div className="grid grid-cols-[1fr_auto] items-center gap-2 mt-auto min-w-0">
                                                            <div className="flex items-center gap-1.5 min-w-0">
                                                                {item.duration && (
                                                                    <span className="inline-flex items-center gap-0.5 text-[8px] font-semibold text-base-content/40 bg-base-200/70 px-1.5 py-0.5 rounded-md shrink-0">
                                                                        <Clock className="w-2.5 h-2.5" />
                                                                        <span className="truncate">{item.duration}</span>
                                                                    </span>
                                                                )}
                                                                {item.bestTime && (
                                                                    <span className="inline-flex items-center gap-0.5 text-[8px] font-semibold text-base-content/40 bg-base-200/70 px-1.5 py-0.5 rounded-md min-w-0 max-w-[120px]">
                                                                        <Calendar className="w-2.5 h-2.5 shrink-0" />
                                                                        <span className="truncate">{item.bestTime}</span>
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <ArrowRight className="w-3.5 h-3.5 text-primary shrink-0" />
                                                        </div>
                                                    </div>
                                                </Link>
                                            </motion.div>
                                        );
                                    })}
                                </div>
                            </motion.section>
                        )}

                        {/* If no highlighted items exist but we have items, show all as feed */}
                        {!spotlightItem && storyItems.length === 0 && feedItems.length === 0 && items.length > 0 && (
                            <motion.section {...fadeInUp}>
                                <div className="flex items-center justify-between mb-4">
                                    <div>
                                        <h2 className="text-lg font-black text-base-content font-display tracking-tight">
                                            {TABS.find(t => t.id === activeTab)?.label || 'Discover'}
                                        </h2>
                                        <p className="text-[11px] text-base-content/45 mt-0.5">
                                            {items.length} {items.length === 1 ? 'discovery' : 'discoveries'}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex flex-col gap-4">
                                    {items.map((item, i) => {
                                        const accent = CATEGORY_ACCENT[item.category] || CATEGORY_ACCENT.culture;
                                        return (
                                            <motion.div
                                                key={item.id}
                                                initial={{ opacity: 0, y: 16 }}
                                                whileInView={{ opacity: 1, y: 0 }}
                                                viewport={{ once: true }}
                                                transition={{ duration: 0.4, delay: i * 0.05 }}
                                            >
                                                <Link
                                                    href={`/discover/${item.slug}`}
                                                    className="flex bg-base-100 rounded-3xl shadow-[0_6px_24px_rgba(0,0,0,0.08)] overflow-hidden min-h-[136px] border border-base-300/50 p-2 active:scale-[0.97] transition-transform"
                                                >
                                                    <div className="w-[106px] sm:w-[120px] shrink-0 relative rounded-2xl overflow-hidden">
                                                        <ImageWithFallback src={item.image} alt={item.title} className="w-full h-full object-cover" />
                                                        {item.rating && (
                                                            <div className="absolute top-1.5 left-1.5 bg-black/30 backdrop-blur-md text-white text-[8px] font-bold px-1.5 py-0.5 rounded-lg flex items-center gap-0.5">
                                                                <Star className="w-2.5 h-2.5 fill-yellow-400 text-yellow-400" /> {item.rating}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="p-3 pl-3.5 flex flex-col justify-center flex-1 min-w-0">
                                                        <span className={`bg-gradient-to-r ${accent.gradient} text-white px-2 py-0.5 rounded-md text-[7px] font-bold uppercase tracking-wider w-fit mb-1.5`}>
                                                            {item.category}
                                                        </span>
                                                        <h3 className="font-black text-[13px] leading-snug text-base-content mb-1 line-clamp-2 tracking-tight">{item.title}</h3>
                                                        <p className="text-[10px] text-base-content/45 line-clamp-2 leading-relaxed">{item.shortDescription}</p>
                                                    </div>
                                                </Link>
                                            </motion.div>
                                        );
                                    })}
                                </div>
                            </motion.section>
                        )}
                    </>
                )}
            </main>

            <MobilePoweredBy />
            <MobileBottomNav />
            <Chatbot currentPage="discover" />
        </div>
    );
};
