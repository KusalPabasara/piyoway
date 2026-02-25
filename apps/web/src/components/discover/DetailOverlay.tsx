"use client";

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    X, MapPin, Calendar, Info, Star, Clock,
    Flame, ChevronRight, Check, Sparkles, Heart
} from 'lucide-react';
import { ImageWithFallback } from '../common/ImageWithFallback';
import { DiscoverItem } from '../../data';

interface DetailOverlayProps {
    item: DiscoverItem | null;
    onClose: () => void;
}

const SPICE_COLORS: Record<string, string> = {
    'Mild': 'text-green-500',
    'Medium': 'text-yellow-500',
    'Medium-Hot': 'text-orange-500',
    'Hot': 'text-red-500',
    'Varies': 'text-purple-500',
    'None': 'text-base-content/40',
};

const CATEGORY_GRADIENT: Record<string, string> = {
    culture: 'from-indigo-500/90 to-purple-600/90',
    experience: 'from-emerald-500/90 to-teal-600/90',
    cuisine: 'from-amber-500/90 to-orange-600/90',
    event: 'from-rose-500/90 to-pink-600/90',
    heritage: 'from-sky-500/90 to-blue-600/90',
    nature: 'from-lime-500/90 to-green-600/90',
};

export const DetailOverlay = ({ item, onClose }: DetailOverlayProps) => {
    const [isAdded, setIsAdded] = useState(false);

    // Lock body scroll when overlay is open
    useEffect(() => {
        if (item) {
            document.body.style.overflow = 'hidden';
            setIsAdded(false); // Reset button state for new item
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [item]);

    // Close on Escape
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    const handleAddToTrip = () => {
        setIsAdded(true);
        setTimeout(() => {
            onClose();
        }, 1200);
    };

    const gradient = item ? (CATEGORY_GRADIENT[item.category] || CATEGORY_GRADIENT.culture) : '';

    return (
        <AnimatePresence mode="wait">
            {item && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        key="backdrop"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/50 backdrop-blur-md z-[60] cursor-pointer"
                    />

                    {/* Centered Modal */}
                    <motion.div
                        key="modal"
                        initial={{ opacity: 0, scale: 0.92, y: 30 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        transition={{ type: 'spring', damping: 28, stiffness: 260 }}
                        className="fixed inset-0 z-[70] flex items-center justify-center p-4 md:p-8 pointer-events-none"
                    >
                        <div
                            className="relative w-full max-w-5xl max-h-[90vh] bg-base-100/95 backdrop-blur-2xl rounded-3xl shadow-[0_32px_64px_rgba(0,0,0,0.3)] border border-white/15 overflow-hidden pointer-events-auto"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Close Button */}
                            <motion.button
                                initial={{ opacity: 0, scale: 0.5 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.2 }}
                                onClick={onClose}
                                className="absolute top-4 right-4 z-20 p-2.5 bg-black/20 backdrop-blur-xl hover:bg-black/40 text-white rounded-2xl transition-all duration-200 hover:scale-105 active:scale-95 group"
                            >
                                <X className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
                            </motion.button>

                            {/* Split Layout: Image Left, Content Right */}
                            <div className="grid grid-cols-1 lg:grid-cols-[45%_55%] max-h-[90vh]">

                                {/* LEFT: Immersive Image Section */}
                                <div className="relative h-64 sm:h-80 lg:h-full lg:min-h-[85vh] overflow-hidden">
                                    <motion.div
                                        initial={{ scale: 1.1 }}
                                        animate={{ scale: 1 }}
                                        transition={{ duration: 0.8, ease: 'easeOut' }}
                                        className="absolute inset-0"
                                    >
                                        <ImageWithFallback
                                            src={item.image}
                                            alt={item.title}
                                            className="w-full h-full object-cover"
                                        />
                                    </motion.div>

                                    {/* Dark gradient overlay at bottom */}
                                    <div className={`absolute inset-0 bg-gradient-to-t ${gradient} opacity-40`} />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                                    {/* Category Badge on Image */}
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.3 }}
                                        className="absolute top-5 left-5"
                                    >
                                        <span className={`px-4 py-1.5 bg-gradient-to-r ${gradient} text-white text-[11px] font-bold uppercase tracking-widest rounded-full shadow-lg`}>
                                            {item.category}
                                        </span>
                                    </motion.div>

                                    {/* Title and subtitle overlaid on image (bottom) */}
                                    <div className="absolute bottom-0 left-0 right-0 p-6 lg:p-8">
                                        <motion.div
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 0.15, duration: 0.5 }}
                                        >
                                            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-display text-white mb-2 drop-shadow-lg leading-tight">
                                                {item.title}
                                            </h2>
                                            {item.subtitle && (
                                                <p className="text-base text-white/75 font-medium drop-shadow-md">
                                                    {item.subtitle}
                                                </p>
                                            )}
                                        </motion.div>
                                    </div>
                                </div>

                                {/* RIGHT: Content Section */}
                                <div className="overflow-y-auto max-h-[55vh] lg:max-h-[90vh] overscroll-contain">
                                    <div className="p-6 lg:p-8 space-y-6">

                                        {/* Short Description */}
                                        <motion.p
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 0.2 }}
                                            className="text-lg leading-relaxed font-medium text-base-content/85"
                                        >
                                            {item.shortDescription}
                                        </motion.p>

                                        {/* Metadata Pills Row */}
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 0.25 }}
                                            className="flex flex-wrap gap-2.5"
                                        >
                                            {item.location && (
                                                <span className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-base-200/60 backdrop-blur-sm rounded-xl text-xs font-semibold text-base-content/70 border border-base-300/50 hover:bg-base-200 hover:border-primary/20 hover:-translate-y-0.5 transition-all duration-200 cursor-default">
                                                    <MapPin className="w-3.5 h-3.5 text-primary" />
                                                    {item.location}
                                                </span>
                                            )}
                                            {item.bestTime && (
                                                <span className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-base-200/60 backdrop-blur-sm rounded-xl text-xs font-semibold text-base-content/70 border border-base-300/50 hover:bg-base-200 hover:border-secondary/20 hover:-translate-y-0.5 transition-all duration-200 cursor-default">
                                                    <Calendar className="w-3.5 h-3.5 text-secondary" />
                                                    {item.bestTime}
                                                </span>
                                            )}
                                            {item.duration && (
                                                <span className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-base-200/60 backdrop-blur-sm rounded-xl text-xs font-semibold text-base-content/70 border border-base-300/50 hover:bg-base-200 hover:-translate-y-0.5 transition-all duration-200 cursor-default">
                                                    <Clock className="w-3.5 h-3.5 text-emerald-500" />
                                                    {item.duration}
                                                </span>
                                            )}
                                            {item.spiceLevel && (
                                                <span className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-base-200/60 backdrop-blur-sm rounded-xl text-xs font-semibold text-base-content/70 border border-base-300/50 hover:bg-base-200 hover:-translate-y-0.5 transition-all duration-200 cursor-default">
                                                    <Flame className={`w-3.5 h-3.5 ${SPICE_COLORS[item.spiceLevel]}`} />
                                                    {item.spiceLevel}
                                                </span>
                                            )}
                                            {item.date && (
                                                <span className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-base-200/60 backdrop-blur-sm rounded-xl text-xs font-semibold text-base-content/70 border border-base-300/50 hover:bg-base-200 hover:-translate-y-0.5 transition-all duration-200 cursor-default">
                                                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                                                    {item.date}
                                                </span>
                                            )}
                                        </motion.div>

                                        {/* Tags */}
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 0.3 }}
                                            className="flex flex-wrap gap-2"
                                        >
                                            {item.tags.map((tag) => (
                                                <span
                                                    key={tag}
                                                    className="text-[11px] font-bold text-primary/70 bg-primary/8 border border-primary/10 px-3 py-1.5 rounded-lg hover:bg-primary/15 hover:text-primary hover:-translate-y-0.5 transition-all duration-200 cursor-default"
                                                >
                                                    #{tag}
                                                </span>
                                            ))}
                                        </motion.div>

                                        {/* Divider */}
                                        <div className="border-t border-base-200/80" />

                                        {/* About Section */}
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 0.35 }}
                                        >
                                            <h3 className="text-base font-bold font-display mb-3 flex items-center gap-2 text-base-content/90">
                                                <div className="p-1.5 bg-secondary/10 rounded-lg">
                                                    <Info className="w-4 h-4 text-secondary" />
                                                </div>
                                                About this Experience
                                            </h3>
                                            <p className="leading-relaxed text-sm text-base-content/65 whitespace-pre-line">
                                                {item.longDescription}
                                            </p>
                                        </motion.div>

                                        {/* Bento Grid: Highlights & Tips */}
                                        {(item.highlights?.length || item.tips?.length) && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: 0.4 }}
                                                className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                                            >
                                                {item.highlights && item.highlights.length > 0 && (
                                                    <div className="bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/10 p-5 rounded-2xl hover:shadow-md hover:shadow-primary/5 transition-all duration-300">
                                                        <h4 className="font-bold text-xs uppercase tracking-widest text-primary mb-3 flex items-center gap-2">
                                                            <Star className="w-3.5 h-3.5" />
                                                            Highlights
                                                        </h4>
                                                        <ul className="space-y-2.5">
                                                            {item.highlights.map((h, i) => (
                                                                <motion.li
                                                                    key={i}
                                                                    initial={{ opacity: 0, x: -10 }}
                                                                    animate={{ opacity: 1, x: 0 }}
                                                                    transition={{ delay: 0.45 + i * 0.05 }}
                                                                    className="text-sm flex items-start gap-2.5 group/item"
                                                                >
                                                                    <ChevronRight className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5 group-hover/item:translate-x-0.5 transition-transform" />
                                                                    <span className="text-base-content/75">{h}</span>
                                                                </motion.li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                )}

                                                {item.tips && item.tips.length > 0 && (
                                                    <div className="bg-gradient-to-br from-secondary/5 to-secondary/10 border border-secondary/10 p-5 rounded-2xl hover:shadow-md hover:shadow-secondary/5 transition-all duration-300">
                                                        <h4 className="font-bold text-xs uppercase tracking-widest text-secondary mb-3 flex items-center gap-2">
                                                            <Heart className="w-3.5 h-3.5" />
                                                            Traveler Tips
                                                        </h4>
                                                        <ul className="space-y-2.5">
                                                            {item.tips.map((t, i) => (
                                                                <motion.li
                                                                    key={i}
                                                                    initial={{ opacity: 0, x: -10 }}
                                                                    animate={{ opacity: 1, x: 0 }}
                                                                    transition={{ delay: 0.45 + i * 0.05 }}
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

                                        {/* Sticky Add to Trip Button Area */}
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 0.5 }}
                                            className="pt-2 pb-2 sticky bottom-0 bg-gradient-to-t from-base-100/95 via-base-100/80 to-transparent -mx-6 lg:-mx-8 px-6 lg:px-8"
                                        >
                                            <button
                                                onClick={handleAddToTrip}
                                                disabled={isAdded}
                                                className={`w-full relative overflow-hidden py-3.5 px-6 rounded-2xl font-bold text-sm transition-all duration-500 shadow-lg hover:shadow-xl active:scale-[0.98] ${isAdded
                                                        ? 'bg-emerald-500 text-white shadow-emerald-500/25'
                                                        : 'bg-gradient-to-r from-primary to-primary/90 text-white hover:from-primary/95 hover:to-primary/85 shadow-primary/20'
                                                    }`}
                                            >
                                                <AnimatePresence mode="wait">
                                                    {isAdded ? (
                                                        <motion.span
                                                            key="added"
                                                            initial={{ opacity: 0, y: 10 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            exit={{ opacity: 0, y: -10 }}
                                                            className="flex items-center justify-center gap-2"
                                                        >
                                                            <motion.div
                                                                initial={{ scale: 0, rotate: -90 }}
                                                                animate={{ scale: 1, rotate: 0 }}
                                                                transition={{ type: 'spring', damping: 12 }}
                                                            >
                                                                <Check className="w-5 h-5" />
                                                            </motion.div>
                                                            Added to Trip!
                                                        </motion.span>
                                                    ) : (
                                                        <motion.span
                                                            key="add"
                                                            initial={{ opacity: 0, y: 10 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            exit={{ opacity: 0, y: -10 }}
                                                            className="flex items-center justify-center gap-2"
                                                        >
                                                            <Sparkles className="w-4 h-4" />
                                                            Add to My Trip
                                                        </motion.span>
                                                    )}
                                                </AnimatePresence>
                                            </button>
                                        </motion.div>
                                    </div>
                                </div>

                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};
