'use client';
import React, { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Wrench } from 'lucide-react';
import { Header, Footer, Chatbot } from '../../components/layout/Navigation';
import { AIPlannerView } from '../../components/planner/AIPlannerView';
import { ManualBuilderView } from '../../components/planner/ManualBuilderView';
import { ActionBar } from '../../components/planner/ActionBar';
import { useTripCartStore, StoreTripData } from '../../store/tripCartStore';
import { TripCartItem, TripCartData } from '../../components/planner/tripCartTypes';
import { POIS } from '../../data';
import dynamic from 'next/dynamic';

const TripMap = dynamic(() => import('../../components/planner/TripMap').then(m => m.TripMap), {
    ssr: false,
    loading: () => <div className="h-full w-full bg-base-100 flex items-center justify-center animate-pulse"><span className="loading loading-spinner loading-lg text-primary"></span></div>
});

type PlannerMode = 'ai' | 'manual';

export default function TripPlannerPage() {
    const [mode, setMode] = useState<PlannerMode>('ai');
    const [isMapOpen, setIsMapOpen] = useState(false);
    const { trips, activeTripId, addItem, removeItem, updateItem, setCartName } = useTripCartStore();

    // The Currently Selected Trip
    const activeTrip = useMemo(() => {
        if (!activeTripId) return null;
        return trips.find(t => t.id === activeTripId) || null;
    }, [trips, activeTripId]);

    // Fallback if no trip is selected (or we just arrived newly)
    const displayCart: TripCartData = activeTrip ? activeTrip : { name: 'My Sri Lanka Trip', items: [] };

    // Build map markers from cart items
    const mapMarkers = useMemo(() => {
        if (!activeTrip) return [];
        return activeTrip.items
            .map((item) => {
                const poi = POIS.find(
                    (p) => p.title === item.title || p.region === item.location
                );
                if (poi?.coordinates) {
                    return {
                        lat: poi.coordinates.lat,
                        lng: poi.coordinates.lng,
                        label: item.title,
                        day: item.day,
                    };
                }
                return null;
            })
            .filter((m): m is NonNullable<typeof m> => m !== null);
    }, [activeTrip]);

    const handleCreateFirstTrip = () => {
        const id = useTripCartStore.getState().createTrip('My First Trip', 3, 2);
        useTripCartStore.getState().setActiveTrip(id);
    };

    return (
        <div className="min-h-screen flex flex-col bg-base-100 font-sans">
            <Header />

            {/* Hero Section */}
            <section className="relative pt-32 pb-12 bg-primary overflow-hidden">
                {/* Pattern overlay */}
                <div
                    className="absolute inset-0 opacity-[0.04]"
                    style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff'%3E%3Cpath d='m36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-30 30v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                    }}
                />
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <p className="text-secondary font-semibold text-sm uppercase tracking-widest mb-3">
                        Trip Planner
                    </p>
                    <h1 className="text-3xl md:text-5xl font-bold text-white font-display mb-3">
                        Plan Your Perfect Trip
                    </h1>
                    <p className="text-white/60 max-w-xl text-base mb-8">
                        Use AI to generate your dream itinerary or manually build it from our curated destinations.
                    </p>

                    {/* Mode Toggle */}
                    <div className="inline-flex bg-white/10 backdrop-blur-md rounded-2xl p-1.5 border border-white/10">
                        <button
                            onClick={() => setMode('ai')}
                            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${mode === 'ai'
                                ? 'bg-white text-primary shadow-lg'
                                : 'text-white/70 hover:text-white hover:bg-white/10'
                                }`}
                        >
                            <Sparkles className="w-4 h-4" />
                            AI Planner
                        </button>
                        <button
                            onClick={() => setMode('manual')}
                            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${mode === 'manual'
                                ? 'bg-white text-primary shadow-lg'
                                : 'text-white/70 hover:text-white hover:bg-white/10'
                                }`}
                        >
                            <Wrench className="w-4 h-4" />
                            Manual Builder
                        </button>
                    </div>
                </div>
            </section>

            {/* Main Content */}
            <main className="flex-1 py-8 px-4 sm:px-6 lg:px-8 relative">
                <div className="max-w-7xl mx-auto">
                    {/* Empty State Overlay */}
                    {!activeTripId && (
                        <div className="absolute inset-x-4 top-8 z-50 flex justify-center">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                className="bg-white p-8 rounded-3xl shadow-2xl border border-primary/10 max-w-sm w-full text-center"
                            >
                                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Sparkles className="w-8 h-8 text-primary" />
                                </div>
                                <h3 className="text-xl font-bold mb-2 text-base-content">Ready to start planning?</h3>
                                <p className="text-sm text-base-content/60 mb-6 leading-relaxed">
                                    You haven't created any trips yet! Create a blank trip container to start manually building, or chat with our AI to generate a full itinerary for you.
                                </p>
                                <button
                                    onClick={handleCreateFirstTrip}
                                    className="btn btn-primary w-full rounded-xl"
                                >
                                    Create a New Trip
                                </button>
                            </motion.div>
                        </div>
                    )}

                    {/* Blur content if no active trip */}
                    <div className={!activeTripId ? 'opacity-30 blur-sm pointer-events-none transition-all duration-500' : ''}>
                        <AnimatePresence mode="wait">
                            {mode === 'ai' ? (
                                <motion.div
                                    key="ai"
                                    initial={{ opacity: 0, y: 15 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -15 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <AIPlannerView
                                        cart={displayCart}
                                        onCartNameChange={setCartName}
                                        onAddToCart={addItem}
                                        onRemoveItem={removeItem}
                                        onUpdateItem={updateItem}
                                        mapMarkers={mapMarkers}
                                    />
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="manual"
                                    initial={{ opacity: 0, y: 15 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -15 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <ManualBuilderView
                                        cart={displayCart}
                                        onCartNameChange={setCartName}
                                        onAddItem={addItem}
                                        onRemoveItem={removeItem}
                                        onUpdateItem={updateItem}
                                        mapMarkers={mapMarkers}
                                    />
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </main>

            {/* Map Overlay */}
            <AnimatePresence>
                {isMapOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 50 }}
                        transition={{ duration: 0.3 }}
                        className="fixed inset-0 z-20 bg-base-100 pt-[72px] pb-[72px] flex flex-col"
                    >
                        <TripMap markers={mapMarkers} fullHeight={true} />
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Action Bar */}
            <ActionBar
                hasItems={displayCart.items.length > 0}
                isMapOpen={isMapOpen}
                onViewMap={() => setIsMapOpen(!isMapOpen)}
                onOptimize={() => { }}
                onEditWithAI={() => { setMode('ai'); setIsMapOpen(false); }}
                onExport={() => window.print()}
                onStart={() => { }}
            />

            <Footer />
            <Chatbot currentPage="planner" />
        </div>
    );
}
