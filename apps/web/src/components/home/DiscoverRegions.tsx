'use client';
import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { REGIONS } from '../../data/regions';
import { ImageWithFallback } from '../common/ImageWithFallback';

export const DiscoverRegions = () => {
    return (
        <section className="py-20 px-4">
            <div className="max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
                    <div>
                        <p className="text-secondary font-semibold text-sm uppercase tracking-widest mb-2">Destinations</p>
                        <h2 className="text-3xl md:text-4xl font-bold text-white font-display">
                            Discover Sri Lanka
                        </h2>
                        <p className="text-white/60 mt-2 max-w-lg">
                            From sun-drenched southern beaches to misty highland tea country — explore the island&apos;s diverse regions.
                        </p>
                    </div>
                    <Link
                        href="/explore"
                        className="inline-flex items-center gap-2 text-secondary font-bold hover:text-white transition-colors group"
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
                                className="group block bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-2 hover:bg-white/10 hover:border-white/20 transition-all duration-300 hover:scale-[1.02]"
                            >
                                {/* Image container */}
                                <div className="relative h-[180px] rounded-lg overflow-hidden">
                                    <ImageWithFallback
                                        src={region.image}
                                        alt={region.name}
                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                                    {/* Badge */}
                                    <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 bg-white/10 backdrop-blur-md border border-white/20 text-secondary text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-lg">
                                        <MapPin className="w-3 h-3" />
                                        {region.subRegions.length} places
                                    </div>
                                    {/* Arrow */}
                                    <div className="absolute top-3 right-3 w-8 h-8 bg-white/10 backdrop-blur-md border border-white/20 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                        <ArrowRight className="w-4 h-4 text-white" />
                                    </div>
                                </div>
                                {/* Info */}
                                <div className="px-2 pt-3 pb-1.5">
                                    <h3 className="text-base font-bold text-white font-display mb-1">{region.name}</h3>
                                    <p className="text-[11px] text-white/50 line-clamp-1">
                                        {region.subRegions.join(' · ')}
                                    </p>
                                </div>
                            </Link>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};
