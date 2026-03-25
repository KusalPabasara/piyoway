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
                                className="region-dark-card group relative block h-[300px] rounded-2xl overflow-hidden shadow-card hover:shadow-2xl transition-all duration-300"
                            >
                                {/* Image container */}
                                <ImageWithFallback
                                    src={region.image}
                                    alt={region.name}
                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                />
                                
                                {/* Fading Transparent Glass Overlay */}
                                <div className="region-dark-overlay absolute inset-0 bg-black/40 backdrop-blur-md z-[1] pointer-events-none" style={{
                                    maskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 25%, rgba(0,0,0,0) 50%, rgba(0,0,0,0) 100%)',
                                    WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 25%, rgba(0,0,0,0) 50%, rgba(0,0,0,0) 100%)'
                                }} />
                                
                                {/* Badge */}
                                <div className="region-dark-chip absolute top-4 left-4 inline-flex items-center gap-1.5 bg-black/30 backdrop-blur-md border border-white/20 text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-lg z-10">
                                    <MapPin className="w-3.5 h-3.5 text-secondary" />
                                    {region.subRegions.length} places
                                </div>
                                
                                {/* Arrow */}
                                <div className="region-dark-chip absolute top-4 right-4 w-9 h-9 bg-black/30 backdrop-blur-md border border-white/20 rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
                                    <ArrowRight className="w-4 h-4 text-white" />
                                </div>
                                
                                {/* Info inside Frosted Glass */}
                                <div className="region-dark-info absolute bottom-0 left-0 right-0 p-6 z-10 text-white">
                                    <h3 className="region-dark-title text-xl font-bold font-display mb-1.5">{region.name}</h3>
                                    <p className="region-dark-subtitle text-xs text-white/80 line-clamp-1 font-medium">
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
