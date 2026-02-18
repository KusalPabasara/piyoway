'use client';
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
    MapPin, Calendar, Clock, DollarSign,
    Users, Star, ArrowRight, ArrowLeft,
    CheckCircle2, AlertCircle, Compass, ChevronRight, UtensilsCrossed
} from "lucide-react";
import { Header, Footer, Chatbot } from '../../components/layout/Navigation';
import { CATEGORIES, REGIONS, QUICK_ROUTES, POIS } from '../../data/MockData';
import { ImageWithFallback } from '../../components/common/ImageWithFallback';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';

const STEPS = ['Interests', 'Regions', 'Duration', 'Your Itinerary'];

export default function PlannerPage() {
    const { user } = useAuth();
    const router = useRouter();
    const [step, setStep] = useState(0);
    const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
    const [selectedRegions, setSelectedRegions] = useState<string[]>([]);
    const [days, setDays] = useState(5);
    const [isSaving, setIsSaving] = useState(false);

    const handleSaveItinerary = () => {
        if (!user) {
            router.push("/login");
            return;
        }
        setIsSaving(true);
        // Simulate API call
        setTimeout(() => {
            const newItinerary = {
                id: crypto.randomUUID(),
                userId: user.id,
                createdAt: new Date().toISOString(),
                regionId: selectedRegions[0] || "galle",
                days: days,
                pois: suggestedPois
            };
            let saved = [];
            try {
                saved = JSON.parse(localStorage.getItem("saved_itineraries") || "[]");
            } catch (error) {
                console.error("Failed to parse saved_itineraries", error);
            }
            localStorage.setItem("saved_itineraries", JSON.stringify([...saved, newItinerary]));
            router.push("/itinerary");
        }, 1000);
    };

    const toggleInterest = (id: string) => {
        setSelectedInterests((prev) => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    };
    const toggleRegion = (id: string) => {
        setSelectedRegions((prev) => prev.includes(id) ? prev.filter(r => r !== id) : [...prev, id]);
    };

    // Simple itinerary based on selected regions
    const suggestedPois = POIS.filter((poi) => {
        const regionMatch = selectedRegions.length === 0 ||
            REGIONS.some(r => selectedRegions.includes(r.id) && r.name === poi.region);
        const interestMatch = selectedInterests.length === 0 ||
            selectedInterests.includes(poi.category);
        return regionMatch || interestMatch;
    });

    const matchingRoutes = QUICK_ROUTES.filter(
        (route) => route.days <= days + 1
    );

    return (
        <div className="min-h-screen flex flex-col bg-base-100 font-sans">
            <Header />

            {/* Hero */}
            <section className="relative pt-32 pb-16 bg-primary overflow-hidden">
                <div className="absolute inset-0 opacity-[0.04]"
                    style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff'%3E%3Cpath d='m36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-30 30v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` }}
                />
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <p className="text-secondary font-semibold text-sm uppercase tracking-widest mb-3">Smart Planner</p>
                    <h1 className="text-4xl md:text-5xl font-bold text-white font-display mb-4">Plan Your Sri Lanka Trip</h1>
                    <p className="text-white/70 max-w-2xl text-lg">
                        Tell us your interests and we'll create a personalized itinerary for your dream Sri Lankan adventure.
                    </p>
                </div>
            </section>

            {/* Step Indicator */}
            <div className="bg-white border-b border-base-200 sticky top-20 z-30">
                <div className="max-w-3xl mx-auto px-4 py-4">
                    <div className="flex items-center justify-between">
                        {STEPS.map((s, i) => (
                            <React.Fragment key={s}>
                                <button
                                    onClick={() => i <= step ? setStep(i) : null}
                                    className={`flex items-center gap-2 text-sm font-bold transition-colors ${i <= step ? 'text-primary' : 'text-base-content/30'
                                        } ${i <= step ? 'cursor-pointer' : 'cursor-default'}`}
                                >
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${i < step ? 'bg-accent text-white' : i === step ? 'bg-primary text-white' : 'bg-base-200 text-base-content/30'
                                        }`}>
                                        {i < step ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
                                    </div>
                                    <span className="hidden sm:inline">{s}</span>
                                </button>
                                {i < STEPS.length - 1 && (
                                    <div className={`flex-1 h-0.5 mx-2 rounded-full ${i < step ? 'bg-accent' : 'bg-base-200'}`} />
                                )}
                            </React.Fragment>
                        ))}
                    </div>
                </div>
            </div>

            {/* Wizard Content */}
            <main className="flex-1 py-12 px-4">
                <div className="max-w-3xl mx-auto">
                    {/* Step 0: Interests */}
                    {step === 0 && (
                        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                            <h2 className="text-2xl font-bold mb-2 font-display">What interests you?</h2>
                            <p className="text-base-content/60 mb-8">Select all that apply — we'll tailor your itinerary accordingly.</p>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {CATEGORIES.map((cat) => (
                                    <button
                                        key={cat.id}
                                        onClick={() => toggleInterest(cat.id)}
                                        className={`p-6 rounded-2xl border-2 text-center font-bold transition-all ${selectedInterests.includes(cat.id)
                                            ? 'border-primary bg-primary/5 text-primary'
                                            : 'border-base-200 hover:border-base-300 text-base-content/60'
                                            }`}
                                    >
                                        <div className="text-2xl mb-2">
                                            {cat.name === 'Beaches' ? '🏖️' : cat.name === 'Heritage' ? '🏛️' : cat.name === 'Food' ? '🍛' : '🌿'}
                                        </div>
                                        {cat.name}
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {/* Step 1: Regions */}
                    {step === 1 && (
                        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                            <h2 className="text-2xl font-bold mb-2 font-display">Where do you want to go?</h2>
                            <p className="text-base-content/60 mb-8">Choose one or more regions to explore.</p>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                {REGIONS.map((region) => (
                                    <button
                                        key={region.id}
                                        onClick={() => toggleRegion(region.id)}
                                        className={`relative h-[160px] rounded-2xl overflow-hidden group ${selectedRegions.includes(region.id) ? 'ring-4 ring-primary ring-offset-2' : ''
                                            }`}
                                    >
                                        <ImageWithFallback src={region.image} alt={region.name} className="w-full h-full object-cover" />
                                        <div className="absolute inset-0 bg-neutral/50 group-hover:bg-neutral/40 transition-colors" />
                                        <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
                                            <h3 className="font-bold font-display text-lg">{region.name}</h3>
                                            <p className="text-xs text-white/70">{region.subRegions.length} places</p>
                                        </div>
                                        {selectedRegions.includes(region.id) && (
                                            <div className="absolute top-3 right-3 w-7 h-7 bg-primary rounded-full flex items-center justify-center">
                                                <CheckCircle2 className="w-4 h-4 text-white" />
                                            </div>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {/* Step 2: Duration */}
                    {step === 2 && (
                        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                            <h2 className="text-2xl font-bold mb-2 font-display">How many days?</h2>
                            <p className="text-base-content/60 mb-8">We recommend at least 5 days to truly experience Sri Lanka.</p>
                            <div className="flex items-center justify-center gap-8 py-12">
                                <button
                                    onClick={() => setDays(Math.max(1, days - 1))}
                                    className="w-14 h-14 rounded-full bg-base-200 flex items-center justify-center text-2xl font-bold hover:bg-base-300 transition-colors"
                                >−</button>
                                <div className="text-center">
                                    <p className="text-7xl font-bold text-primary font-display">{days}</p>
                                    <p className="text-base-content/50 mt-2">days</p>
                                </div>
                                <button
                                    onClick={() => setDays(Math.min(30, days + 1))}
                                    className="w-14 h-14 rounded-full bg-base-200 flex items-center justify-center text-2xl font-bold hover:bg-base-300 transition-colors"
                                >+</button>
                            </div>
                            {matchingRoutes.length > 0 && (
                                <div className="mt-8">
                                    <p className="text-sm font-bold text-base-content/50 mb-4 uppercase tracking-wider">Suggested Routes</p>
                                    <div className="space-y-3">
                                        {matchingRoutes.map((route) => (
                                            <div key={route.id} className="flex items-center justify-between p-4 bg-white border border-base-200 rounded-2xl">
                                                <div>
                                                    <p className="font-bold text-base-content">{route.name}</p>
                                                    <p className="text-xs text-base-content/50">{route.days} days • {route.interests.join(', ')}</p>
                                                </div>
                                                <div className="flex items-center gap-1 text-secondary text-xs font-bold">
                                                    <Clock className="w-3.5 h-3.5" />
                                                    {route.days}d
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    )}

                    {/* Step 3: Results */}
                    {step === 3 && (
                        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                            <h2 className="text-2xl font-bold mb-2 font-display">Your Personalized Itinerary</h2>
                            <p className="text-base-content/60 mb-8">{days} days • {suggestedPois.length} stops recommended</p>
                            {suggestedPois.length === 0 ? (
                                <div className="text-center py-16 bg-white rounded-3xl border border-base-200">
                                    <Compass className="w-12 h-12 text-base-content/20 mx-auto mb-4" />
                                    <p className="text-base-content/50">No matches found. Try selecting more interests or regions.</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {suggestedPois.map((poi, i) => (
                                        <div key={poi.id} className="bg-white rounded-2xl border border-base-200 overflow-hidden hover:shadow-md transition-all">
                                            <Link href={`/explore/${poi.id}`}>
                                                <div className="group flex gap-5 p-4 cursor-pointer">
                                                    <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                                                        <span className="font-bold text-primary text-sm">D{i + 1}</span>
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <h3 className="font-bold text-base-content group-hover:text-primary transition-colors">{poi.name}</h3>
                                                        <div className="flex items-center gap-3 text-xs text-base-content/50 mt-1">
                                                            <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{poi.region}</span>
                                                            <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{poi.duration}</span>
                                                            <span className="flex items-center gap-1"><Star className="w-3 h-3 text-secondary fill-secondary" />{poi.rating}</span>
                                                        </div>
                                                    </div>
                                                    <ChevronRight className="w-5 h-5 text-base-content/20 group-hover:text-primary transition-colors self-center" />
                                                </div>
                                            </Link>
                                            {/* Venue Suggestions */}
                                            {(poi.hotels && poi.hotels.length > 0) && (
                                                <div className="px-4 pb-4 pt-0 border-t border-base-100">
                                                    <div className="flex items-center gap-4 mt-3 flex-wrap">
                                                        {poi.hotels.slice(0, 2).map((h: { name: string; price: string; rating: number }) => (
                                                            <div key={h.name} className="flex items-center gap-2 text-xs bg-base-100 px-3 py-1.5 rounded-full border border-base-200">
                                                                <span className="font-bold">{h.name}</span>
                                                                <span className="text-primary font-bold">{h.price}</span>
                                                            </div>
                                                        ))}
                                                        {'restaurants' in poi && Array.isArray((poi as Record<string, unknown>).restaurants) && ((poi as Record<string, unknown>).restaurants as Array<{ name: string }>).slice(0, 1).map((r) => (
                                                            <div key={r.name} className="flex items-center gap-2 text-xs bg-base-100 px-3 py-1.5 rounded-full border border-base-200">
                                                                <UtensilsCrossed className="w-3 h-3 text-secondary" />
                                                                <span className="font-bold">{r.name}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Print / Share Actions */}
                            <div className="flex gap-3 mt-8">
                                {user ? (
                                    <button
                                        onClick={handleSaveItinerary}
                                        disabled={isSaving}
                                        className="px-6 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-colors flex items-center gap-2"
                                    >
                                        {isSaving ? "Saving..." : "Save Itinerary"}
                                    </button>
                                ) : (
                                    <Link href="/login" className="px-6 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-colors">
                                        Login to Save
                                    </Link>
                                )}
                                <button
                                    onClick={() => window.print()}
                                    className="px-6 py-3 bg-base-200 text-base-content rounded-xl font-bold hover:bg-base-300 transition-colors"
                                >
                                    Print
                                </button>
                            </div>
                        </motion.div>
                    )}

                    {/* Navigation */}
                    <div className="flex justify-between mt-12">
                        {step > 0 && (
                            <button
                                onClick={() => setStep(step - 1)}
                                className="flex items-center gap-2 text-base-content/60 font-bold hover:text-primary transition-colors"
                            >
                                <ArrowLeft className="w-4 h-4" /> Back
                            </button>
                        )}
                        {step < 3 && (
                            <button
                                onClick={() => setStep(step + 1)}
                                className="flex items-center gap-2 bg-secondary text-white px-8 py-3 rounded-full font-bold hover:bg-secondary/90 transition-colors shadow-lg ml-auto"
                            >
                                Next <ArrowRight className="w-4 h-4" />
                            </button>
                        )}
                    </div>
                </div>
            </main>

            <Footer />
            <Chatbot currentPage="planner" />
        </div>
    );
}
