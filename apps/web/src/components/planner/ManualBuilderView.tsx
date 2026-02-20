'use client';
import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { MapPin, Compass, ArrowRight, ShoppingBag } from 'lucide-react';
import { TripSetupPanel } from './TripSetupPanel';
import { TripCart } from './TripCart';
import { TripCartItem, TripCartData, CART_ITEM_CONFIG } from './tripCartTypes';
import Link from 'next/link';

const TripMap = dynamic(() => import('./TripMap').then(m => m.TripMap), { ssr: false, loading: () => <div className="h-[280px] bg-base-100 rounded-2xl border border-base-200 animate-pulse" /> });

interface ManualBuilderViewProps {
    cart: TripCartData;
    onCartNameChange: (name: string) => void;
    onAddItem: (item: TripCartItem) => void;
    onRemoveItem: (id: string) => void;
    onUpdateItem: (id: string, updates: Partial<TripCartItem>) => void;
    mapMarkers: { lat: number; lng: number; label: string; day?: number }[];
}

export const ManualBuilderView = ({
    cart,
    onCartNameChange,
    onAddItem,
    onRemoveItem,
    onUpdateItem,
    mapMarkers,
}: ManualBuilderViewProps) => {
    const [selectedRegion, setSelectedRegion] = useState('');
    const [days, setDays] = useState(3);
    const [selectedPreferences, setSelectedPreferences] = useState<string[]>([]);
    const [cartOpen, setCartOpen] = useState(true);
    const [mapCollapsed, setMapCollapsed] = useState(false);

    const togglePreference = (pref: string) => {
        setSelectedPreferences(prev =>
            prev.includes(pref) ? prev.filter(p => p !== pref) : [...prev, pref]
        );
    };

    const hasItems = cart.items.length > 0;

    return (
        <div className="space-y-6">
            {/* Mobile Trip Cart Toggle — only when items exist */}
            {hasItems && (
                <div className="lg:hidden">
                    <TripCart
                        cart={cart}
                        onCartNameChange={onCartNameChange}
                        onRemoveItem={onRemoveItem}
                        onUpdateItem={onUpdateItem}
                        isOpen={cartOpen}
                        onToggle={() => setCartOpen(!cartOpen)}
                        mode="manual"
                    />
                </div>
            )}

            {/* Three-column layout */}
            <div className={`grid grid-cols-1 ${hasItems ? 'lg:grid-cols-12' : 'lg:grid-cols-4'} gap-6`}>
                {/* Left Sidebar: Trip Setup */}
                <div className="lg:col-span-3">
                    <div className="lg:sticky lg:top-28">
                        <TripSetupPanel
                            selectedRegion={selectedRegion}
                            onRegionChange={setSelectedRegion}
                            days={days}
                            onDaysChange={setDays}
                            selectedPreferences={selectedPreferences}
                            onTogglePreference={togglePreference}
                        />
                    </div>
                </div>

                {/* Center: Destinations Display / Empty State */}
                <div className={hasItems ? 'lg:col-span-6' : 'lg:col-span-3'}>
                    {!hasItems ? (
                        /* Empty State — No destinations added yet */
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white rounded-2xl border-2 border-dashed border-base-200 overflow-hidden"
                        >
                            <div className="text-center py-16 px-8">
                                <div className="w-20 h-20 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-3xl flex items-center justify-center mx-auto mb-6">
                                    <Compass className="w-10 h-10 text-primary/40" />
                                </div>
                                <h3 className="text-lg font-bold text-base-content mb-2">
                                    No destinations added yet
                                </h3>
                                <p className="text-sm text-base-content/50 max-w-sm mx-auto mb-8 leading-relaxed">
                                    Browse our curated collection of destinations, experiences, restaurants, and more
                                    on the Explore page. Add ones you love to build your perfect trip!
                                </p>
                                <Link
                                    href="/explore"
                                    className="inline-flex items-center gap-2 px-8 py-3.5 bg-primary text-white font-bold text-sm rounded-2xl hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5"
                                >
                                    <MapPin className="w-4 h-4" />
                                    Browse Destinations
                                    <ArrowRight className="w-4 h-4" />
                                </Link>
                            </div>
                        </motion.div>
                    ) : (
                        /* Destinations Added — Show items + Add More */
                        <div className="space-y-4">
                            <div className="flex items-center justify-between mb-2">
                                <div>
                                    <h3 className="text-sm font-bold text-base-content">Your Trip Items</h3>
                                    <p className="text-xs text-base-content/40">{cart.items.length} items in your trip</p>
                                </div>
                            </div>

                            {/* Display items as cards */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {cart.items.map((item) => {
                                    const config = CART_ITEM_CONFIG[item.type];
                                    return (
                                        <motion.div
                                            key={item.id}
                                            layout
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            className={`group relative bg-white rounded-2xl overflow-hidden border transition-all hover:shadow-card ${config.bgColor}`}
                                        >
                                            <div className="p-4">
                                                <div className="flex items-start gap-3">
                                                    <span className="text-xl shrink-0">{config.icon}</span>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <span className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${config.color} bg-white/60`}>
                                                                {config.label}
                                                            </span>
                                                        </div>
                                                        <h4 className="font-bold text-sm text-base-content line-clamp-1">{item.title}</h4>
                                                        <div className="flex items-center gap-2 mt-1 text-[10px] text-base-content/50">
                                                            <span className="flex items-center gap-0.5">
                                                                <MapPin className="w-2.5 h-2.5" />{item.location}
                                                            </span>
                                                            {item.duration && (
                                                                <span className="text-base-content/30">• {item.duration}</span>
                                                            )}
                                                        </div>
                                                        {item.notes && (
                                                            <p className="text-[10px] text-base-content/40 mt-1.5 line-clamp-2">{item.notes}</p>
                                                        )}
                                                        {item.day && (
                                                            <span className="inline-block mt-2 text-[9px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                                                                Day {item.day}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </div>

                            {/* Add More CTA */}
                            <Link
                                href="/explore"
                                className="flex items-center justify-center gap-2 w-full py-4 bg-primary/5 border-2 border-dashed border-primary/20 rounded-2xl text-primary font-bold text-sm hover:bg-primary/10 hover:border-primary/30 transition-all group"
                            >
                                <MapPin className="w-4 h-4 group-hover:scale-110 transition-transform" />
                                Add More from Explore
                                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </Link>
                        </div>
                    )}
                </div>

                {/* Right Sidebar: Trip Cart (desktop) — only when items exist */}
                {hasItems && (
                    <div className="hidden lg:block lg:col-span-3">
                        <div className="lg:sticky lg:top-28">
                            <TripCart
                                cart={cart}
                                onCartNameChange={onCartNameChange}
                                onRemoveItem={onRemoveItem}
                                onUpdateItem={onUpdateItem}
                                mode="manual"
                            />
                        </div>
                    </div>
                )}
            </div>

            {/* Map Section — only when there are markers */}
            {mapMarkers.length > 0 && (
                <TripMap
                    markers={mapMarkers}
                    collapsed={mapCollapsed}
                    onToggleCollapse={() => setMapCollapsed(!mapCollapsed)}
                />
            )}
        </div>
    );
};
