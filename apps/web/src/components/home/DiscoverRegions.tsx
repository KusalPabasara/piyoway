'use client';
import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { REGIONS } from '../../data/regions';
import { ImageWithFallback } from '../common/ImageWithFallback';

export const DiscoverRegions = () => {
    return (
        <section className="py-20 px-4 bg-base-100">
            <div className="max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
                    <div>
                        <p className="text-secondary font-semibold text-sm uppercase tracking-widest mb-2">Destinations</p>
                        <h2 className="text-3xl md:text-4xl font-bold text-base-content font-display">
                            Discover Sri Lanka
                        </h2>
                        <p className="text-base-content/60 mt-2 max-w-lg">
                            From sun-drenched southern beaches to misty highland tea country — explore the island&apos;s diverse regions.
                        </p>
                    </div>
                    <Link
                        href="/explore"
                        className="inline-flex items-center gap-2 text-primary font-bold hover:text-accent transition-colors group"
                    >
                        View all destinations
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {REGIONS.map((region, index) => (
                        <motion.div
                            key={region.id}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1, duration: 0.5 }}
                        >
                            <Link
                                href={`/explore?region=${region.id}`}
                                className="group relative block h-[280px] rounded-3xl overflow-hidden shadow-card hover:shadow-float transition-all duration-300 hover:scale-[1.02]"
                            >
                                <ImageWithFallback
                                    src={region.image}
                                    alt={region.name}
                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-neutral/80 via-neutral/20 to-transparent" />
                                <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                                    <div className="flex items-center gap-2 text-secondary text-xs font-bold uppercase tracking-widest mb-2">
                                        <MapPin className="w-3.5 h-3.5" />
                                        {region.subRegions.length} places to explore
                                    </div>
                                    <h3 className="text-xl font-bold font-display mb-1">{region.name}</h3>
                                    <p className="text-xs text-white/70 line-clamp-1">
                                        {region.subRegions.join(' • ')}
                                    </p>
                                </div>
                                <div className="absolute top-4 right-4 w-10 h-10 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                    <ArrowRight className="w-5 h-5 text-white" />
                                </div>
                            </Link>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};
