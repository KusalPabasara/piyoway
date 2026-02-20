'use client';
import React from 'react';
import dynamic from 'next/dynamic';
import { ChatPanel } from './ChatPanel';
import { TripCart } from './TripCart';
import { TripCartItem, TripCartData } from './tripCartTypes';

const TripMap = dynamic(() => import('./TripMap').then(m => m.TripMap), { ssr: false, loading: () => <div className="h-[280px] bg-base-100 rounded-2xl border border-base-200 animate-pulse" /> });

interface AIPlannerViewProps {
    cart: TripCartData;
    onCartNameChange: (name: string) => void;
    onAddToCart: (item: TripCartItem) => void;
    onRemoveItem: (id: string) => void;
    onUpdateItem: (id: string, updates: Partial<TripCartItem>) => void;
    mapMarkers: { lat: number; lng: number; label: string; day?: number }[];
}

export const AIPlannerView = ({
    cart,
    onCartNameChange,
    onAddToCart,
    onRemoveItem,
    onUpdateItem,
    mapMarkers,
}: AIPlannerViewProps) => {
    const [mapCollapsed, setMapCollapsed] = React.useState(false);

    const hasItems = cart.items.length > 0;

    return (
        <div className="space-y-6">
            {/* Main Split: Chat + TripCart */}
            <div className={`grid grid-cols-1 ${hasItems ? 'lg:grid-cols-5' : ''} gap-6`}>
                {/* Chat Panel - full width when no items, 3/5 when items exist */}
                <div className={`${hasItems ? 'lg:col-span-3' : ''} min-h-[500px] lg:min-h-[600px]`}>
                    <ChatPanel onAddToCart={onAddToCart} />
                </div>

                {/* Trip Cart - only shown when items exist */}
                {hasItems && (
                    <div className="lg:col-span-2">
                        <div className="lg:sticky lg:top-28">
                            <TripCart
                                cart={cart}
                                onCartNameChange={onCartNameChange}
                                onRemoveItem={onRemoveItem}
                                onUpdateItem={onUpdateItem}
                                mode="ai"
                            />
                        </div>
                    </div>
                )}
            </div>

            {/* Map Section - only shown when there are markers */}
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
