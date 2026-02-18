'use client';
import { motion } from 'framer-motion';
import { Star, TrendingUp, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { TRENDING_EXPERIENCES } from '../../data/MockData';
import { ImageWithFallback } from '../common/ImageWithFallback';

export const TrendingExperiences = () => {
    return (
        <section className="py-24 px-4 bg-base-100 border-t border-base-200">
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center justify-between mb-12">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <TrendingUp className="w-4 h-4 text-secondary" />
                            <p className="text-secondary font-semibold text-sm uppercase tracking-widest">Trending Now</p>
                        </div>
                        <h2 className="text-3xl md:text-4xl font-bold text-base-content font-display">
                            What Travelers are Loving
                        </h2>
                    </div>
                    <Link
                        href="/discover#experiences"
                        className="hidden md:flex items-center gap-2 text-primary font-bold hover:text-accent transition-colors group"
                    >
                        View all
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {TRENDING_EXPERIENCES.map((item, index) => (
                        <motion.div
                            key={item.id}
                            initial={{ opacity: 0, x: 20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1, duration: 0.5 }}
                            className="group relative h-64 rounded-3xl overflow-hidden cursor-pointer shadow-card hover:shadow-2xl transition-all duration-300"
                        >
                            <ImageWithFallback
                                src={item.image}
                                alt={item.name}
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

                            <div className="absolute top-4 left-4">
                                <span className="bg-white/20 backdrop-blur-md text-white px-3 py-1 rounded-full text-xs font-bold border border-white/20">
                                    {item.tag}
                                </span>
                            </div>

                            <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                                <div className="flex justify-between items-end">
                                    <div>
                                        <p className="text-xs text-secondary font-bold uppercase mb-1">{item.category} • {item.location}</p>
                                        <h3 className="text-xl font-bold font-display">{item.name}</h3>
                                    </div>
                                    <div className="flex items-center gap-1 bg-white/20 backdrop-blur-md px-2 py-1 rounded-lg">
                                        <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                                        <span className="text-sm font-bold">{item.rating}</span>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};
