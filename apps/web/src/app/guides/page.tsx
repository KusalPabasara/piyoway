'use client';
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Star, Globe, Clock, Filter, MessageCircle } from 'lucide-react';
import { Header, Footer, Chatbot } from '../../components/layout/Navigation';
import { GUIDES } from '../../data';
import { ImageWithFallback } from '../../components/common/ImageWithFallback';

export default function GuidesPage() {
    const [filter, setFilter] = useState('All');
    const specializations = ['All', ...Array.from(new Set(GUIDES.map((g) => g.specialization)))];
    const filteredGuides = filter === 'All' ? GUIDES : GUIDES.filter(g => g.specialization === filter);

    return (
        <div className="guides-page min-h-screen flex flex-col bg-base-100 font-sans">
            <Header />

            {/* Hero */}
            <section className="relative pt-32 pb-20 bg-primary overflow-hidden">
                <div className="absolute inset-0 opacity-[0.04]"
                    style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff'%3E%3Cpath d='m36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-30 30v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` }}
                />
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <p className="text-secondary font-semibold text-sm uppercase tracking-widest mb-3">Local Experts</p>
                    <h1 className="text-4xl md:text-5xl font-bold text-white font-display mb-4">Certified Guides</h1>
                    <p className="text-white/70 max-w-2xl text-lg">
                        Explore Sri Lanka with experienced, multilingual guides who know every hidden gem and local secret.
                    </p>
                </div>
            </section>

            {/* Filter */}
            <div className="guides-filter-shell bg-white border-b border-base-200 sticky top-20 z-30">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center gap-3">
                        <Filter className="w-4 h-4 text-base-content/40" />
                        {specializations.map((spec) => (
                            <button
                                key={spec}
                                onClick={() => setFilter(spec)}
                                className={`guides-filter-chip px-4 py-2 rounded-full text-sm font-bold transition-all ${filter === spec
                                    ? 'bg-primary text-white'
                                    : 'bg-base-200/50 text-base-content/60 hover:bg-base-200'
                                    }`}
                            >
                                {spec}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Guides Grid */}
            <main className="flex-1 py-12 px-4">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredGuides.map((guide, index) => (
                            <motion.div
                                key={guide.id}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1, duration: 0.4 }}
                                className="guides-card group bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all border border-base-200"
                            >
                                <div className="p-8 text-center">
                                    <div className="guides-avatar-ring relative w-24 h-24 mx-auto rounded-full overflow-hidden mb-5 ring-4 ring-primary/10 group-hover:ring-secondary/30 transition-all">
                                        <ImageWithFallback
                                            src={guide.image}
                                            alt={guide.name}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <h3 className="guides-name text-xl font-bold text-base-content mb-1 font-display">{guide.name}</h3>
                                    <p className="text-accent text-sm font-bold mb-4">{guide.specialization} Specialist</p>

                                    <div className="flex justify-center gap-1 mb-4">
                                        {Array.from({ length: 5 }).map((_, i) => (
                                            <Star key={i} className={`w-4 h-4 ${i < Math.round(guide.rating) ? 'text-secondary fill-secondary' : 'text-base-200'}`} />
                                        ))}
                                        <span className="text-sm text-base-content/50 ml-1">{guide.rating}</span>
                                    </div>

                                    <div className="guides-lang-wrap flex flex-wrap justify-center gap-2 mb-5">
                                        {guide.languages.map((lang) => (
                                            <span key={lang} className="guides-lang-pill flex items-center gap-1 text-[10px] bg-primary/5 text-primary px-2.5 py-1 rounded-full font-bold">
                                                <Globe className="w-3 h-3" />
                                                {lang}
                                            </span>
                                        ))}
                                    </div>

                                    <div className="guides-meta flex items-center justify-center gap-4 text-sm text-base-content/50 mb-6">
                                        <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{guide.experience}</span>
                                        <span className="font-bold text-secondary">{guide.price}</span>
                                    </div>

                                    <button className="w-full py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-colors flex items-center justify-center gap-2">
                                        <MessageCircle className="w-4 h-4" />
                                        Contact Guide
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {filteredGuides.length === 0 && (
                        <div className="text-center py-20">
                            <p className="text-base-content/50 text-lg">No guides found for this specialization.</p>
                        </div>
                    )}
                </div>
            </main>

            <Footer />
            <Chatbot currentPage="guides" />
        </div>
    );
}
