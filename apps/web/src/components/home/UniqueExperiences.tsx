'use client';
import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { UNIQUE_EXPERIENCES } from '../../data';
import { ImageWithFallback } from '../common/ImageWithFallback';

export const UniqueExperiences = () => {
    return (
        <section className="py-20 px-4">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-14">
                    <p className="text-secondary font-semibold text-sm uppercase tracking-widest mb-2">Bucket List</p>
                    <h2 className="text-3xl md:text-4xl font-bold text-white font-display">
                        Only in Sri Lanka
                    </h2>
                    <p className="text-white/60 mt-3 max-w-2xl mx-auto">
                        Experiences you won&apos;t find anywhere else on Earth — ancient traditions, natural wonders, and cultural treasures unique to this island.
                    </p>
                </div>

                {/* Bento Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {UNIQUE_EXPERIENCES.map((exp, index) => (
                        <motion.div
                            key={exp.id}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.08, duration: 0.5 }}
                        >
                            <Link href={`/discover/${exp.id}`} className="group relative h-[340px] rounded-xl overflow-hidden shadow-card hover:shadow-float transition-[box-shadow,transform] duration-300 cursor-pointer hover:scale-[1.02] block">
                                <ImageWithFallback
                                    src={exp.image}
                                    alt={exp.name}
                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-neutral/85 via-neutral/30 to-transparent" />
                                <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                                    <div className="flex items-center gap-2 text-secondary text-xs font-bold uppercase tracking-widest mb-2">
                                        <MapPin className="w-3.5 h-3.5" />
                                        {exp.location}
                                    </div>
                                    <h3 className="text-xl font-bold font-display mb-1">{exp.name}</h3>
                                    <p className="text-sm text-white/80 italic mb-3">{exp.tagline}</p>
                                    <p className="text-xs text-white/60 leading-relaxed line-clamp-2 group-hover:line-clamp-none transition-all">
                                        {exp.description}
                                    </p>
                                </div>
                                <div className="absolute top-4 right-4 w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 group-hover:bg-secondary">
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
