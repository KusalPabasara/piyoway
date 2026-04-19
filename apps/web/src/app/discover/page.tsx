"use client";

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Header, Footer, Chatbot } from '../../components/layout/Navigation';
import { MobileDiscoverPage } from '../../components/mobile/MobileDiscoverPage';
import { ImageWithFallback } from '../../components/common/ImageWithFallback';
import { DiscoverLayout } from '../../components/discover/DiscoverLayout';
import { useAuth } from '../../context/AuthContext';
import { AdminDiscoverActions } from '../../components/admin/AdminDiscoverActions';
import { AdminDiscoverToolbar } from '../../components/admin/AdminDiscoverToolbar';
import { motion, AnimatePresence } from 'framer-motion';
import { DiscoverCategory, DiscoverContentItem, getAdminDiscoverItems, getDiscoverItems } from '../../services/discover.service';
import { ArrowRight, Calendar, CheckSquare, Clock, Flame, MapPin, Star } from 'lucide-react';

const HERO_IMAGES = [
    '/images/experiences/train.webp',
    '/images/experiences/tea_trails.webp',
    '/images/experiences/stilt_fishing.webp',
    '/images/experiences/leopard_safari.webp',
    '/images/experiences/proketail.webp'
];

const CATEGORY_MAP: Record<string, Uppercase<DiscoverCategory>> = {
    experience: 'EXPERIENCE',
    culture: 'CULTURE',
    cuisine: 'CUISINE',
    event: 'EVENT',
};

const CATEGORY_ACCENT: Record<string, { bg: string; text: string; border: string }> = {
    experience: { bg: 'bg-emerald-500', text: 'text-emerald-600', border: 'border-emerald-200' },
    culture: { bg: 'bg-purple-500', text: 'text-purple-600', border: 'border-purple-200' },
    cuisine: { bg: 'bg-orange-500', text: 'text-orange-600', border: 'border-orange-200' },
    event: { bg: 'bg-rose-500', text: 'text-rose-600', border: 'border-rose-200' },
};

const cardStagger = (i: number) => ({ delay: 0.05 * i });

