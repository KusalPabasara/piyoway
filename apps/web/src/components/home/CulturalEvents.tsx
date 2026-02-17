'use client';
import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { Calendar, MapPin, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { CULTURAL_EVENTS } from '../../data/MockData';
import { ImageWithFallback } from '../common/ImageWithFallback';

export const CulturalEvents = () => {
    const scrollRef = useRef<HTMLDivElement>(null);

    const scroll = (direction: 'left' | 'right') => {
        if (scrollRef.current) {
            const amount = 380;
            scrollRef.current.scrollBy({
                left: direction === 'left' ? -amount : amount,
                behavior: 'smooth',
            });
        }
    };

    return (
        <section className="py-20 bg-primary/[0.03]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
                    <div>
                        <p className="text-secondary font-semibold text-sm uppercase tracking-widest mb-2">Culture & Festivals</p>
                        <h2 className="text-3xl md:text-4xl font-bold text-base-content font-display">
                            Celebrate with Sri Lanka
                        </h2>
                        <p className="text-base-content/60 mt-2 max-w-lg">
                            Experience vibrant festivals, ancient rituals, and living traditions that have shaped the island for millennia.
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => scroll('left')}
                            className="w-10 h-10 rounded-full border-2 border-base-300 flex items-center justify-center hover:border-primary hover:text-primary transition-colors"
                            aria-label="Scroll left"
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button
                            onClick={() => scroll('right')}
                            className="w-10 h-10 rounded-full border-2 border-base-300 flex items-center justify-center hover:border-primary hover:text-primary transition-colors"
                            aria-label="Scroll right"
                        >
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Horizontal scroll container */}
            <div
                ref={scrollRef}
                className="flex gap-6 overflow-x-auto scrollbar-hide px-4 sm:px-6 lg:px-8 pb-4 snap-x snap-mandatory"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
                <div className="shrink-0 w-0 lg:w-[calc((100vw-1280px)/2)]" />
                {CULTURAL_EVENTS.map((event, index) => (
                    <motion.div
                        key={event.id}
                        initial={{ opacity: 0, x: 40 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.1, duration: 0.5 }}
                        className="snap-start shrink-0 w-[340px]"
                    >
                        <div className="group relative bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 h-full border border-base-200">
                            <div className="relative h-[200px] overflow-hidden">
                                <ImageWithFallback
                                    src={event.image}
                                    alt={event.name}
                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                />
                                <div className="absolute top-4 left-4 bg-secondary text-white px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider shadow-md">
                                    {event.date}
                                </div>
                            </div>
                            <div className="p-5">
                                <div className="flex items-center gap-2 text-base-content/50 text-xs mb-2">
                                    <MapPin className="w-3 h-3" />
                                    <span>{event.location}</span>
                                </div>
                                <h3 className="text-lg font-bold text-base-content mb-2 group-hover:text-primary transition-colors font-display line-clamp-1">
                                    {event.name}
                                </h3>
                                <p className="text-sm text-base-content/60 leading-relaxed line-clamp-3 mb-4">
                                    {event.description}
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                    {event.highlights.map((h) => (
                                        <span key={h} className="text-[10px] bg-primary/5 text-primary px-2.5 py-1 rounded-full font-medium">
                                            {h}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                ))}
                <div className="shrink-0 w-4" />
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
                <Link
                    href="/events"
                    className="inline-flex items-center gap-2 text-primary font-bold hover:text-accent transition-colors group"
                >
                    View all events & festivals
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
            </div>
        </section>
    );
};
