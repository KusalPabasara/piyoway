"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
    ArrowLeft, MapPin, Calendar, Clock, Star, Flame,
    Sparkles, Info, ChevronRight, Heart, Share2
} from 'lucide-react';
import { Header, Footer, Chatbot } from '../../../components/layout/Navigation';
import { ImageWithFallback } from '../../../components/common/ImageWithFallback';
import { DiscoverContentItem, getDiscoverItem } from '../../../services/discover.service';

const SPICE_COLORS: Record<string, string> = {
    'Mild': 'text-green-500',
    'Medium': 'text-yellow-500',
    'Medium-Hot': 'text-orange-500',
    'Hot': 'text-red-500',
    'Varies': 'text-purple-500',
    'None': 'text-base-content/40',
};

const CATEGORY_GRADIENT: Record<string, string> = {
    culture: 'from-indigo-500/30 to-purple-600/30',
    experience: 'from-emerald-500/30 to-teal-600/30',
    cuisine: 'from-amber-500/30 to-orange-600/30',
    event: 'from-rose-500/30 to-pink-600/30',
    heritage: 'from-sky-500/30 to-blue-600/30',
    nature: 'from-lime-500/30 to-green-600/30',
};

const CATEGORY_ACCENT: Record<string, string> = {
    culture: 'bg-indigo-500',
    experience: 'bg-emerald-500',
    cuisine: 'bg-amber-500',
    event: 'bg-rose-500',
    heritage: 'bg-sky-500',
    nature: 'bg-lime-600',
};

// Stagger animation helper
const stagger = (i: number) => ({ delay: 0.1 + i * 0.05 });

