'use client';
import React, { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Wrench } from 'lucide-react';
import { Header, Footer, Chatbot } from '../../components/layout/Navigation';
import { AIPlannerView } from '../../components/planner/AIPlannerView';
import { ManualBuilderView } from '../../components/planner/ManualBuilderView';
import { ActionBar } from '../../components/planner/ActionBar';
import { TripCartItem, TripCartData } from '../../components/planner/tripCartTypes';
import { POIS } from '../../data';

type PlannerMode = 'ai' | 'manual';

export default function TripPlannerPage() {
    const [mode, setMode] = useState<PlannerMode>('ai');
    const [cart, setCart] = useState<TripCartData>({
        name: 'My Sri Lanka Trip',
        items: [],
    });

    // Cart name change
    const handleCartNameChange = useCallback((name: string) => {
        setCart(prev => ({ ...prev, name }));
    }, []);

    // Add item to cart
    const handleAddItem = useCallback((item: TripCartItem) => {
        setCart(prev => ({
            ...prev,
            items: [...prev.items, item],
        }));
    }, []);

    // Remove item from cart
    const handleRemoveItem = useCallback((id: string) => {
        setCart(prev => ({
            ...prev,
            items: prev.items.filter(i => i.id !== id),
        }));
    }, []);

    // Update item in cart
    const handleUpdateItem = useCallback((id: string, updates: Partial<TripCartItem>) => {
        setCart(prev => ({
            ...prev,
            items: prev.items.map(i => i.id === id ? { ...i, ...updates } : i),
        }));
    }, []);

    // Build map markers from cart items
    const mapMarkers = useMemo(() => {
        return cart.items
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
    }, [cart.items]);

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
            <main className="flex-1 py-8 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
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
                                    cart={cart}
                                    onCartNameChange={handleCartNameChange}
                                    onAddToCart={handleAddItem}
                                    onRemoveItem={handleRemoveItem}
                                    onUpdateItem={handleUpdateItem}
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
                                    cart={cart}
                                    onCartNameChange={handleCartNameChange}
                                    onAddItem={handleAddItem}
                                    onRemoveItem={handleRemoveItem}
                                    onUpdateItem={handleUpdateItem}
                                    mapMarkers={mapMarkers}
                                />
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </main>

            {/* Action Bar */}
            <ActionBar
                hasItems={cart.items.length > 0}
                onOptimize={() => { }}
                onEditWithAI={() => setMode('ai')}
                onExport={() => window.print()}
                onStart={() => { }}
            />

            <Footer />
            <Chatbot currentPage="planner" />
        </div>
    );
}
