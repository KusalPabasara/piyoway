'use client';
import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { CULTURAL_EVENTS } from '../../data';
import { ImageWithFallback } from '../common/ImageWithFallback';

export const CulturalEvents = () => {
    return (
        <section className="py-24 px-4 bg-primary/[0.03]">
            <div className="max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
                    <div>
                        <p className="text-secondary font-semibold text-sm uppercase tracking-widest mb-2">Culture & Festivals</p>
                        <h2 className="text-3xl md:text-4xl font-bold text-base-content font-display">
                            Celebrate with Sri Lanka
                        </h2>
                        <p className="text-base-content/60 mt-2 max-w-lg">
                            Experience vibrant festivals, ancient rituals, and living traditions that have shaped the island for millennia.
                        </p>
                    </div>
                    <Link href="/discover#events" className="inline-flex items-center gap-2 text-primary font-bold hover:text-accent transition-colors group">
                        View all events & festivals
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                </div>

                {/* Grid Container */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {CULTURAL_EVENTS.slice(0, 4).map((event, index) => (
                        <motion.div
                            key={event.id}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1, duration: 0.5 }}
                            className="group relative bg-white rounded-3xl overflow-hidden shadow-soft hover:shadow-card transition-all duration-200 h-full border border-base-200/50 flex flex-col card-hover-lift"
                        >
                            <div className="relative h-48 shrink-0 overflow-hidden">
                                <ImageWithFallback
                                    src={event.image}
                                    alt={event.title}
                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                />
                                <div className="absolute top-4 left-4 bg-secondary text-white px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider shadow-md">
                                    {event.date}
                                </div>
                            </div>
                            <div className="p-5 flex flex-col grow">
                                <div className="flex items-center gap-2 text-base-content/50 text-xs mb-2">
                                    <MapPin className="w-3 h-3" />
                                    <span>{event.location}</span>
                                </div>
                                <h3 className="text-lg font-bold text-base-content mb-2 group-hover:text-primary transition-colors font-display line-clamp-1">
                                    {event.title}
                                </h3>
                                <p className="text-sm text-base-content/60 leading-relaxed line-clamp-3 mb-4 grow">
                                    {event.shortDescription}
                                </p>
                                <div className="flex flex-wrap gap-1.5 mt-auto">
                                    {(event.highlights || []).map((h) => (
                                        <span key={h} className="text-[10px] bg-primary/5 text-primary px-2.5 py-1 rounded-full font-medium">
                                            {h}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};
