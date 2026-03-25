"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Header, Footer, Chatbot } from '../../components/layout/Navigation';
import { ImageWithFallback } from '../../components/common/ImageWithFallback';
import { DiscoverLayout } from '../../components/discover/DiscoverLayout';
import { ArrowRight } from 'lucide-react';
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
    const [activeTab, setActiveTab] = useState('all');
    const [currentHero, setCurrentHero] = useState(0);
    const [items, setItems] = useState<DiscoverContentItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Initial tab from URL hash or query (basic implementation)
    useEffect(() => {
        const handleHashChange = () => {
            const hash = window.location.hash.replace('#', '');
            if (hash === 'experiences') setActiveTab('experience');
            if (hash === 'culture') setActiveTab('culture');
            if (hash === 'cuisine') setActiveTab('cuisine');
            if (hash === 'events') setActiveTab('event');
        };

        handleHashChange(); // Run on mount
        window.addEventListener('hashchange', handleHashChange);
        return () => window.removeEventListener('hashchange', handleHashChange);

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
    }, [activeTab]);

    return (
        <div className="min-h-screen bg-base-100 font-sans text-base-content bg-gradient-to-b from-base-100 to-base-200/50">
            <Header />

            {/* HERO SECTION */}
            <section className="relative h-[35vh] md:h-[50vh] min-h-[260px] md:min-h-[400px] flex items-center justify-center overflow-hidden">
                <AnimatePresence>
                    <motion.div
                        key={currentHero}
                        initial={{ opacity: 0, scale: 1.05 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1.5, ease: "easeInOut" }}
                        className="absolute inset-0"
                    >
                        <ImageWithFallback
                            src={HERO_IMAGES[currentHero]}
                            alt="Sri Lanka Discovery"
                            className="w-full h-full object-cover object-[center_25%]"
                        />
                    </motion.div>
                </AnimatePresence>
                <div className="absolute inset-0 bg-black/40 z-0" />

                <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto mt-10">
                    <h1 className="text-3xl md:text-6xl font-bold font-display mb-3 md:mb-4 animate-fade-in-up">
                        Explore Deeper
                    </h1>
                    <p className="text-sm md:text-lg text-white/80 max-w-2xl mx-auto">
                        Uncover the stories, flavors, and secrets of our island paradise.
                    </p>
                </div>
            </section>

            {/* MAIN CONTENT WITH TABS */}
            <DiscoverLayout activeTab={activeTab} onTabChange={setActiveTab}>
                {/* Category Description */}
                <div className="mb-8 text-center max-w-2xl mx-auto">
                    <p className="text-lg text-base-content/70">
                        {activeTab === 'all' && "Discover the island's hidden gems, from ancient cities to pristine beaches."}
                        {activeTab === 'experience' && "Unforgettable adventures and journeys that define Sri Lanka."}
                        {activeTab === 'culture' && "Immerse yourself in thousands of years of history and tradition."}
                        {activeTab === 'cuisine' && "A culinary journey through spices, flavors, and island delicacies."}
                        {activeTab === 'event' && "Celebrate with us at vibrant festivals and cultural gatherings."}
                    </p>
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
                                    <span className="flex items-center gap-1 text-xs font-semibold text-primary opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                        View
                                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                                    </span>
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
