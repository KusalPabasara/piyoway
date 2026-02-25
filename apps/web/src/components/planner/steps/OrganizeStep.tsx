'use client';
import React, { useState, useEffect, useMemo } from 'react';
import { Calendar, X, Loader2, Sparkles, Clock, MapPin, AlertTriangle, Check, Zap, DollarSign, Sun, CloudSun, Moon } from 'lucide-react';
import { useTripCartStore } from '../../../store/tripCartStore';
import { TripCartItem, CART_ITEM_CONFIG } from '../tripCartTypes';
import { updateItineraryItem, getItinerary } from '../../../services/trip.service';
import { useChat } from '../../../context/ChatContext';

// Place metadata for context - later from backend
const PLACE_META: Record<string, { duration: string; cost: string; bestTime?: string; warning?: string }> = {
    'Galle Lighthouse': { duration: '30 min', cost: 'Free', bestTime: 'Sunset' },
    'Japanese Peace Pagoda': { duration: '45 min', cost: 'Free', bestTime: 'Morning' },
    'Yala National Park': { duration: 'Full day', cost: '$$$', bestTime: 'Early morning', warning: '4+ hours from Galle' },
    'Sigiriya Lion Rock': { duration: '3 hours', cost: '$$', warning: 'Far from Southern Coast - plan a separate day' },
    'National Maritime Museum': { duration: '1 hour', cost: '$' },
    'Galle Fort': { duration: '2-3 hours', cost: 'Free' },
};

interface BackendItem {
    id: string;
    snapshotTitle?: string;
    snapshotImageUrl?: string;
    snapshotLocation?: string;
    snapshotCategory?: string;
    dayNumber: number;
    timeBlock?: string;
}

