'use client';
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Filter, ChevronDown } from 'lucide-react';
import { Header, Footer, Chatbot } from '../../components/layout/Navigation';
import { CULTURAL_EVENTS } from '../../data/MockData';
import { ImageWithFallback } from '../../components/common/ImageWithFallback';

const MONTHS = ['All', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function EventsPage() {
    const [selectedMonth, setSelectedMonth] = useState('All');

    const filteredEvents = selectedMonth === 'All'
        ? CULTURAL_EVENTS
        : CULTURAL_EVENTS.filter((e) => e.month.toLowerCase().includes(selectedMonth.toLowerCase().slice(0, 3)));

    return (
        <div className="min-h-screen flex flex-col bg-base-100 font-sans">
            <Header />

            {/* Hero */}
            <section className="relative pt-32 pb-20 bg-primary overflow-hidden">
                <div className="absolute inset-0 opacity-[0.04]"
                    style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff'%3E%3Cpath d='m36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-30 30v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` }}
                />
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <p className="text-secondary font-semibold text-sm uppercase tracking-widest mb-3">Culture & Festivals</p>
                    <h1 className="text-4xl md:text-5xl font-bold text-white font-display mb-4">Events & Festivals</h1>
                    <p className="text-white/70 max-w-2xl text-lg">
                        Sri Lanka's calendar is a tapestry of vibrant festivals — from ancient Buddhist pageants to Hindu fire-walking ceremonies and harvest celebrations.
                    </p>
                </div>
            </section>

            {/* Filter */}
            <div className="bg-white border-b border-base-200 sticky top-20 z-30">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center gap-3 overflow-x-auto scrollbar-hide" style={{ scrollbarWidth: 'none' }}>
                        <Filter className="w-4 h-4 text-base-content/40 shrink-0" />
                        {MONTHS.map((month) => (
                            <button
                                key={month}
                                onClick={() => setSelectedMonth(month)}
                                className={`shrink-0 px-4 py-2 rounded-full text-sm font-bold transition-all ${selectedMonth === month
                                        ? 'bg-primary text-white'
                                        : 'bg-base-200/50 text-base-content/60 hover:bg-base-200'
                                    }`}
                            >
                                {month}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Events Grid */}
            <main className="flex-1 py-12 px-4">
                <div className="max-w-7xl mx-auto">
                    {filteredEvents.length === 0 ? (
                        <div className="text-center py-20">
                            <Calendar className="w-12 h-12 text-base-content/20 mx-auto mb-4" />
                            <p className="text-base-content/50 text-lg">No festivals found for this month.</p>
                            <p className="text-base-content/40 text-sm mt-1">Try selecting a different month or view all events.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {filteredEvents.map((event, index) => (
                                <motion.div
                                    key={event.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.08, duration: 0.4 }}
                                    className="group bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-base-200"
                                >
                                    <div className="relative h-[240px] overflow-hidden">
                                        <ImageWithFallback
                                            src={event.image}
                                            alt={event.name}
                                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-neutral/40 via-transparent to-transparent" />
                                        <div className="absolute top-4 left-4 bg-secondary text-white px-4 py-2 rounded-2xl text-xs font-bold uppercase tracking-wider shadow-md">
                                            {event.date}
                                        </div>
                                    </div>
                                    <div className="p-6">
                                        <div className="flex items-center gap-2 text-base-content/50 text-xs mb-3">
                                            <MapPin className="w-3 h-3" />
                                            <span>{event.location}</span>
                                        </div>
                                        <h2 className="text-xl font-bold text-base-content mb-3 group-hover:text-primary transition-colors font-display">
                                            {event.name}
                                        </h2>
                                        <p className="text-sm text-base-content/60 leading-relaxed mb-4">
                                            {event.description}
                                        </p>
                                        <div className="flex flex-wrap gap-2">
                                            {event.highlights.map((h) => (
                                                <span key={h} className="text-[10px] bg-primary/5 text-primary px-3 py-1.5 rounded-full font-bold">
                                                    {h}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>
            </main>

            <Footer />
            <Chatbot currentPage="events" />
        </div>
    );
}
