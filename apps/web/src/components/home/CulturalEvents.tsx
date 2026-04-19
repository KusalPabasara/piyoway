'use client';
import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { CULTURAL_EVENTS } from '../../data';
import { ImageWithFallback } from '../common/ImageWithFallback';

const toSlug = (value: string) =>
    String(value || '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

export const CulturalEvents = () => {
    return (
        <section className="py-24 px-4">
            <div className="max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
                    <div>
                        <p className="text-secondary font-semibold text-sm uppercase tracking-widest mb-2">Culture & Festivals</p>
                        <h2 className="text-3xl md:text-4xl font-bold text-white font-display">
                            Celebrate with Sri Lanka
                        </h2>
                        <p className="text-white/60 mt-2 max-w-lg">
                            Experience vibrant festivals, ancient rituals, and living traditions that have shaped the island for millennia.
                        </p>
                    </div>
                    <Link href="/discover#events" className="inline-flex items-center gap-2 text-secondary font-bold hover:text-white transition-colors group">
                        View all events & festivals
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                </div>

                {/* Grid Container */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {CULTURAL_EVENTS.slice(0, 4).map((event, index) => {
                        const eventSlug = toSlug(event.id || event.title);

                        return (
                            <motion.div
                                key={event.id}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1, duration: 0.5 }}
                                className="night-image-card group relative block h-[380px] rounded-2xl overflow-hidden shadow-card hover:shadow-2xl transition-all duration-300"
                            >
                                <Link href={`/discover/${eventSlug}`} className="group relative block h-[380px] rounded-2xl overflow-hidden shadow-card hover:shadow-2xl transition-all duration-300">
                                    {/* Image container */}
                                    <ImageWithFallback
                                        src={event.image}
                                        alt={event.title}
                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                    />

                                    {/* Fading Transparent Glass Overlay */}
                                    <div className="night-image-overlay absolute inset-0 bg-black/40 backdrop-blur-md z-[1] pointer-events-none" style={{
                                        maskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 60%, rgba(0,0,0,0) 100%)',
                                        WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 60%, rgba(0,0,0,0) 100%)'
                                    }} />

                                    {/* Date Badge */}
                                    <div className="night-image-chip absolute top-4 left-4 bg-black/30 backdrop-blur-md border border-white/20 text-white px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider shadow-md z-10">
                                        {event.date}
                                    </div>

                                    {/* Content inside Frosted Glass */}
                                    <div className="night-image-info absolute bottom-0 left-0 right-0 p-5 z-10 text-white flex flex-col">
                                        <div className="night-image-subtitle flex items-center gap-2 text-secondary font-bold text-[10px] uppercase tracking-widest mb-2">
                                            <MapPin className="w-3 h-3" />
                                            <span>{event.location}</span>
                                        </div>
                                        <h3 className="night-image-title text-xl font-bold mb-1.5 font-display line-clamp-2">
                                            {event.title}
                                        </h3>
                                        <p className="night-image-subtitle text-xs text-white/80 leading-relaxed line-clamp-2 mb-4">
                                            {event.shortDescription}
                                        </p>
                                        <div className="flex flex-wrap gap-1.5">
                                            {(event.highlights || []).slice(0, 2).map((h) => (
                                                <span key={h} className="night-image-chip text-[9px] bg-white/10 border border-white/20 text-white px-2 py-1 rounded-md font-medium">
                                                    {h}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </Link>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};