export default function DiscoverDetailPage({ params }: { params: { id: string } }) {
    const router = useRouter();
    const [item, setItem] = useState<DiscoverContentItem | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;

        const load = async () => {
            try {
                const data = await getDiscoverItem(params.id);
                if (active) setItem(data);
            } catch {
                if (active) setItem(null);
            } finally {
                if (active) setLoading(false);
            }
        };

        load();
        return () => {
            active = false;
        };
    }, [params.id]);

    if (loading) {
        return (
            <div className="min-h-screen bg-base-100 font-sans text-base-content">
                <Header />
                <div className="flex min-h-[60vh] items-center justify-center">
                    <span className="loading loading-spinner loading-lg text-primary" />
                </div>
                <Footer />
            </div>
        );
    }

    if (!item) {
        return (
            <div className="min-h-screen bg-base-100 font-sans text-base-content">
                <Header />
                <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
                    <h1 className="text-3xl font-bold font-display">Not Found</h1>
                    <p className="text-base-content/60">This experience could not be found.</p>
                    <button
                        onClick={() => router.push('/discover')}
                        className="btn btn-primary rounded-full"
                    >
                        Back to Discover
                    </button>
                </div>
                <Footer />
            </div>
        );
    }

    const gradient = CATEGORY_GRADIENT[item.category] || CATEGORY_GRADIENT.culture;
    const accent = CATEGORY_ACCENT[item.category] || CATEGORY_ACCENT.culture;

    const handleShare = async () => {
        if (navigator.share) {
            await navigator.share({
                title: item.title,
                text: item.shortDescription,
                url: window.location.href,
            });
        } else {
            await navigator.clipboard.writeText(window.location.href);
        }
    };

    return (
        <div className="min-h-screen bg-base-100 font-sans text-base-content">
            <Header />

            {/* ═══════════════════════════════════════════════ */}
            {/* HERO BANNER                                     */}
            {/* ═══════════════════════════════════════════════ */}
            <section className="relative h-[35vh] md:h-[60vh] overflow-hidden">
                <motion.div
                    initial={{ scale: 1.08 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 1.2, ease: 'easeOut' }}
                    className="absolute inset-0"
                >
                    <ImageWithFallback
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover"
                    />
                </motion.div>
                <div className={`absolute inset-0 bg-gradient-to-t ${gradient}`} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                {/* Back + Share buttons */}
                <div className="absolute top-24 left-0 right-0 z-10 max-w-7xl mx-auto px-4 md:px-8 flex items-center justify-between">
                    <motion.button
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        onClick={() => router.back()}
                        className="flex items-center gap-2 px-4 py-2.5 bg-white/10 backdrop-blur-xl border border-white/20 text-white rounded-2xl text-sm font-semibold hover:bg-white/20 transition-all duration-200 group"
                    >
                        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
                        Back
                    </motion.button>
                    <motion.button
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        onClick={handleShare}
                        className="flex items-center gap-2 px-4 py-2.5 bg-white/10 backdrop-blur-xl border border-white/20 text-white rounded-2xl text-sm font-semibold hover:bg-white/20 transition-all duration-200"
                    >
                        <Share2 className="w-4 h-4" />
                        Share
                    </motion.button>
                </div>

                {/* Title overlay at bottom of hero */}
                <div className="absolute bottom-0 left-0 right-0 z-10">
                    <div className="max-w-7xl mx-auto px-4 md:px-8 pb-6 md:pb-10">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6 }}
                        >
                            <span className={`inline-block px-4 py-1.5 ${accent} text-white text-[11px] font-bold uppercase tracking-widest rounded-full mb-4 shadow-lg`}>
                                {item.category}
                            </span>
                            <h1 className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-bold font-display text-white mb-2 md:mb-3 drop-shadow-xl leading-tight max-w-3xl">
                                {item.title}
                            </h1>
                            {item.subtitle && (
                                <p className="text-sm md:text-xl text-white/80 font-medium drop-shadow-md max-w-2xl">
                                    {item.subtitle}
                                </p>
                            )}
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* ═══════════════════════════════════════════════ */}
            {/* CONTENT BODY                                    */}
            {/* ═══════════════════════════════════════════════ */}
            <section className="max-w-7xl mx-auto px-4 md:px-8 py-8 md:py-16">
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-8 lg:gap-16">

                    {/* ── LEFT COLUMN: Main Content ── */}
                    <div className="space-y-8">

                        {/* Description Lead */}
                        <motion.p
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={stagger(0)}
                            className="text-lg md:text-2xl leading-relaxed font-medium text-base-content/85"
                        >
                            {item.shortDescription}
                        </motion.p>

                        {/* Metadata Pill Row */}
                        <motion.div
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={stagger(1)}
                            className="flex flex-wrap gap-3"
                        >
                            {item.location && (
                                <span className="inline-flex items-center gap-2 px-4 py-2.5 bg-base-200/60 rounded-xl text-sm font-semibold text-base-content/70 border border-base-300/50 hover:bg-base-200 hover:-translate-y-0.5 transition-all duration-200">
                                    <MapPin className="w-4 h-4 text-primary" />
                                    {item.location}
                                </span>
                            )}
                            {item.bestTime && (
                                <span className="inline-flex items-center gap-2 px-4 py-2.5 bg-base-200/60 rounded-xl text-sm font-semibold text-base-content/70 border border-base-300/50 hover:bg-base-200 hover:-translate-y-0.5 transition-all duration-200">
                                    <Calendar className="w-4 h-4 text-secondary" />
                                    {item.bestTime}
                                </span>
                            )}
                            {item.duration && (
                                <span className="inline-flex items-center gap-2 px-4 py-2.5 bg-base-200/60 rounded-xl text-sm font-semibold text-base-content/70 border border-base-300/50 hover:bg-base-200 hover:-translate-y-0.5 transition-all duration-200">
                                    <Clock className="w-4 h-4 text-emerald-500" />
                                    {item.duration}
                                </span>
                            )}
                            {item.rating && (
                                <span className="inline-flex items-center gap-2 px-4 py-2.5 bg-base-200/60 rounded-xl text-sm font-semibold text-base-content/70 border border-base-300/50 hover:bg-base-200 hover:-translate-y-0.5 transition-all duration-200">
                                    <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                                    {item.rating}
                                </span>
                            )}
                            {item.spiceLevel && (
                                <span className="inline-flex items-center gap-2 px-4 py-2.5 bg-base-200/60 rounded-xl text-sm font-semibold text-base-content/70 border border-base-300/50 hover:bg-base-200 hover:-translate-y-0.5 transition-all duration-200">
                                    <Flame className={`w-4 h-4 ${SPICE_COLORS[item.spiceLevel]}`} />
                                    {item.spiceLevel}
                                </span>
                            )}
                            {item.date && (
                                <span className="inline-flex items-center gap-2 px-4 py-2.5 bg-base-200/60 rounded-xl text-sm font-semibold text-base-content/70 border border-base-300/50 hover:bg-base-200 hover:-translate-y-0.5 transition-all duration-200">
                                    <Sparkles className="w-4 h-4 text-amber-500" />
                                    {item.date}
                                </span>
                            )}
                            {item.price && (
                                <span className="inline-flex items-center gap-2 px-4 py-2.5 bg-base-200/60 rounded-xl text-sm font-semibold text-base-content/70 border border-base-300/50 hover:bg-base-200 hover:-translate-y-0.5 transition-all duration-200">
                                    💰 {item.price}
                                </span>
                            )}
                        </motion.div>

                        {/* Divider */}
                        <div className="border-t border-base-200/80" />

                        {/* About Section */}
                        <motion.div
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={stagger(2)}
                        >
                            <h2 className="text-xl font-bold font-display mb-4 flex items-center gap-2.5 text-base-content/90">
                                <div className="p-2 bg-secondary/10 rounded-xl">
                                    <Info className="w-5 h-5 text-secondary" />
                                </div>
                                About this Experience
                            </h2>
                            <p className="leading-relaxed text-base text-base-content/65 whitespace-pre-line">
                                {item.longDescription}
                            </p>
                        </motion.div>

                        {/* Bento Grid: Highlights & Tips */}
                        {(item.highlights?.length || item.tips?.length) && (
                            <motion.div
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={stagger(3)}
                                className="grid grid-cols-1 sm:grid-cols-2 gap-5"
                            >
                                {item.highlights && item.highlights.length > 0 && (
                                    <div className="bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/10 p-6 rounded-2xl hover:shadow-lg hover:shadow-primary/5 transition-all duration-300">
                                        <h3 className="font-bold text-xs uppercase tracking-widest text-primary mb-4 flex items-center gap-2">
                                            <Star className="w-4 h-4" />
                                            Highlights
                                        </h3>
                                        <ul className="space-y-3">
                                            {item.highlights.map((h: string, i: number) => (
                                                <motion.li
                                                    key={i}
                                                    initial={{ opacity: 0, x: -10 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    transition={{ delay: 0.5 + i * 0.05 }}
                                                    className="text-sm flex items-start gap-2.5 group/item"
                                                >
                                                    <ChevronRight className="w-4 h-4 text-primary shrink-0 mt-0.5 group-hover/item:translate-x-0.5 transition-transform" />
                                                    <span className="text-base-content/75">{h}</span>
                                                </motion.li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {item.tips && item.tips.length > 0 && (
                                    <div className="bg-gradient-to-br from-secondary/5 to-secondary/10 border border-secondary/10 p-6 rounded-2xl hover:shadow-lg hover:shadow-secondary/5 transition-all duration-300">
                                        <h3 className="font-bold text-xs uppercase tracking-widest text-secondary mb-4 flex items-center gap-2">
                                            <Heart className="w-4 h-4" />
                                            Traveler Tips
                                        </h3>
                                        <ul className="space-y-3">
                                            {item.tips.map((t: string, i: number) => (
                                                <motion.li
                                                    key={i}
                                                    initial={{ opacity: 0, x: -10 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    transition={{ delay: 0.5 + i * 0.05 }}
                                                    className="text-sm flex items-start gap-2.5"
                                                >
                                                    <div className="w-1.5 h-1.5 rounded-full bg-secondary mt-2 shrink-0" />
                                                    <span className="text-base-content/75">{t}</span>
                                                </motion.li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </motion.div>
                        )}

                    </div>

                    {/* ── RIGHT COLUMN: Sidebar ── */}
                    <div className="space-y-6 lg:sticky lg:top-28 lg:self-start">

                        {/* Tags Cloud */}
                        <motion.div
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={stagger(1)}
                            className="bg-base-100 border border-base-200/80 p-6 rounded-2xl shadow-sm"
                        >
                            <h3 className="font-bold text-xs uppercase tracking-widest text-base-content/50 mb-4">Tags</h3>
                            <div className="flex flex-wrap gap-2">
                                {item.tags.map((tag: string) => (
                                    <span
                                        key={tag}
                                        className="text-xs font-bold text-primary/70 bg-primary/8 border border-primary/12 px-3 py-1.5 rounded-lg hover:bg-primary/15 hover:text-primary hover:-translate-y-0.5 transition-all duration-200 cursor-default"
                                    >
                                        #{tag}
                                    </span>
                                ))}
                            </div>
                        </motion.div>


                        {/* Quick Actions / Related */}
                        <motion.div
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={stagger(3)}
                            className="bg-base-100 border border-base-200/80 p-6 rounded-2xl shadow-sm"
                        >
                            <h3 className="font-bold text-xs uppercase tracking-widest text-base-content/50 mb-4">Explore More</h3>
                            <button
                                onClick={() => router.push('/discover')}
                                className="w-full btn btn-outline btn-primary rounded-xl text-sm"
                            >
                                ← Back to All Discoveries
                            </button>
                        </motion.div>
                    </div>
                </div>
            </section>

            <Footer />
            <Chatbot currentPage="discover" />
        </div>
    );
}
