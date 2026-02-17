'use client';
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, ChevronUp, FileText, Banknote, Sun, Train, ShieldCheck, Wifi } from 'lucide-react';
import { Header, Footer, Chatbot } from '../../components/layout/Navigation';
import { TRAVEL_ESSENTIALS } from '../../data/MockData';

const iconMap: Record<string, React.ReactNode> = {
    FileText: <FileText className="w-6 h-6" />,
    Banknote: <Banknote className="w-6 h-6" />,
    Sun: <Sun className="w-6 h-6" />,
    Train: <Train className="w-6 h-6" />,
    ShieldCheck: <ShieldCheck className="w-6 h-6" />,
    Wifi: <Wifi className="w-6 h-6" />,
};

function AccordionItem({ item, isOpen, toggle }: { item: typeof TRAVEL_ESSENTIALS[0]; isOpen: boolean; toggle: () => void }) {
    return (
        <div className="bg-white rounded-2xl border border-base-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
            <button
                onClick={toggle}
                className="w-full flex items-center gap-4 p-6 text-left"
            >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-colors ${isOpen ? 'bg-primary text-white' : 'bg-primary/10 text-primary'}`}>
                    {iconMap[item.icon] || <FileText className="w-6 h-6" />}
                </div>
                <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold text-base-content font-display">{item.title}</h3>
                    <p className="text-sm text-base-content/60 line-clamp-1 mt-0.5">{item.summary}</p>
                </div>
                <div className="shrink-0">
                    {isOpen ? <ChevronUp className="w-5 h-5 text-primary" /> : <ChevronDown className="w-5 h-5 text-base-content/30" />}
                </div>
            </button>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="px-6 pb-6"
                >
                    <div className="ml-16">
                        <p className="text-base-content/70 text-sm leading-relaxed mb-4">{item.summary}</p>
                        <ul className="space-y-2">
                            {item.details.map((d, i) => (
                                <li key={i} className="flex items-start gap-2 text-sm text-base-content/70">
                                    <span className="w-1.5 h-1.5 bg-secondary rounded-full mt-2 shrink-0" />
                                    {d}
                                </li>
                            ))}
                        </ul>
                    </div>
                </motion.div>
            )}
        </div>
    );
}

export default function EssentialsPage() {
    const [openId, setOpenId] = useState<string | null>(TRAVEL_ESSENTIALS[0]?.id || null);

    return (
        <div className="min-h-screen flex flex-col bg-base-100 font-sans">
            <Header />

            {/* Hero */}
            <section className="relative pt-32 pb-20 bg-primary overflow-hidden">
                <div className="absolute inset-0 opacity-[0.04]"
                    style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff'%3E%3Cpath d='m36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-30 30v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` }}
                />
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <p className="text-secondary font-semibold text-sm uppercase tracking-widest mb-3">Practical Info</p>
                    <h1 className="text-4xl md:text-5xl font-bold text-white font-display mb-4">Travel Essentials</h1>
                    <p className="text-white/70 max-w-2xl text-lg">
                        Everything you need to know before your trip — visa requirements, currency, safety, and more.
                    </p>
                </div>
            </section>

            {/* Essentials Accordion */}
            <main className="flex-1 py-12 px-4">
                <div className="max-w-3xl mx-auto space-y-4">
                    {TRAVEL_ESSENTIALS.map((item) => (
                        <AccordionItem
                            key={item.id}
                            item={item}
                            isOpen={openId === item.id}
                            toggle={() => setOpenId(openId === item.id ? null : item.id)}
                        />
                    ))}
                </div>

                {/* CTA */}
                <div className="max-w-3xl mx-auto mt-12">
                    <div className="bg-gradient-to-r from-primary to-accent rounded-3xl p-8 text-white text-center">
                        <h3 className="text-2xl font-bold font-display mb-3">Ready to Plan Your Trip?</h3>
                        <p className="text-white/80 text-sm mb-6 max-w-md mx-auto">Use our smart trip planner to build a personalized itinerary based on your interests and travel dates.</p>
                        <a href="/planner" className="inline-flex items-center gap-2 bg-secondary text-white px-8 py-3 rounded-full font-bold hover:bg-secondary/90 transition-colors shadow-lg">
                            Start Planning
                        </a>
                    </div>
                </div>
            </main>

            <Footer />
            <Chatbot currentPage="essentials" />
        </div>
    );
}
