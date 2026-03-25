'use client';
import React, { useState, useEffect, useMemo } from 'react';
import { Calendar, X, Loader2, Sparkles, Clock, MapPin, Check, Zap, DollarSign, Sun, CloudSun, Moon, Lock, Unlock, Route, Brain, GripVertical, Map as MapIcon } from 'lucide-react';
import { useTripCartStore } from '../../../store/tripCartStore';
import { TripCartItem } from '../tripCartTypes';
import { updateItineraryItem, getItinerary, optimizeTrip } from '../../../services/trip.service';
import { useChat } from '../../../context/ChatContext';
import {
    DndContext,
    closestCenter,
    closestCorners,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragEndEvent,
    DragStartEvent,
    DragOverlay,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    useSortable,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import dynamic from 'next/dynamic';
import { findPoiByTitle } from '../../../lib/poiLookup';

const TripMap = dynamic(() => import('../TripMap').then(m => m.TripMap), {
    ssr: false,
    loading: () => <div className="h-full w-full bg-base-100 flex items-center justify-center animate-pulse"><span className="loading loading-spinner loading-md text-primary"></span></div>
});

interface BackendItem {
    id: string;
    snapshotTitle?: string;
    snapshotImageUrl?: string;
    snapshotLocation?: string;
    snapshotCategory?: string;
    dayNumber: number;
    timeBlock?: string;
    sortOrder?: number;
    poi?: {
        id: string;
        lat?: number;
        lng?: number;
        durationMin?: number;
        priceLevel?: string;
        bestTime?: string;
        shortDesc?: string;
        images?: string[];
    };
}

// Sortable item component
function SortableItem({ item, isLocked, onToggleLock, onUnassign, meta }: {
    item: TripCartItem & { lat?: number; lng?: number };
    isLocked: boolean;
    onToggleLock: () => void;
    onUnassign: () => void;
    meta: { duration: string; cost: string; bestTime?: string };
}) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
        id: item.id,
        disabled: isLocked,
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.3 : 1,
        touchAction: 'none'
    };

    return (
        <div ref={setNodeRef} style={style}
            className={`pl-2 pr-1.5 py-2 rounded-lg flex items-center justify-between transition-colors group ${isLocked ? 'bg-primary/5 border border-primary/20' : 'bg-base-200/30 hover:bg-base-200/50'}`}>
            <div className="flex items-center gap-2 min-w-0 flex-1">
                {!isLocked && (
                    <button {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing p-1 text-base-content/20 hover:text-base-content/50 touch-none">
                        <GripVertical className="w-3.5 h-3.5" />
                    </button>
                )}
                {isLocked && <div className="w-[26px]" />}
                <div className="min-w-0 flex-1">
                    <span className="text-sm font-semibold truncate block text-base-content">{item.title}</span>
                    <span className="text-[11px] text-base-content/40">
                        {meta.duration} &middot; {meta.cost}
                        {meta.bestTime && <span className="text-accent ml-1">&middot; Best: {meta.bestTime}</span>}
                    </span>
                </div>
            </div>
            <div className="flex items-center gap-1 flex-shrink-0 ml-2">
                <button onClick={(e) => { e.stopPropagation(); onToggleLock(); }}
                    className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${isLocked ? 'text-primary bg-primary/10' : 'text-base-content/20 hover:text-primary hover:bg-primary/10'}`}
                    title={isLocked ? 'Unlock position' : 'Lock position'}>
                    {isLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                </button>
                {!isLocked && (
                    <button onClick={(e) => { e.stopPropagation(); onUnassign(); }}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-base-content/30 hover:text-error hover:bg-error/10 transition-colors"
                        title="Remove from this day">
                        <X className="w-3.5 h-3.5" />
                    </button>
                )}
            </div>
        </div>
    );
}

// Unscheduled item component
function SortableUnscheduledItem({ item, meta }: {
    item: TripCartItem & { image?: string; location?: string };
    meta: { duration: string; cost: string };
}) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
        id: item.id,
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.3 : 1,
        touchAction: 'none'
    };

    return (
        <div ref={setNodeRef} style={style} {...attributes} {...listeners}
            className={`bg-white p-4 rounded-2xl border-2 transition-shadow transition-colors group cursor-grab active:cursor-grabbing shadow-sm ${isDragging ? 'border-primary/40 shadow-xl ring-4 ring-primary/5' : 'border-base-200 hover:border-primary/30'}`}>
            <div className="flex items-start gap-3">
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-base-100 border border-base-100 flex-shrink-0 shadow-inner">
                    {item.image ? (
                        <img src={item.image} alt={item.title} className="w-full h-full object-cover" draggable={false} />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center bg-base-200/50"><MapPin className="w-5 h-5 text-base-content/20" /></div>
                    )}
                </div>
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
                    </div>
                </div>
                <GripVertical className="w-4 h-4 text-base-content/10 group-hover:text-base-content/30" />
            </div>
        </div>
    );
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
    const [isOptimizing, setIsOptimizing] = useState(false);
    const [optimizeResult, setOptimizeResult] = useState<any>(null);
    const [lockedIds, setLockedIds] = useState<Set<string>>(new Set());
    const [showMap, setShowMap] = useState(false);
    const [activeItemId, setActiveItemId] = useState<string | null>(null);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    // Fetch items from backend
    useEffect(() => {
        async function fetchItems() {
            if (!backendItineraryId) { setIsLoading(false); return; }
            setIsLoading(true);
            try {
                const itinerary = await getItinerary(backendItineraryId);
                if (itinerary?.items) setBackendItems(itinerary.items);
            } catch (err: any) {
                console.error('Failed to load itinerary:', err);
                // We do not delete the trip here anymore because "Failed to fetch itinerary" 
                // is thrown on ANY !response.ok and it breaks the creation stream.
            }
            finally { setIsLoading(false); }
        }
        fetchItems();
    }, [backendItineraryId]);

    // Convert to display format with POI metadata, enriching from local data if backend POI is missing
    const items: (TripCartItem & { lat?: number; lng?: number; durationMin?: number; priceLevel?: string; bestTime?: string; sortOrder?: number })[] = backendItems.map(item => {
        // Try backend POI data first, then fall back to local POIS data by title match
        const localPoi = !item.poi ? findPoiByTitle(item.snapshotTitle || undefined) : null;
        const coords = localPoi && 'coordinates' in localPoi && (localPoi as any).coordinates
            ? (localPoi as any).coordinates
            : null;

        return {
            id: item.id,
            backendItemId: item.id,
            type: (item.snapshotCategory === 'experience' ? 'experience' : 'destination') as any,
            title: item.snapshotTitle || 'Untitled',
            location: item.snapshotLocation || 'Sri Lanka',
            image: item.snapshotImageUrl || localPoi?.image || undefined,
            day: item.dayNumber > 0 ? item.dayNumber : undefined,
            time: item.timeBlock || undefined,
            sortOrder: item.sortOrder,
            lat: item.poi?.lat ?? coords?.lat,
            lng: item.poi?.lng ?? coords?.lng,
            durationMin: item.poi?.durationMin ?? (localPoi && 'duration' in localPoi ? undefined : undefined),
            priceLevel: item.poi?.priceLevel ?? (localPoi && 'price' in localPoi ? (localPoi as any).price : undefined),
            bestTime: item.poi?.bestTime ?? (localPoi && 'bestTime' in localPoi ? (localPoi as any).bestTime : undefined),
        };
    });

    const unscheduledItems = items.filter(i => !i.day || i.day === 0);
    const scheduledCount = items.filter(i => i.day && i.day > 0).length;

    const findContainer = (id: string) => {
        if (id === 'unscheduled') return 'unscheduled';
        if (id.startsWith('day-')) return id;
        if (unscheduledItems.some(i => i.id === id)) return 'unscheduled';
        for (let d = 1; d <= duration; d++) {
            const dayItems = items.filter(i => i.day === d);
            if (dayItems.some(i => i.id === id)) return `day-${d}`;
        }
        return null;
    };

    // Build meta from real POI data
    const getItemMeta = (item: typeof items[0]) => {
        const dur = item.durationMin
            ? (item.durationMin >= 120 ? `${Math.round(item.durationMin / 60)} hours` : item.durationMin >= 60 ? '1-2 hours' : `${item.durationMin} min`)
            : '1-2 hours';
        const cost = item.priceLevel || 'Free';
        return { duration: dur, cost, bestTime: item.bestTime };
    };

    // Budget estimation from real data
    const budgetEstimate = useMemo(() => {
        let low = 0, high = 0;
        items.forEach(item => {
            const pl = (item.priceLevel || 'FREE').toUpperCase();
            if (pl === 'HIGH' || pl === '$$$') { low += 40; high += 80; }
            else if (pl === 'MEDIUM' || pl === '$$') { low += 15; high += 30; }
            else if (pl === 'LOW' || pl === '$') { low += 5; high += 15; }
        });
        return { low, high };
    }, [items]);

    // Map markers — include ALL items with coordinates (scheduled get day label, unscheduled get grey)
    const mapMarkers = useMemo(() => {
        const sorted = [...items]
            .filter(i => i.lat && i.lng)
            .sort((a, b) => {
                const dayA = a.day || 0;
                const dayB = b.day || 0;
                if (dayA !== dayB) return dayA - dayB;

                const orderA = a.sortOrder ?? 0;
                const orderB = b.sortOrder ?? 0;
                return orderA - orderB;
            });

        let stopCounter = 0;
        return sorted.map(i => {
            const isScheduled = i.day && i.day > 0;
            if (isScheduled) {
                stopCounter++;
            }
            return {
                lat: i.lat!,
                lng: i.lng!,
                label: i.title,
                day: isScheduled ? i.day : undefined,
                stopNumber: isScheduled ? stopCounter : undefined
            };
        });
    }, [items]);

    // Generate AI suggestions for unscheduled items
    const suggestions = useMemo(() => {
        if (items.length === 0) return null;
        const unscheduled = items.filter(i => !i.day || i.day === 0);
        if (unscheduled.length === 0) return null;

        const byLocation: Record<string, typeof items> = {};
        unscheduled.forEach(item => {
            const loc = item.location || 'Other';
            if (!byLocation[loc]) byLocation[loc] = [];
            byLocation[loc].push(item);
        });

        const plan: Array<{ day: number; label: string; places: Array<{ item: typeof items[0]; timeBlock: string }> }> = [];
        let currentDay = 1;
        const sortedLocations = Object.entries(byLocation).sort((a, b) => b[1].length - a[1].length);
        sortedLocations.forEach(([location, locationItems]) => {
            locationItems.forEach((item) => {
                if (!plan[currentDay - 1]) plan[currentDay - 1] = { day: currentDay, label: location, places: [] };
                const timeBlocks = ['MORNING', 'AFTERNOON', 'EVENING'];
                const timeBlock = timeBlocks[plan[currentDay - 1].places.length % 3];
                plan[currentDay - 1].places.push({ item, timeBlock });
                if (plan[currentDay - 1].places.length >= 3 && currentDay < duration) currentDay++;
            });
        });
        return { plan: plan.filter(d => d.places.length > 0), budget: budgetEstimate };
    }, [items, duration, budgetEstimate]);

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
            const itinerary = await getItinerary(backendItineraryId);
            if (itinerary?.items) setBackendItems(itinerary.items);
            setShowSuggestions(false);
        } catch (err) { console.error('Failed to apply suggestions:', err); }
        finally { setIsSaving(false); }
    };

    // Assign item to day
    const handleAssignDay = async (item: TripCartItem, dayNum: number) => {
        const existingInDay = backendItems.filter(i => i.dayNumber === dayNum && i.id !== item.backendItemId);
        const timeBlocks: Array<'MORNING' | 'AFTERNOON' | 'EVENING'> = ['MORNING', 'AFTERNOON', 'EVENING'];
        const assignedTimeBlock = timeBlocks[Math.min(existingInDay.length, 2)];

        setBackendItems(prev => prev.map(i =>
            i.id === item.backendItemId ? { ...i, dayNumber: dayNum, timeBlock: assignedTimeBlock } : i
        ));

        if (backendItineraryId && item.backendItemId) {
            try {
                await updateItineraryItem(backendItineraryId, item.backendItemId, { dayNumber: dayNum, timeBlock: assignedTimeBlock });
                const itinerary = await getItinerary(backendItineraryId);
                if (itinerary?.items) setBackendItems(itinerary.items);
            } catch (err) {
                console.error('Failed to update item:', err);
                setBackendItems(prev => prev.map(i =>
                    i.id === item.backendItemId ? { ...i, dayNumber: item.day || 0, timeBlock: item.time || 'MORNING' } : i
                ));
            }
        }
    };

    // Unassign item
    const handleUnassignDay = async (item: TripCartItem) => {
        setBackendItems(prev => prev.map(i =>
            i.id === item.backendItemId ? { ...i, dayNumber: 0, timeBlock: 'MORNING' } : i
        ));
        if (backendItineraryId && item.backendItemId) {
            try {
                await updateItineraryItem(backendItineraryId, item.backendItemId, { dayNumber: 0, timeBlock: 'MORNING' });
                const itinerary = await getItinerary(backendItineraryId);
                if (itinerary?.items) setBackendItems(itinerary.items);
            } catch (err) {
                console.error('Failed to unassign:', err);
                setBackendItems(prev => prev.map(i =>
                    i.id === item.backendItemId ? { ...i, dayNumber: item.day || 1, timeBlock: item.time || 'MORNING' } : i
                ));
            }
        }
    };

    const toggleLock = (itemId: string) => {
        setLockedIds(prev => {
            const next = new Set(prev);
            if (next.has(itemId)) next.delete(itemId);
            else next.add(itemId);
            return next;
        });
    };

    const handleOptimize = async () => {
        if (!backendItineraryId) return;
        setIsOptimizing(true);
        setOptimizeResult(null);
        try {
            const result = await optimizeTrip(backendItineraryId, Array.from(lockedIds));
            setOptimizeResult(result);
            const itinerary = await getItinerary(backendItineraryId);
            if (itinerary?.items) setBackendItems(itinerary.items);
        } catch (err) { console.error('Failed to optimize:', err); }
        finally { setIsOptimizing(false); }
    };

    // Drag and drop handlers
    const handleDragStart = (event: DragStartEvent) => {
        setActiveItemId(event.active.id as string);
    };

    const handleDragOver = (event: any) => {
        const { active, over } = event;
        if (!over) return;

        const activeId = active.id;
        const overId = over.id;

        const activeContainer = findContainer(activeId);
        const overContainer = findContainer(overId);

        if (!activeContainer || !overContainer || activeContainer === overContainer) {
            return;
        }

        setBackendItems((prev) => {
            const activeItem = prev.find(i => i.id === activeId);
            if (!activeItem) return prev;

            // Update local state temporarily for visual feedback
            const targetDay = overContainer.startsWith('day-') ? parseInt(overContainer.split('-')[1]) : 0;
            return prev.map(i => i.id === activeId ? { ...i, dayNumber: targetDay } : i);
        });
    };

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;
        setActiveItemId(null);
        if (!active || !over) return;

        const activeId = active.id as string;
        const overId = over.id as string;

        const activeContainer = findContainer(activeId);
        const overContainer = findContainer(overId);

        if (!activeContainer || !overContainer) return;

        // If dropped in a different container OR reordered within same container
        if (activeContainer !== overContainer || active.id !== over.id) {
            const activeItem = items.find(i => i.id === activeId);
            if (!activeItem) return;

            const targetDay = overContainer.startsWith('day-') ? parseInt(overContainer.split('-')[1]) : 0;
            const isReorder = activeContainer === overContainer;

            setIsSaving(true);
            try {
                if (!isReorder || targetDay > 0) {
                    const existingInTarget = backendItems.filter(i => i.dayNumber === targetDay && i.id !== activeItem.backendItemId);
                    const timeBlocks: Array<'MORNING' | 'AFTERNOON' | 'EVENING'> = ['MORNING', 'AFTERNOON', 'EVENING'];
                    
                    // If reordering within same day
                    if (isReorder && targetDay > 0) {
                        const dayItems = items.filter(i => i.day === targetDay);
                        const oldIndex = dayItems.findIndex(i => i.id === activeId);
                        const newIndex = dayItems.findIndex(i => i.id === overId);
                        
                        if (oldIndex !== -1 && newIndex !== -1) {
                            const reordered = arrayMove(dayItems, oldIndex, newIndex);
                            for (let idx = 0; idx < reordered.length; idx++) {
                                const ri = reordered[idx];
                                if (ri.backendItemId && backendItineraryId) {
                                    await updateItineraryItem(backendItineraryId, ri.backendItemId, {
                                        sortOrder: idx,
                                        timeBlock: timeBlocks[Math.min(idx, 2)],
                                    });
                                }
                            }
                        }
                    } else {
                        // Move to different container
                        if (backendItineraryId && activeItem.backendItemId) {
                            await updateItineraryItem(backendItineraryId, activeItem.backendItemId, {
                                dayNumber: targetDay,
                                timeBlock: targetDay === 0 ? 'MORNING' : timeBlocks[Math.min(existingInTarget.length, 2)],
                                sortOrder: existingInTarget.length,
                            });
                        }
                    }
                }

                const itinerary = await getItinerary(backendItineraryId!);
                if (itinerary?.items) setBackendItems(itinerary.items);
            } catch (err) { 
                console.error('Drag operation failed:', err); 
            } finally { 
                setIsSaving(false); 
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
                <p className="text-base-content/60 mb-6">Go back to the Places step to add some places to your trip.</p>
            </div>
        );
    }

    return (
        <div className="w-full space-y-6">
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
                                <p className="text-sm text-accent/80">Based on your {items.length} places</p>
                            </div>
                        </div>
                        <button onClick={() => setShowSuggestions(false)} className="btn btn-ghost btn-sm"><X className="w-4 h-4" /></button>
                    </div>

                    <div className="bg-white rounded-xl p-4 mb-4 space-y-3">
                        {suggestions.plan.map(day => (
                            <div key={day.day}>
                                <p className="font-semibold text-accent text-sm mb-1">Day {day.day}: {day.label}</p>
                                <ul className="ml-4 space-y-1">
                                    {day.places.map(({ item, timeBlock }) => (
                                        <li key={item.id} className="text-sm text-base-content/70 flex items-center gap-2">
                                            <span className="text-xs">
                                                {timeBlock === 'MORNING' && <Sun className="w-3.5 h-3.5 text-warning" />}
                                                {timeBlock === 'AFTERNOON' && <CloudSun className="w-3.5 h-3.5 text-secondary" />}
                                                {timeBlock === 'EVENING' && <Moon className="w-3.5 h-3.5 text-primary" />}
                                            </span>
                                            <span>{item.title}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                        {budgetEstimate.high > 0 && (
                            <div className="pt-3 border-t border-base-100 flex justify-between text-sm">
                                <span className="text-base-content/50 flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" /> Est. Budget:</span>
                                <span className="font-semibold text-base-content/70">${budgetEstimate.low} - ${budgetEstimate.high}</span>
                            </div>
                        )}
                    </div>

                    <div className="flex gap-3">
                        <button onClick={applySuggestions} disabled={isSaving} className="flex-1 btn btn-primary rounded-xl">
                            {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Zap className="w-4 h-4 mr-2" />} Apply This Plan
                        </button>
                        <button onClick={() => openChat()} className="flex-1 btn btn-outline btn-primary rounded-xl border-primary bg-primary/5 hover:bg-primary hover:text-white">
                            <Sparkles className="w-4 h-4 mr-2" /> Ask with AI
                        </button>
                    </div>
                </div>
            )}

            {/* Progress + Controls */}
            <div className="flex items-center justify-between bg-white rounded-xl border border-base-200 p-4 flex-wrap gap-3">
                <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-primary" />
                    <span className="font-medium">{scheduledCount} of {items.length} places scheduled</span>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                    {scheduledCount === items.length && (
                        <span className="text-success flex items-center gap-1 text-sm font-medium"><Check className="w-4 h-4" /> All set!</span>
                    )}
                    <button onClick={() => setShowMap(!showMap)} className="btn btn-outline btn-sm rounded-xl gap-1">
                        <MapIcon className="w-4 h-4" /> {showMap ? 'Hide Map' : 'Show Map'}
                    </button>
                    <button onClick={handleOptimize} disabled={isOptimizing || items.length < 2} className="btn btn-primary btn-sm rounded-xl gap-1">
                        {isOptimizing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Route className="w-4 h-4" />} Optimize Route
                    </button>
                </div>
            </div>

            {/* Map Panel */}
            {showMap && (
                <div className="rounded-2xl border border-base-200 overflow-hidden h-[300px] bg-base-100">
                    {mapMarkers.length > 0 ? (
                        <TripMap markers={mapMarkers} />
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-base-content/40">
                            <MapPin className="w-8 h-8 mb-2 opacity-40" />
                            <p className="text-sm font-medium">No places with location data</p>
                            <p className="text-xs mt-1">Add places with known locations to see the map</p>
                        </div>
                    )}
                </div>
            )}

            {/* Optimize Result */}
            {optimizeResult?.optimization && (
                <div className="bg-gradient-to-br from-success/5 to-accent/5 rounded-2xl border border-success/20 p-5">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-9 h-9 bg-success/10 rounded-xl flex items-center justify-center">
                            <Brain className="w-5 h-5 text-success" />
                        </div>
                        <div>
                            <h3 className="font-bold text-success">Route Optimized!</h3>
                            <p className="text-xs text-success/70">
                                {optimizeResult.optimization.totalDistanceKm?.toFixed(1)} km total
                                {' \u2022 '}
                                {Math.round(optimizeResult.optimization.totalTravelMin || 0)} min travel
                            </p>
                        </div>
                    </div>
                    {optimizeResult.optimization.reasoning?.overall && (
                        <p className="text-sm text-base-content/70 bg-white/60 p-3 rounded-xl">{optimizeResult.optimization.reasoning.overall}</p>
                    )}
                    {optimizeResult.optimization.dayBreakdown?.length > 0 && (
                        <div className="mt-3 space-y-1">
                            {optimizeResult.optimization.dayBreakdown.map((day: any) => (
                                <div key={day.day} className="flex items-center gap-2 text-xs text-base-content/60">
                                    <span className="font-semibold">Day {day.day}:</span>
                                    <span>{day.items?.length || 0} places &bull; {day.totalDistKm?.toFixed(1)} km &bull; ~{day.totalTravelMin || day.totalTimeMin} min travel</span>
                                </div>
                            ))}
                        </div>
                    )}
                    {budgetEstimate.high > 0 && (
                        <div className="mt-3 pt-3 border-t border-success/10 flex items-center gap-2 text-sm">
                            <DollarSign className="w-4 h-4 text-success" />
                            <span className="text-base-content/60">Estimated budget:</span>
                            <span className="font-semibold">${budgetEstimate.low} - ${budgetEstimate.high} per person</span>
                        </div>
                    )}
                </div>
            )}

            <DndContext 
                sensors={sensors} 
                collisionDetection={closestCorners} 
                onDragStart={handleDragStart} 
                onDragOver={handleDragOver}
                onDragEnd={handleDragEnd}
            >
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Left: Unscheduled Items */}
                    <div className="space-y-4">
                        <h3 className="font-bold text-lg flex items-center justify-between">
                            <span className="flex items-center gap-2"><MapPin className="w-5 h-5 text-primary" /> Your Places</span>
                            <span className="text-xs bg-base-200 px-3 py-1 rounded-full font-normal">{unscheduledItems.length} unscheduled</span>
                        </h3>
                        <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
                            <SortableContext id="unscheduled" items={unscheduledItems.map(i => i.id)} strategy={verticalListSortingStrategy}>
                                {unscheduledItems.length === 0 ? (
                                    <div className="p-8 text-center border-2 border-dashed border-base-200 rounded-2xl text-base-content/50">
                                        <Check className="w-8 h-8 mx-auto mb-2 text-success" />
                                        <p className="font-medium">All places scheduled!</p>
                                    </div>
                                ) : (
                                    unscheduledItems.map(item => (
                                        <SortableUnscheduledItem
                                            key={item.id}
                                            item={item}
                                            meta={getItemMeta(item)}
                                        />
                                    ))
                                )}
                            </SortableContext>
                        </div>
                    </div>

                    {/* Right: Day Buckets with drag & drop */}
                    <div className="space-y-4">
                        <h3 className="font-bold text-lg flex items-center gap-2"><Calendar className="w-5 h-5 text-primary" /> Your Itinerary</h3>
                        <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                            {Array.from({ length: duration }).map((_, idx) => {
                                const dayNum = idx + 1;
                                const dayItems = items.filter(i => i.day === dayNum).sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
                                const dayItemIds = dayItems.map(i => i.id);

                                const dayBreakdown = optimizeResult?.optimization?.dayBreakdown?.find((d: any) => d.day === dayNum);

                                return (
                                    <div key={dayNum} className="bg-white rounded-2xl border border-base-200 overflow-hidden">
                                        <div className="flex items-center justify-between px-4 py-3 border-b border-base-100 bg-base-200/20">
                                            <div className="flex items-center gap-2.5">
                                                <span className="w-7 h-7 rounded-lg bg-primary text-white text-xs font-bold flex items-center justify-center shadow-sm">{dayNum}</span>
                                                <h4 className="font-bold text-sm text-base-content">Day {dayNum}</h4>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                {dayBreakdown && (
                                                    <span className="text-[10px] text-base-content/40 flex items-center gap-1">
                                                        <Route className="w-3 h-3" /> {dayBreakdown.totalDistKm?.toFixed(1)} km
                                                    </span>
                                                )}
                                                <span className="text-[11px] text-base-content/40 font-medium">{dayItems.length} {dayItems.length === 1 ? 'place' : 'places'}</span>
                                            </div>
                                        </div>
                                        <div className="p-3">
                                            <SortableContext id={`day-${dayNum}`} items={dayItemIds} strategy={verticalListSortingStrategy}>
                                                <div className={`min-h-[60px] transition-colors rounded-xl ${dayItems.length === 0 ? 'bg-base-200/20' : ''}`}>
                                                    {dayItems.length === 0 ? (
                                                        <div className="text-center py-8 text-xs text-base-content/30 border-2 border-dashed border-base-200 rounded-xl">
                                                            Drag items here
                                                        </div>
                                                    ) : (
                                                        <div className="space-y-1.5">
                                                            {dayItems.map((item) => (
                                                                <SortableItem
                                                                    key={item.id}
                                                                    item={item}
                                                                    isLocked={lockedIds.has(item.backendItemId || item.id)}
                                                                    onToggleLock={() => toggleLock(item.backendItemId || item.id)}
                                                                    onUnassign={() => handleUnassignDay(item)}
                                                                    meta={getItemMeta(item)}
                                                                />
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            </SortableContext>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Drag overlay */}
                <DragOverlay>
                    {activeItemId ? (() => {
                        const item = items.find(i => i.id === activeItemId);
                        if (!item) return null;
                        const isScheduled = item.day && item.day > 0;
                        return (
                            <div className={`p-4 rounded-2xl border-2 border-primary shadow-2xl bg-white ${isScheduled ? 'w-[300px]' : 'w-[350px]'}`}>
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg overflow-hidden bg-base-200 flex-shrink-0">
                                        {item.image && <img src={item.image} alt="" className="w-full h-full object-cover" />}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-bold text-sm truncate">{item.title}</p>
                                        <p className="text-xs text-base-content/50">{isScheduled ? `Moving to Day ${item.day}` : 'Scheduling place'}</p>
                                    </div>
                                </div>
                            </div>
                        );
                    })() : null}
                </DragOverlay>
            </DndContext>

            {isSaving && (
                <div className="fixed bottom-24 right-4 bg-primary text-primary-content px-4 py-2 rounded-full shadow-lg flex items-center gap-2 text-sm z-50">
                    <Loader2 className="w-4 h-4 animate-spin" /> Saving...
                </div>
            )}
        </div>
    );
}
