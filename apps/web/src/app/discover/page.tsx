"use client";

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Header, Footer, Chatbot } from '../../components/layout/Navigation';
import { ImageWithFallback } from '../../components/common/ImageWithFallback';
import { DiscoverLayout } from '../../components/discover/DiscoverLayout';
import { useAuth } from '../../context/AuthContext';
import { AdminDiscoverActions } from '../../components/admin/AdminDiscoverActions';
import { AdminDiscoverToolbar } from '../../components/admin/AdminDiscoverToolbar';
import { motion, AnimatePresence } from 'framer-motion';
import { DiscoverCategory, DiscoverContentItem, getDiscoverItems } from '../../services/discover.service';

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

export default function DiscoverPage() {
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
                const data = await getDiscoverItems(activeTab === 'all' ? undefined : CATEGORY_MAP[activeTab]);
                if (!active) return;
                setItems(data.items || []);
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
    }, [activeTab, reloadTick]);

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

                {error && (
                    <div className="mb-8 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {loading ? (
                    <div className="flex justify-center py-20">
                        <span className="loading loading-spinner loading-lg text-primary" />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {items.map((item) => (
                        <Link
                            key={item.id}
                            href={`/discover/${item.slug}`}
                            onClick={(e) => {
                                if (!isSelectMode) return;
                                e.preventDefault();
                                setSelectedIds((prev) =>
                                    prev.includes(item.id)
                                        ? prev.filter((id) => id !== item.id)
                                        : [...prev, item.id],
                                );
                            }}
                            className="bg-base-100 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-base-200 group h-full flex flex-col"
                        >
                            <div className="aspect-[4/3] overflow-hidden relative">
                                <ImageWithFallback
                                    src={item.image}
                                    alt={item.title}
                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                />
                                <div className="absolute top-3 left-3">
                                    <span className="bg-black/50 backdrop-blur-md text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border border-white/10">
                                        {item.category}
                                    </span>
                                </div>
                                {isAdmin && (
                                    <div className="absolute top-3 right-3 z-10">
                                        <AdminDiscoverActions
                                            itemId={item.id}
                                            itemTitle={item.title}
                                            onRefresh={handleRefresh}
                                            variant="card"
                                        />
                                    </div>
                                )}
                            </div>
                            <div className="p-6 flex flex-col grow">
                                <h3 className="text-xl font-bold font-display mb-2 group-hover:text-primary transition-colors">
                                    {item.title}
                                </h3>
                                <p className="text-sm text-base-content/60 leading-relaxed line-clamp-3 mb-4">
                                    {item.shortDescription}
                                </p>

                                <div className="mt-auto flex items-center justify-between">
                                    <div className="flex flex-wrap gap-2">
                                        {item.tags.slice(0, 2).map((tag) => (
                                            <span key={tag} className="text-[10px] font-bold text-base-content/40 bg-base-200 px-2 py-1 rounded-md">
                                                #{tag}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                    </div>
                )}

                {!loading && items.length === 0 && (
                    <div className="text-center py-20 text-base-content/40">
                        <p>No items found in this category.</p>
                    </div>
                )}

            </DiscoverLayout>

            <Footer />
            <Chatbot currentPage="discover" />
        </div>
    );
}
