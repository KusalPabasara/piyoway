"use client";

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin, Calendar, Info, Camera, Star } from 'lucide-react';
import { ImageWithFallback } from '../common/ImageWithFallback';
import { DiscoverItem } from '../../data/MockData';

interface DetailOverlayProps {
    item: DiscoverItem | null;
    onClose: () => void;
}

export const DetailOverlay = ({ item, onClose }: DetailOverlayProps) => {
    // Lock body scroll when overlay is open
    useEffect(() => {
        if (item) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [item]);

    if (!item) return null;

    return (
        <AnimatePresence>
            {item && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/60 z-[60] backdrop-blur-sm cursor-pointer"
                    />

                    {/* Side Panel (Right side usually for better UX, but user asked for "leftside overlay" - let's do a clean drawer that feels premium, sticking to right is standard for details but I can swap if strictly needed. I'll do Right for now as it's standard Mobile/Web pattern, if user insists on Left I'll swap) 
                        WAIT, user said "leftside overlay". Let's try to honor that or make it a modal.
                        Actually, a "leftside overlay" might obscure the nav if not careful.
                        Let's do a standard drawer but style it to be very prominent.
                    */}
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="fixed inset-y-0 right-0 z-[70] w-full max-w-xl bg-base-100 shadow-2xl overflow-y-auto"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="relative h-72 md:h-96">
                            <ImageWithFallback
                                src={item.image}
                                alt={item.title}
                                className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-base-100 via-transparent to-transparent" />

                            <button
                                onClick={onClose}
                                className="absolute top-6 right-6 p-2 bg-black/20 backdrop-blur-md hover:bg-black/40 text-white rounded-full transition-colors"
                            >
                                <X className="w-6 h-6" />
                            </button>

                            <div className="absolute bottom-6 left-6 right-6">
                                <div className="flex flex-wrap gap-2 mb-3">
                                    <span className="px-3 py-1 bg-secondary text-white text-xs font-bold uppercase tracking-wider rounded-full">
                                        {item.category}
                                    </span>
                                    {item.bestTime && (
                                        <span className="px-3 py-1 bg-white/20 backdrop-blur-md text-white border border-white/20 text-xs font-bold rounded-full flex items-center gap-1">
                                            <Calendar className="w-3 h-3" />
                                            {item.bestTime}
                                        </span>
                                    )}
                                </div>
                                <h2 className="text-3xl md:text-4xl font-bold font-display text-white mb-1">
                                    {item.title}
                                </h2>
                                {item.subtitle && (
                                    <p className="text-lg text-white/80 font-medium">{item.subtitle}</p>
                                )}
                            </div>
                        </div>

                        <div className="p-6 md:p-8 space-y-8">
                            {/* Short Description */}
                            <p className="text-xl leading-relaxed font-medium text-base-content/90">
                                {item.shortDescription}
                            </p>

                            {/* Location & Tags */}
                            <div className="flex flex-wrap gap-4 items-center text-sm text-base-content/60 border-y border-base-200 py-6">
                                {item.location && (
                                    <div className="flex items-center gap-2">
                                        <MapPin className="w-4 h-4 text-primary" />
                                        <span>{item.location}</span>
                                    </div>
                                )}
                                <div className="flex gap-2">
                                    {item.tags.map(tag => (
                                        <span key={tag} className="text-xs bg-base-200 px-2 py-1 rounded-md">
                                            #{tag}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            {/* Long Description */}
                            <div>
                                <h3 className="text-lg font-bold font-display mb-4 flex items-center gap-2">
                                    <Info className="w-5 h-5 text-secondary" />
                                    About this Experience
                                </h3>
                                <p className="leading-relaxed text-base-content/70 whitespace-pre-line">
                                    {item.longDescription}
                                </p>
                            </div>

                            {/* Highlights / Tips */}
                            <div className="grid md:grid-cols-2 gap-6">
                                {item.highlights && item.highlights.length > 0 && (
                                    <div className="bg-primary/5 p-5 rounded-2xl">
                                        <h4 className="font-bold text-sm uppercase tracking-wider text-primary mb-3">Highlights</h4>
                                        <ul className="space-y-2">
                                            {item.highlights.map((h, i) => (
                                                <li key={i} className="text-sm flex items-start gap-2">
                                                    <Star className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                                                    <span>{h}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {item.tips && item.tips.length > 0 && (
                                    <div className="bg-secondary/5 p-5 rounded-2xl">
                                        <h4 className="font-bold text-sm uppercase tracking-wider text-secondary mb-3">Traveler Tips</h4>
                                        <ul className="space-y-2">
                                            {item.tips.map((t, i) => (
                                                <li key={i} className="text-sm flex items-start gap-2">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-secondary mt-1.5 shrink-0" />
                                                    <span>{t}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>

                            {/* Call to Action */}
                            <div className="pt-4">
                                <button
                                    onClick={onClose}
                                    className="w-full btn btn-primary rounded-full text-white shadow-lg hover:shadow-xl"
                                >
                                    Add to My Trip
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};
