import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, MapPin } from 'lucide-react';
import Link from 'next/link';
import { FEATURED_EXPERIENCES } from '../../data/experiences';
import { ImageWithFallback } from '../common/ImageWithFallback';

export const FeaturedExperiences = () => {

    return (
        <section className="py-24 px-4 bg-primary/[0.02]">
            <div className="max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
                    <div>
                        <p className="text-secondary font-semibold text-sm uppercase tracking-widest mb-2">Must-Do</p>
                        <h2 className="text-3xl md:text-4xl font-bold text-base-content font-display">Featured Experiences</h2>
                        <p className="text-base-content/60 mt-2 max-w-lg">
                            Iconic adventures that define Sri Lanka — from ancient rock fortresses to world-famous train journeys.
                        </p>
                    </div>
                    <Link href="/explore" className="inline-flex items-center gap-2 text-primary font-bold hover:text-accent transition-colors group">
                        Browse all experiences
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {FEATURED_EXPERIENCES.map((exp, index) => (
                        <motion.div
                            key={exp.id}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1, duration: 0.5 }}
                        >
                            <Link href="/explore" className="group relative block h-[420px] rounded-3xl overflow-hidden shadow-card hover:shadow-2xl transition-all duration-300">
                                <ImageWithFallback src={exp.image} alt={exp.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                {/* Fading Transparent Glass Overlay */}
                                <div className="absolute inset-0 bg-black/40 backdrop-blur-md z-[1] pointer-events-none" style={{
                                    maskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 25%, rgba(0,0,0,0) 50%, rgba(0,0,0,0) 100%)',
                                    WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 25%, rgba(0,0,0,0) 50%, rgba(0,0,0,0) 100%)'
                                }} />

                                {/* Content */}
                                <div className="absolute bottom-0 left-0 right-0 p-7 pt-12 text-white z-10">
                                    <div className="flex items-center gap-2 text-secondary font-bold text-xs uppercase tracking-widest mb-3">
                                        <MapPin className="w-3.5 h-3.5" />
                                        {exp.location}
                                    </div>
                                    <h3 className="text-2xl font-bold mb-2 font-display">{exp.name}</h3>
                                    <p className="text-sm text-white/90 leading-relaxed line-clamp-2 group-hover:line-clamp-none transition-all duration-300">{exp.description}</p>
                                </div>
                            </Link>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};