export function OrganizeStep() {
    const { openChat } = useChat();
    const { activeTripId, trips } = useTripCartStore();
    const activeTrip = trips.find(t => t.id === activeTripId);
    const duration = activeTrip?.durationDays || 3;
    const backendItineraryId = activeTrip?.backendItineraryId || activeTrip?.id;

    const [backendItems, setBackendItems] = useState<BackendItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [showSuggestions, setShowSuggestions] = useState(true);

    // Fetch items from backend
    useEffect(() => {
        async function fetchItems() {
            if (!backendItineraryId) {
                setIsLoading(false);
                return;
            }

            setIsLoading(true);
            try {
                const itinerary = await getItinerary(backendItineraryId);
                if (itinerary?.items) {
                    setBackendItems(itinerary.items);
                }
            } catch (err) {
                console.error('Failed to load itinerary:', err);
            } finally {
                setIsLoading(false);
            }
        }
        fetchItems();
    }, [backendItineraryId]);

    // Convert to display format
    const items: TripCartItem[] = backendItems.map(item => ({
        id: item.id,
        backendItemId: item.id,
        type: (item.snapshotCategory === 'experience' ? 'experience' : 'destination') as any,
        title: item.snapshotTitle || 'Untitled',
        location: item.snapshotLocation || 'Sri Lanka',
        image: item.snapshotImageUrl || undefined,
        day: item.dayNumber > 0 ? item.dayNumber : undefined,
        time: item.timeBlock || undefined,
    }));

    const unscheduledItems = items.filter(i => !i.day || i.day === 0);
    const scheduledCount = items.filter(i => i.day && i.day > 0).length;

    // Generate AI suggestions
    const suggestions = useMemo(() => {
        if (items.length === 0) return null;

        const byLocation: Record<string, TripCartItem[]> = {};
        items.forEach(item => {
            const loc = item.location || 'Other';
            if (!byLocation[loc]) byLocation[loc] = [];
            byLocation[loc].push(item);
        });

        const plan: Array<{ day: number; label: string; places: Array<{ item: TripCartItem; timeBlock: string }> }> = [];
        let currentDay = 1;

        const sortedLocations = Object.entries(byLocation).sort((a, b) => b[1].length - a[1].length);

        sortedLocations.forEach(([location, locationItems]) => {
            locationItems.forEach((item, idx) => {
                if (!plan[currentDay - 1]) {
                    plan[currentDay - 1] = { day: currentDay, label: location, places: [] };
                }

                const timeBlocks = ['MORNING', 'AFTERNOON', 'EVENING'];
                const timeBlock = timeBlocks[plan[currentDay - 1].places.length % 3];

                plan[currentDay - 1].places.push({ item, timeBlock });

                if (plan[currentDay - 1].places.length >= 3 && currentDay < duration) {
                    currentDay++;
                }
            });
        });

        // Calculate estimated budget
        let budgetLow = 0, budgetHigh = 0;
        items.forEach(item => {
            const meta = PLACE_META[item.title];
            if (meta?.cost === '$$$') { budgetLow += 40; budgetHigh += 80; }
            else if (meta?.cost === '$$') { budgetLow += 15; budgetHigh += 30; }
            else if (meta?.cost === '$') { budgetLow += 5; budgetHigh += 15; }
        });

        return { plan: plan.filter(d => d.places.length > 0), budget: { low: budgetLow, high: budgetHigh } };
    }, [items, duration]);

    // Apply AI suggestions
    const applySuggestions = async () => {
        if (!suggestions || !backendItineraryId) return;

        setIsSaving(true);
        try {
            for (const day of suggestions.plan) {
                for (const { item, timeBlock } of day.places) {
                    if (item.backendItemId) {
                        await updateItineraryItem(backendItineraryId, item.backendItemId, {
                            dayNumber: day.day,
                            timeBlock: timeBlock as 'MORNING' | 'AFTERNOON' | 'EVENING',
                        });
                    }
                }
            }
            // Refresh items
            const itinerary = await getItinerary(backendItineraryId);
            if (itinerary?.items) {
                setBackendItems(itinerary.items);
            }
            setShowSuggestions(false);
        } catch (err) {
            console.error('Failed to apply suggestions:', err);
        } finally {
            setIsSaving(false);
        }
    };

    // Assign item to day
    const handleAssignDay = async (item: TripCartItem, dayNum: number) => {
        console.log('[OrganizeStep] Assigning item:', item.backendItemId, 'to day:', dayNum);

        // Calculate a timeBlock based on how many items are already in that day
        const existingInDay = backendItems.filter(i => i.dayNumber === dayNum && i.id !== item.backendItemId);
        const timeBlocks: Array<'MORNING' | 'AFTERNOON' | 'EVENING'> = ['MORNING', 'AFTERNOON', 'EVENING'];
        const assignedTimeBlock = timeBlocks[Math.min(existingInDay.length, 2)];

        // Optimistic update
        setBackendItems(prev => prev.map(i =>
            i.id === item.backendItemId ? { ...i, dayNumber: dayNum, timeBlock: assignedTimeBlock } : i
        ));

        if (backendItineraryId && item.backendItemId) {
            try {
                const result = await updateItineraryItem(backendItineraryId, item.backendItemId, {
                    dayNumber: dayNum,
                    timeBlock: assignedTimeBlock,
                });
                console.log('[OrganizeStep] Assign API success:', result);

                // Re-fetch to guarantee sync with DB
                const itinerary = await getItinerary(backendItineraryId);
                if (itinerary?.items) {
                    setBackendItems(itinerary.items);
                }
            } catch (err) {
                console.error('[OrganizeStep] Failed to update item:', err);
                // Revert
                setBackendItems(prev => prev.map(i =>
                    i.id === item.backendItemId ? { ...i, dayNumber: item.day || 0, timeBlock: item.time || 'MORNING' } : i
                ));
            }
        }
    };

    // Unassign item from day
    const handleUnassignDay = async (item: TripCartItem) => {
        console.log('[OrganizeStep] Unassigning item:', item.backendItemId, 'from day:', item.day);

        // Optimistic update
        setBackendItems(prev => prev.map(i =>
            i.id === item.backendItemId ? { ...i, dayNumber: 0, timeBlock: 'MORNING' } : i
        ));

        if (backendItineraryId && item.backendItemId) {
            try {
                const result = await updateItineraryItem(backendItineraryId, item.backendItemId, {
                    dayNumber: 0,
                    timeBlock: 'MORNING',
                });
                console.log('[OrganizeStep] Unassign API success:', result);

                // Re-fetch to guarantee sync with DB
                const itinerary = await getItinerary(backendItineraryId);
                if (itinerary?.items) {
                    setBackendItems(itinerary.items);
                }
            } catch (err) {
                console.error('[OrganizeStep] Failed to unassign item:', err);
                // Revert on error
                setBackendItems(prev => prev.map(i =>
                    i.id === item.backendItemId ? { ...i, dayNumber: item.day || 1, timeBlock: item.time || 'MORNING' } : i
                ));
            }
        }
    };

    if (isLoading) {
        return (
            <div className="max-w-6xl mx-auto flex items-center justify-center py-20">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    <p className="text-base-content/60">Loading your places...</p>
                </div>
            </div>
        );
    }

    if (items.length === 0) {
        return (
            <div className="max-w-4xl mx-auto text-center py-20 px-4">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <MapPin className="w-8 h-8 text-primary/60" />
                </div>
                <h3 className="text-2xl font-bold mb-2">No places added yet</h3>
                <p className="text-base-content/60 mb-6">
                    Go back to Step 2 to add some places to your trip.
                </p>
            </div>
        );
    }

    return (
        <div className="w-full space-y-8">
            {/* AI Suggestions Panel */}
            {showSuggestions && suggestions && unscheduledItems.length > 0 && (
                <div className="bg-gradient-to-br from-accent/5 to-primary/5 rounded-2xl border border-accent/20 p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                                <Sparkles className="w-5 h-5 text-accent" />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg text-accent">AI Recommendation</h3>
                                <p className="text-sm text-accent/80">Based on your {items.length} places, here&apos;s an optimized route</p>
                            </div>
                        </div>
                        <button
                            onClick={() => setShowSuggestions(false)}
                            className="btn btn-ghost btn-sm"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    <div className="bg-white rounded-xl p-4 mb-4 space-y-3">
                        {suggestions.plan.map(day => (
                            <div key={day.day}>
                                <p className="font-semibold text-accent text-sm mb-1">
                                    Day {day.day}: {day.label}
                                </p>
                                <ul className="ml-4 space-y-1">
                                    {day.places.map(({ item, timeBlock }) => {
                                        const meta = PLACE_META[item.title];
                                        return (
                                            <li key={item.id} className="text-sm text-base-content/70 flex items-center gap-2">
                                                <span className="text-xs">
                                                    {timeBlock === 'MORNING' && <Sun className="w-3.5 h-3.5 text-warning" />}
                                                    {timeBlock === 'AFTERNOON' && <CloudSun className="w-3.5 h-3.5 text-secondary" />}
                                                    {timeBlock === 'EVENING' && <Moon className="w-3.5 h-3.5 text-primary" />}
                                                </span>
                                                <span>{item.title}</span>
                                                {meta?.bestTime === 'Sunset' && timeBlock === 'EVENING' && (
                                                    <span className="text-xs text-warning flex items-center gap-0.5"><Sparkles className="w-3 h-3" /> perfect timing!</span>
                                                )}
                                                {meta?.warning && (
                                                    <span className="text-xs text-warning"><AlertTriangle className="w-3 h-3" /></span>
                                                )}
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        ))}

                        <div className="pt-3 border-t border-base-100 flex justify-between text-sm">
                            <span className="text-base-content/50 flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" /> Est. Budget:</span>
                            <span className="font-semibold text-base-content/70">
                                ${suggestions.budget.low} - ${suggestions.budget.high}
                            </span>
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <button
                            onClick={applySuggestions}
                            disabled={isSaving}
                            className="flex-1 btn btn-primary rounded-xl"
                        >
                            {isSaving ? (
                                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                            ) : (
                                <Zap className="w-4 h-4 mr-2" />
                            )}
                            Apply This Plan
                        </button>
                        <button
                            onClick={() => openChat()}
                            className="flex-1 btn btn-outline btn-primary rounded-xl border-primary bg-primary/5 hover:bg-primary hover:text-white"
                        >
                            <Sparkles className="w-4 h-4 mr-2" />
                            Ask with AI
                        </button>
                    </div>

                    {/* Warnings */}
                    {items.some(i => PLACE_META[i.title]?.warning) && (
                        <div className="mt-4 p-3 bg-warning/10 rounded-lg border border-warning/20">
                            <p className="text-xs text-warning flex items-start gap-2">
                                <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                                <span>
                                    Some places are far from others. Consider separate day trips.
                                </span>
                            </p>
                        </div>
                    )}
                </div>
            )}

            {/* Progress */}
            <div className="flex items-center justify-between bg-white rounded-xl border border-base-200 p-4">
                <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-primary" />
                    <span className="font-medium">
                        {scheduledCount} of {items.length} places scheduled
                    </span>
                </div>
                {scheduledCount === items.length && (
                    <span className="text-success flex items-center gap-1 text-sm font-medium">
                        <Check className="w-4 h-4" /> All set!
                    </span>
                )}
            </div>

            {/* Two Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left: Unscheduled Items */}
                <div className="space-y-4">
                    <h3 className="font-bold text-lg flex items-center justify-between">
                        <span className="flex items-center gap-2">
                            <MapPin className="w-5 h-5 text-primary" />
                            Your Places
                        </span>
                        <span className="text-xs bg-base-200 px-3 py-1 rounded-full font-normal">
                            {unscheduledItems.length} unscheduled
                        </span>
                    </h3>

                    <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
                        {unscheduledItems.length === 0 ? (
                            <div className="p-8 text-center border-2 border-dashed border-base-200 rounded-2xl text-base-content/50">
                                <Check className="w-8 h-8 mx-auto mb-2 text-success" />
                                <p className="font-medium">All places scheduled!</p>
                            </div>
                        ) : (
                            unscheduledItems.map(item => {
                                const meta = PLACE_META[item.title] || { duration: '1-2 hours', cost: '$' };

                                return (
                                    <div
                                        key={item.id}
                                        className={`bg-white p-4 rounded-2xl border-2 transition-all ${meta.warning ? 'border-warning/20' : 'border-base-200'
                                            }`}
                                    >
                                        <div className="flex items-start gap-3">
                                            {/* Image */}
                                            <div className="w-14 h-14 rounded-xl overflow-hidden bg-base-200 flex-shrink-0">
                                                {item.image ? (
                                                    <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center">
                                                        <MapPin className="w-5 h-5 text-base-content/30" />
                                                    </div>
                                                )}
                                            </div>

                                            {/* Info */}
                                            <div className="flex-1 min-w-0">
                                                <p className="font-bold text-sm truncate">{item.title}</p>
                                                <p className="text-xs text-base-content/50 truncate">{item.location}</p>
                                                <div className="flex flex-wrap gap-2 mt-2">
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-base-100 text-base-content/60">
                                                        <Clock className="w-3 h-3 mr-1" /> {meta.duration}
                                                    </span>
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-base-100 text-base-content/60">
                                                        <DollarSign className="w-3 h-3 mr-1" /> {meta.cost}
                                                    </span>
                                                    {meta.bestTime && (
                                                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-accent/10 text-accent">
                                                            <Sparkles className="w-3 h-3 mr-1" /> Best: {meta.bestTime}
                                                        </span>
                                                    )}
                                                </div>
                                                {meta.warning && (
                                                    <p className="text-xs text-warning mt-2 flex items-center gap-1">
                                                        <AlertTriangle className="w-3 h-3" /> {meta.warning}
                                                    </p>
                                                )}
                                            </div>

                                            {/* Schedule Dropdown */}
                                            <select
                                                className="select select-bordered select-sm rounded-xl"
                                                value=""
                                                onChange={(e) => {
                                                    const dayNum = parseInt(e.target.value);
                                                    if (dayNum) handleAssignDay(item, dayNum);
                                                }}
                                            >
                                                <option value="" disabled>Add to...</option>
                                                {Array.from({ length: duration }).map((_, i) => (
                                                    <option key={i + 1} value={i + 1}>Day {i + 1}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* Right: Day Buckets */}
                <div className="space-y-4">
                    <h3 className="font-bold text-lg flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-primary" />
                        Your Itinerary
                    </h3>

                    <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                        {Array.from({ length: duration }).map((_, idx) => {
                            const dayNum = idx + 1;
                            const dayItems = items.filter(i => i.day === dayNum);

                            return (
                                <div key={dayNum} className="bg-white rounded-2xl border border-base-200 overflow-hidden">
                                    <div className="flex items-center justify-between px-4 py-3 border-b border-base-100 bg-base-50/60">
                                        <div className="flex items-center gap-2.5">
                                            <span className="w-7 h-7 rounded-lg bg-primary text-white text-xs font-bold flex items-center justify-center shadow-sm">
                                                {dayNum}
                                            </span>
                                            <h4 className="font-bold text-sm text-base-content">Day {dayNum}</h4>
                                        </div>
                                        <span className="text-[11px] text-base-content/40 font-medium">
                                            {dayItems.length} {dayItems.length === 1 ? 'place' : 'places'}
                                        </span>
                                    </div>
                                    <div className="p-3">
                                        {dayItems.length === 0 ? (
                                            <div className="text-center py-5 text-xs text-base-content/30 border-2 border-dashed border-base-200 rounded-xl">
                                                Use the dropdown on the left to add places
                                            </div>
                                        ) : (
                                            <div className="space-y-1.5">
                                                {dayItems.map((item, idx) => {
                                                    const meta = PLACE_META[item.title];
                                                    return (
                                                        <div
                                                            key={item.id}
                                                            className="bg-base-50 pl-3 pr-1.5 py-2 rounded-lg flex items-center justify-between hover:bg-base-100/80 transition-colors"
                                                        >
                                                            <div className="flex items-center gap-2.5 min-w-0">
                                                                <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-[10px] font-bold flex items-center justify-center flex-shrink-0">
                                                                    {idx + 1}
                                                                </span>
                                                                <div className="min-w-0">
                                                                    <span className="text-sm font-semibold truncate block text-base-content">{item.title}</span>
                                                                    {meta && (
                                                                        <span className="text-[11px] text-base-content/40">
                                                                            {meta.duration} · {meta.cost}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleUnassignDay(item);
                                                                }}
                                                                className="w-7 h-7 rounded-lg flex items-center justify-center text-base-content/30 hover:text-error hover:bg-error/10 transition-colors flex-shrink-0 ml-2"
                                                                title="Remove from this day"
                                                            >
                                                                <X className="w-3.5 h-3.5" />
                                                            </button>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Saving Indicator */}
            {isSaving && (
                <div className="fixed bottom-24 right-4 bg-primary text-primary-content px-4 py-2 rounded-full shadow-lg flex items-center gap-2 text-sm z-50">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saving...
                </div>
            )}
        </div>
    );
}