function dedupeDiscoverItems(input: DiscoverContentItem[]): DiscoverContentItem[] {
    const seen = new Set<string>();
    return input.filter((item) => {
        const key = `${String(item.category || '').toLowerCase()}:${String(item.title || '').trim().toLowerCase()}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });
}

export default function DiscoverPage() {
    const [isMobileView, setIsMobileView] = useState(false);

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

    const { user, loading: authLoading } = useAuth();
    const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPERADMIN';
    const [activeTab, setActiveTab] = useState('all');
    const [currentHero, setCurrentHero] = useState(0);
    const [items, setItems] = useState<DiscoverContentItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isSelectMode, setIsSelectMode] = useState(false);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [reloadTick, setReloadTick] = useState(0);

    const handleRefresh = useCallback(() => {
        setReloadTick((prev) => prev + 1);
    }, []);

    const handleToggleSelect = useCallback(() => {
        setIsSelectMode((prev) => !prev);
        setSelectedIds([]);
    }, []);

    const handleClearSelection = useCallback(() => {
        setSelectedIds([]);
    }, []);

    const handleItemsDeleted = useCallback((ids: string[]) => {
        if (!ids.length) return;
        setItems((prev) => prev.filter((item) => !ids.includes(item.id)));
        setSelectedIds((prev) => prev.filter((id) => !ids.includes(id)));
    }, []);

    // Initial tab from URL hash
    useEffect(() => {
        const handleHashChange = () => {
            const hash = window.location.hash.replace('#', '');
            if (hash === 'experiences') setActiveTab('experience');
            if (hash === 'culture') setActiveTab('culture');
            if (hash === 'cuisine') setActiveTab('cuisine');
            if (hash === 'events') setActiveTab('event');
        };

        handleHashChange();
        window.addEventListener('hashchange', handleHashChange);
        return () => window.removeEventListener('hashchange', handleHashChange);
    }, []);

    // Hero image carousel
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
            setError('');
            try {
                const data = isAdmin
                    ? await getAdminDiscoverItems(activeTab === 'all' ? undefined : CATEGORY_MAP[activeTab])
                    : await getDiscoverItems(activeTab === 'all' ? undefined : CATEGORY_MAP[activeTab]);
                if (!active) return;
                setItems(dedupeDiscoverItems(data.items || []));
            } catch (err: any) {
                if (!active) return;
                setError(err.message || 'Failed to load discover content');
            } finally {
                if (active) setLoading(false);
            }
        };

        load();
        return () => {
            active = false;
        };
    }, [activeTab, isAdmin, reloadTick]);

    const catInfo = {
        all: {
            title: 'Discover Sri Lanka',
            desc: 'Stories, flavors, and experiences across the island.',
        },
        experience: {
            title: 'Experiences',
            desc: 'Hands-on adventures and unforgettable local moments.',
        },
        culture: {
            title: 'Culture & Heritage',
            desc: 'Temples, traditions, and timeless places.',
        },
        cuisine: {
            title: 'Cuisine',
            desc: 'Signature dishes and must-try flavors.',
        },
        event: {
            title: 'Events & Festivals',
            desc: 'Colorful celebrations and seasonal events.',
        },
    }[activeTab as 'all' | 'experience' | 'culture' | 'cuisine' | 'event'];

    if (isMobileView) {
        return <MobileDiscoverPage />;
    }

    return (
        <div className="min-h-screen bg-base-100 font-sans text-base-content">
            <Header />

            {/* ═══════════════════════════════════════════════ */}
            {/* HERO SECTION                                    */}
            {/* ═══════════════════════════════════════════════ */}
            <section className="relative h-[50vh] md:h-[65vh] min-h-[320px] md:min-h-[450px] flex items-end overflow-hidden">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentHero}
                        initial={{ opacity: 0, scale: 1.08 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1.2, ease: "easeOut" }}
                        className="absolute inset-0"
                    >
                        <ImageWithFallback
                            src={HERO_IMAGES[currentHero]}
                            alt="Sri Lanka Discovery"
                            className="w-full h-full object-cover object-[center_25%]"
                            priority={currentHero === 0}
                        />
                    </motion.div>
                </AnimatePresence>

                {/* Gradient overlays */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10 z-0" />
                <div
                    className="absolute bottom-0 left-0 right-0 h-[40%] backdrop-blur-[2px] z-0"
                    style={{
                        maskImage: "linear-gradient(to top, black 30%, transparent 100%)",
                        WebkitMaskImage: "linear-gradient(to top, black 30%, transparent 100%)",
                    }}
                />

                {/* Hero content */}
                <div className="relative z-10 w-full max-w-7xl mx-auto px-4 md:px-8 pb-8 md:pb-12">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <span className="inline-block px-4 py-1.5 bg-white/15 backdrop-blur-md text-white text-[11px] font-bold uppercase tracking-widest rounded-full border border-white/20 mb-4">
                            Discover Sri Lanka
                        </span>
                        <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold font-display text-white mb-3 drop-shadow-xl leading-tight max-w-3xl">
                            Explore Deeper
                        </h1>
                        <p className="text-sm md:text-lg text-white/75 max-w-xl leading-relaxed">
                            Uncover the stories, flavors, and secrets of our island paradise.
                        </p>
                    </motion.div>

                    {/* Carousel indicators */}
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

                {/* Admin Toolbar */}
                {isAdmin && (
                    <div className="absolute top-24 right-4 z-20">
                        <AdminDiscoverToolbar
                            onRefresh={handleRefresh}
                            onItemsDeleted={handleItemsDeleted}
                            selectedIds={selectedIds}
                            onToggleSelect={handleToggleSelect}
                            isSelectMode={isSelectMode}
                            onClearSelection={handleClearSelection}
                        />
                    </div>
                )}
            </section>

            {/* ═══════════════════════════════════════════════ */}
            {/* MAIN CONTENT WITH TABS                          */}
            {/* ═══════════════════════════════════════════════ */}
            <DiscoverLayout activeTab={activeTab} onTabChange={setActiveTab}>
                {/* Category Header */}
                <div className="mb-8 text-center max-w-2xl mx-auto">
                    <h2 className="text-2xl md:text-3xl font-bold font-display mb-2">{catInfo.title}</h2>
                    <p className="text-base text-base-content/60 leading-relaxed">
                        {catInfo.desc}
                    </p>
                    {error && (
                        <p className="text-xs text-warning mt-2">{error}</p>
                    )}
                </div>

                {!loading && items.length > 0 && (
                    <div className="mb-6 flex items-center justify-between">
                        <p className="text-sm font-medium text-base-content/50">
                            {items.length} {items.length === 1 ? 'discovery' : 'discoveries'} found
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
                                    <div className="flex gap-2 pt-2">
                                        <div className="h-6 w-14 bg-base-200 rounded-md animate-pulse" />
                                        <div className="h-6 w-14 bg-base-200 rounded-md animate-pulse" />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {items.map((item, idx) => {
                        const accent = CATEGORY_ACCENT[item.category] || CATEGORY_ACCENT.culture;
                        const isSelected = selectedIds.includes(item.id);

                        return (
                            <motion.div
                                key={item.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={cardStagger(idx)}
                                className="relative group"
                            >
                                {isSelectMode && (
                                    <button
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            setSelectedIds((prev) =>
                                                prev.includes(item.id) ? prev.filter((id) => id !== item.id) : [...prev, item.id],
                                            );
                                        }}
                                        className={`absolute top-3 right-3 z-20 w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-200 ${isSelected
                                            ? 'bg-blue-500 text-white shadow-lg'
                                            : 'bg-white/80 text-base-content/40 hover:bg-white hover:text-base-content'
                                            }`}
                                    >
                                        <CheckSquare className="w-4 h-4" />
                                    </button>
                                )}

                                {isAdmin && !isSelectMode && (
                                    <div className="absolute top-3 right-3 z-20">
                                        <AdminDiscoverActions
                                            itemId={item.id}
                                            itemTitle={item.title}
                                            onRefresh={handleRefresh}
                                            variant="card"
                                        />
                                    </div>
                                )}

                                <Link
                                    href={`/discover/${item.slug}`}
                                    onClick={(e) => {
                                        if (!isSelectMode) return;
                                        e.preventDefault();
                                        setSelectedIds((prev) =>
                                            prev.includes(item.id) ? prev.filter((id) => id !== item.id) : [...prev, item.id],
                                        );
                                    }}
                                    className={`bg-base-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border h-full flex flex-col ${isSelected
                                        ? 'border-blue-500 ring-2 ring-blue-500/30'
                                        : 'border-base-200/80 hover:border-base-300'
                                        }`}
                                >
                                    <div className="aspect-[16/10] overflow-hidden relative">
                                        <ImageWithFallback
                                            src={item.image}
                                            alt={item.title}
                                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

                                        <div className="absolute top-3 left-3">
                                            <div className="flex items-center gap-2">
                                                <span className={`${accent.bg} text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-lg`}>
                                                    {item.category}
                                                </span>
                                                {isAdmin && item.status === 'DRAFT' && (
                                                    <span className="bg-amber-500 text-white px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-lg">
                                                        Draft
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                                            {item.location && (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-black/40 backdrop-blur-md text-white text-[11px] font-semibold rounded-lg border border-white/10">
                                                    <MapPin className="w-3 h-3" />
                                                    {item.location}
                                                </span>
                                            )}
                                            {item.rating && (
                                                <span className="inline-flex items-center gap-1 px-2 py-1 bg-black/40 backdrop-blur-md text-white text-[11px] font-bold rounded-lg border border-white/10">
                                                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                                    {item.rating}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="p-5 flex flex-col grow">
                                        <h3 className="text-lg font-bold font-display mb-1.5 group-hover:text-primary transition-colors line-clamp-1">
                                            {item.title}
                                        </h3>
                                        {item.subtitle && (
                                            <p className="text-xs font-medium text-base-content/50 mb-2 line-clamp-1">{item.subtitle}</p>
                                        )}
                                        <p className="text-sm text-base-content/60 leading-relaxed line-clamp-2 mb-4">
                                            {item.shortDescription}
                                        </p>

                                        <div className="flex flex-wrap items-center gap-1.5 mb-4">
                                            {item.duration && (
                                                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-base-content/50 bg-base-200/60 px-2 py-1 rounded-md">
                                                    <Clock className="w-3 h-3" />
                                                    {item.duration}
                                                </span>
                                            )}
                                            {item.bestTime && (
                                                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-base-content/50 bg-base-200/60 px-2 py-1 rounded-md">
                                                    <Calendar className="w-3 h-3" />
                                                    {item.bestTime}
                                                </span>
                                            )}
                                            {item.spiceLevel && (
                                                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-base-content/50 bg-base-200/60 px-2 py-1 rounded-md">
                                                    <Flame className="w-3 h-3" />
                                                    {item.spiceLevel}
                                                </span>
                                            )}
                                        </div>

                                        <div className="mt-auto flex items-center justify-between pt-3 border-t border-base-200/60">
                                            <div className="flex flex-wrap gap-1.5">
                                                {item.tags.slice(0, 2).map((tag, i) => (
                                                    <span key={`${tag}-${i}`} className="text-[10px] font-bold text-primary/60 bg-primary/5 border border-primary/10 px-2 py-0.5 rounded-md">
                                                        #{tag}
                                                    </span>
                                                ))}
                                            </div>
                                            {!isSelectMode && (
                                                <span className="flex items-center gap-1 text-xs font-semibold text-primary opacity-0 group-hover:opacity-100 transition-all duration-300">
                                                    Read more
                                                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </Link>
                            </motion.div>
                        );
                    })}
                    </div>
                )}

                {!loading && items.length === 0 && (
                    <div className="text-center py-24">
                        <div className="w-16 h-16 bg-base-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <MapPin className="w-7 h-7 text-base-content/30" />
                        </div>
                        <h3 className="font-bold text-lg text-base-content/60 mb-1">No discoveries yet</h3>
                        <p className="text-sm text-base-content/40">Check back soon for new content in this category.</p>
                    </div>
                )}

            </DiscoverLayout>

            <Footer />
            <Chatbot currentPage="discover" />
        </div>
    );
}
