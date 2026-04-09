'use client';
import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { TripCartItem, TripCartData, CART_ITEM_CONFIG } from './tripCartTypes';
import { useTripCartStore } from '../../store/tripCartStore';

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
    // Get duration from the active trip to render the right number of day buckets
    const { activeTripId, trips } = useTripCartStore();
    const activeTrip = trips.find(t => t.id === activeTripId);
    const duration = activeTrip?.durationDays || 3;

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Left: Unassigned Cart */}
            <div className="space-y-4">
                <h3 className="font-bold text-lg flex items-center justify-between">
                    <span>Added Places</span>
                    <span className="text-xs bg-base-200 px-2 py-1 rounded-full">{cart.items.filter(i => !i.day).length} unscheduled</span>
                </h3>
                <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
                    {cart.items.filter(i => !i.day).length === 0 && (
                        <div className="p-6 text-center border-2 border-dashed border-base-200 rounded-2xl text-base-content/50 text-sm">
                            All items have been scheduled!
                        </div>
                    )}
                    {cart.items.filter(i => !i.day).map((item) => {
                        const config = CART_ITEM_CONFIG[item.type];
                        return (
                            <div key={item.id} className="bg-base-100 p-4 rounded-2xl border border-base-200 shadow-sm flex items-center justify-between gap-4">
                                <div className="flex items-center gap-3 min-w-0">
                                    <span className="text-xl">{config?.icon || '📍'}</span>
                                    <div className="min-w-0">
                                        <p className="font-bold text-sm truncate">{item.title}</p>
                                        <p className="text-xs text-base-content/50 truncate">{item.location}</p>
                                    </div>
                                </div>
                                <select
                                    className="select select-bordered select-sm rounded-xl focus:border-primary shrink-0 bg-base-100"
                                    onChange={(e) => {
                                        const dayNum = parseInt(e.target.value);
                                        if (dayNum) onUpdateItem(item.id, { day: dayNum });
                                    }}
                                    value=""
                                >
                                    <option value="" disabled>Schedule</option>
                                    {Array.from({ length: duration }).map((_, i) => (
                                        <option key={i + 1} value={i + 1}>Day {i + 1}</option>
                                    ))}
                                </select>
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* Right: Day Buckets */}
            <div className="space-y-4">
                <h3 className="font-bold text-lg">Your Itinerary</h3>
                <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                    {Array.from({ length: duration }).map((_, idx) => {
                        const dayNum = idx + 1;
                        const dayItems = cart.items.filter(i => i.day === dayNum);
                        return (
                            <div key={dayNum} className="bg-base-100 rounded-2xl border border-base-200 p-4">
                                <div className="flex items-center justify-between mb-3 border-b border-base-200 pb-2">
                                    <h4 className="font-bold text-sm text-primary">Day {dayNum}</h4>
                                    <span className="text-xs text-base-content/50 font-bold">{dayItems.length} items</span>
                                </div>
                                {dayItems.length === 0 ? (
                                    <div className="text-center py-4 text-xs text-base-content/40 border-2 border-dashed border-base-200 rounded-xl">
                                        No places scheduled yet
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        {dayItems.map((item) => {
                                            const config = CART_ITEM_CONFIG[item.type];
                                            return (
                                                <div key={item.id} className="bg-base-100 px-3 py-2 rounded-xl flex items-center justify-between group shadow-sm border border-base-200">
                                                    <div className="flex items-center gap-2 min-w-0">
                                                        <span className="text-base">{config?.icon || '📍'}</span>
                                                        <span className="text-xs font-bold truncate pr-2">{item.title}</span>
                                                    </div>
                                                    <button
                                                        onClick={() => onUpdateItem(item.id, { day: undefined })}
                                                        className="w-6 h-6 rounded-full bg-base-100 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-error/10 hover:text-error shrink-0"
                                                    >
                                                        <ArrowLeft className="w-3 h-3" />
                                                    </button>
                                                </div>
                                            )
                                        })}
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    );
};
