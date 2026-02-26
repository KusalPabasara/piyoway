'use client';
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, Banknote, Sun, Train, ShieldCheck, Wifi, Globe, Loader2, CheckCircle2, Sparkles } from 'lucide-react';
import { Header, Footer, Chatbot } from '../../components/layout/Navigation';
import { TRAVEL_ESSENTIALS } from '../../data';
import { useChat } from '../../context/ChatContext';
import { useAuth } from '../../context/AuthContext';

const iconMap: Record<string, React.ReactNode> = {
    FileText: <FileText className="w-6 h-6" />,
    Banknote: <Banknote className="w-6 h-6" />,
    Sun: <Sun className="w-6 h-6" />,
    Train: <Train className="w-6 h-6" />,
    ShieldCheck: <ShieldCheck className="w-6 h-6" />,
    Wifi: <Wifi className="w-6 h-6" />,
};

const COUNTRIES = [
    "Australia", "Canada", "China", "France", "Germany", "India",
    "Italy", "Japan", "Russia", "United Kingdom", "United States"
];

function BentoCard({ item, featured = false, country, onAskAI }: { item: typeof TRAVEL_ESSENTIALS[0]; featured?: boolean; country: string; onAskAI: (prompt: string) => void }) {
    if (!item) return null;
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`group bg-white rounded-3xl p-6 md:p-8 flex flex-col border border-base-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 ${featured ? 'md:col-span-1 border-primary/20' : ''}`}
        >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-5">
                <div className="flex items-center gap-4">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${featured ? 'bg-gradient-to-br from-primary to-accent text-white shadow-lg shadow-primary/30' : 'bg-primary/10 text-primary'}`}>
                        {iconMap[item.icon] || <FileText className="w-6 h-6" />}
                    </div>
                    <div>
                        <h3 className="text-xl md:text-2xl font-bold text-base-content font-display">{item.title}</h3>
                    </div>
                </div>

                {/* Integrated Ask AI Button (Shows on Hover) */}
                <button
                    onClick={() => country ? onAskAI(`Can you give me more details about the ${item.title.toLowerCase()} for travelers from ${country} visiting Sri Lanka?`) : onAskAI(`What are the ${item.title.toLowerCase()} for travelers visiting Sri Lanka?`)}
                    className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/5 hover:bg-primary/10 text-primary border border-primary/10 text-xs font-bold opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-2 group-hover:translate-x-0"
                    title={`Ask AI about ${item.title}`}
                >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Ask AI</span>
                </button>
            </div>

            <p className="text-base-content/70 text-sm md:text-base leading-relaxed mb-6 flex-1">
                {item.summary}
            </p>

            <div className="space-y-3 mt-auto pt-6 border-t border-base-200/60 pb-2">
                {item.details.map((detail, idx) => (
                    <div key={idx} className="flex gap-3 items-start">
                        <CheckCircle2 className={`w-5 h-5 shrink-0 mt-0.5 ${featured ? 'text-primary' : 'text-secondary'}`} />
                        <span className="text-sm font-medium text-base-content/80 leading-snug">{detail}</span>
                    </div>
                ))}
            </div>
        </motion.div>
    );
}

function BentoCardSkeleton({ featured = false }: { featured?: boolean }) {
    return (
        <div className={`bg-white rounded-3xl p-6 md:p-8 flex flex-col border border-base-200 animate-pulse ${featured ? 'md:col-span-1 border-primary/10' : ''}`}>
            <div className="flex items-center gap-4 mb-5">
                <div className="w-14 h-14 rounded-2xl bg-base-200 shrink-0"></div>
                <div className="h-6 bg-base-200 rounded w-1/2"></div>
            </div>
            <div className="space-y-2 mb-6 flex-1">
                <div className="h-4 bg-base-200 rounded w-full"></div>
                <div className="h-4 bg-base-200 rounded w-5/6"></div>
                <div className="h-4 bg-base-200 rounded w-2/3"></div>
            </div>
            <div className="space-y-4 mt-auto pt-6 border-t border-base-200/60">
                {[1, 2, 3].map(i => (
                    <div key={i} className="flex gap-3 items-center">
                        <div className="w-5 h-5 rounded-full bg-base-200 shrink-0"></div>
                        <div className="h-4 bg-base-200 rounded w-3/4"></div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function BentoSkeleton({ country }: { country?: string }) {
    return (
        <div className="space-y-6 md:space-y-8">
            {country && (
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col items-center justify-center p-8 bg-gradient-to-br from-primary/5 to-accent/5 backdrop-blur-sm rounded-3xl border border-primary/20 mb-8"
                >
                    <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
                    <h3 className="text-xl md:text-2xl font-display font-bold text-base-content text-center">
                        Consulting AI Travel Expert...
                    </h3>
                    <p className="text-base-content/60 text-center mt-2 max-w-lg">
                        Curating highly personalized travel essentials, visa requirements, and cultural tips specifically for travelers from <span className="font-bold text-primary">{country}</span>.
                    </p>
                </motion.div>
            )}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
                <BentoCardSkeleton featured />
                <BentoCardSkeleton featured />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 md:gap-8">
                {[1, 2, 3, 4].map(i => <BentoCardSkeleton key={i} />)}
            </div>
        </div>
    );
}

export default function EssentialsPage() {
    const { user } = useAuth();
    const [country, setCountry] = useState<string>('');
    const [essentials, setEssentials] = useState<typeof TRAVEL_ESSENTIALS>(TRAVEL_ESSENTIALS);
    const [isLoading, setIsLoading] = useState(false);
    const { openChat } = useChat();

    // Auto-select user's country if they are logged in and haven't manually changed it yet
    useEffect(() => {
        if (user?.country && !country) {
            setCountry(user.country);
        }
    }, [user, country]);

    useEffect(() => {
        if (!country) {
            setEssentials(TRAVEL_ESSENTIALS);
            return;
        }

        const fetchCustomEssentials = async () => {
            setIsLoading(true);
            try {
                const res = await fetch(`http://localhost:4000/api/v1/essentials?country=${encodeURIComponent(country)}`);
                if (!res.ok) throw new Error('API Error');
                const data = await res.json();

                const payload = data.data || data;

                if (Array.isArray(payload) && payload.length > 0) {
                    setEssentials(payload);
                } else {
                    setEssentials(TRAVEL_ESSENTIALS);
                }
            } catch (error) {
                console.error("Failed to fetch custom essentials:", error);
                setEssentials(TRAVEL_ESSENTIALS);
            } finally {
                setIsLoading(false);
            }
        };

        const debounce = setTimeout(() => {
            fetchCustomEssentials();
        }, 500);

        return () => clearTimeout(debounce);
    }, [country]);

    // Derived states to arrange the bento layout logically
    const topPriorityIds = ['visa', 'currency'];
    const topCards = essentials.filter(e => topPriorityIds.includes(e.id));
    const otherCards = essentials.filter(e => !topPriorityIds.includes(e.id));

    // Fallback in case ID mapping fails and there are no specific top cards matched
    const displayTop = topCards.length === 2 ? topCards : essentials.slice(0, 2);
    const displayOther = topCards.length === 2 ? otherCards : essentials.slice(2);

    return (
        <div className="min-h-screen flex flex-col bg-base-100/50 font-sans">
            <Header />

            {/* Hero */}
            <section className="relative pt-32 pb-20 bg-primary overflow-hidden">
                <div className="absolute inset-0 opacity-[0.04]"
                    style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff'%3E%3Cpath d='m36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-30 30v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` }}
                />
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col lg:flex-row items-center gap-10">
                    <div className="flex-1">
                        <p className="text-secondary font-semibold text-sm uppercase tracking-widest mb-3">
                            Intelligent Guide
                        </p>
                        <h1 className="text-4xl md:text-5xl font-bold text-white font-display mb-4">
                            Personalized Travel Intelligence
                        </h1>
                        <p className="text-white/70 max-w-2xl text-lg">
                            Discover dynamically curated travel essentials tailored specifically for your home country—saving you hours of research.
                        </p>
                    </div>

                    {/* Country Selector Widget */}
                    <div className="w-full lg:w-[420px] bg-white rounded-3xl p-8 shadow-2xl relative z-20 border border-white/20">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="p-3 bg-gradient-to-br from-primary/10 to-accent/10 rounded-2xl text-primary font-bold">
                                <Globe className="w-7 h-7" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-base-content font-display">Personalize Info</h3>
                                <p className="text-sm text-base-content/60">Select your country of origin</p>
                            </div>
                        </div>
                        <div className="relative">
                            <select
                                value={country}
                                onChange={(e) => setCountry(e.target.value)}
                                className="w-full bg-base-100/50 border-2 border-base-200 text-base-content text-lg rounded-2xl pl-5 pr-10 py-4 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 appearance-none font-bold transition-all cursor-pointer hover:bg-base-200/50"
                            >
                                <option value="" className="text-base-content/50">Select home country...</option>
                                {COUNTRIES.map(c => (
                                    <option key={c} value={c}>{c}</option>
                                ))}
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-5 text-base-content/50">
                                <svg className="fill-current h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Bento Grid Analytics Layout */}
            <main className="flex-1 py-16 md:py-24 px-4 relative z-10">
                <div className="max-w-7xl mx-auto">
                    {isLoading ? (
                        <BentoSkeleton country={country} />
                    ) : (
                        <div className="space-y-6 md:space-y-8">
                            {/* Top Priority Highlighting */}
                            {displayTop.length > 0 && (
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
                                    {displayTop.map(item => (
                                        <BentoCard key={item.id} item={item} featured country={country} onAskAI={openChat} />
                                    ))}
                                </div>
                            )}

                            {/* Secondary Information */}
                            {displayOther.length > 0 && (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 md:gap-8">
                                    {displayOther.map(item => (
                                        <BentoCard key={item.id} item={item} country={country} onAskAI={openChat} />
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* CTA */}
                <div className="max-w-3xl mx-auto mt-12 bg-white rounded-3xl p-8 border border-base-200">
                    <div className="bg-gradient-to-r from-primary to-accent rounded-2xl p-8 text-white text-center">
                        <h3 className="text-2xl font-bold font-display mb-3">Ready to Plan Your Trip?</h3>
                        <p className="text-white/80 text-base mb-6 max-w-md mx-auto">Use our smart trip planner to build a personalized itinerary based on your interests and travel dates.</p>
                        <a href="/planner" className="inline-flex items-center gap-2 bg-secondary text-white px-8 py-3 rounded-full font-bold hover:bg-secondary/90 transition-colors shadow-lg shadow-secondary/20">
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
