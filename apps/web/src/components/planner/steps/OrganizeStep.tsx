'use client';
import React, { useState, useEffect, useMemo } from 'react';
import { Calendar, X, Loader2, Sparkles, Clock, MapPin, Check, Zap, DollarSign, Sun, CloudSun, Moon, Lock, Unlock, Route, Brain, GripVertical, Map as MapIcon } from 'lucide-react';
import { useTripCartStore } from '../../../store/tripCartStore';
import { TripCartItem } from '../tripCartTypes';
import { updateItineraryItem, getItinerary, optimizeTrip, deleteItineraryItem, updateItinerary } from '../../../services/trip.service';
import { useChat } from '../../../context/ChatContext';
import {
    DndContext,
    closestCenter,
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

const LEGACY_POI_IMAGE_MAP: Record<string, string> = {
    '/images/pois/galle-fort.jpg': '/images/attractions/Galle_Fort.webp',
    '/images/pois/unawatuna.jpg': '/images/attractions/Unawatuna_Beach.webp',
    '/images/pois/peace-pagoda.jpg': '/images/attractions/peace_pagoda.webp',
    '/images/pois/jungle-beach.jpg': '/images/attractions/jungle_beach.webp',
    '/images/pois/maritime-museum.jpg': '/images/attractions/Maritime_Museum.webp',
    '/images/pois/rumassala.jpg': '/images/attractions/rumathsala.webp',
    '/images/pois/turtle-hatchery.jpg': '/images/attractions/Koggala_Sea_Turtle.webp',
    '/images/pois/galle-lighthouse.jpg': '/images/attractions/galle_lighthouse.webp',
    '/images/pois/moon-bastion.jpg': '/images/attractions/Galle_Fort.webp',
    '/images/pois/hikkaduwa-coral.jpg': '/images/attractions/Coral_Reef.webp',
    '/images/pois/mirissa-whales.jpg': '/images/attractions/Mirissa_beach.webp',
    '/images/pois/mirissa-beach.jpg': '/images/attractions/Mirissa_beach.webp',
    '/images/pois/weligama-surf.jpg': '/images/attractions/Weligama_bay.webp',
    '/images/pois/stilt-fishermen.jpg': '/images/experiences/stilt_fishing.webp',
    '/images/pois/tea-estate.jpg': '/images/attractions/Tea_estate.webp',
    '/images/pois/dambulla.jpg': '/images/attractions/polonaruwa.webp',
    '/images/pois/sigiriya.jpg': '/images/attractions/polonaruwa.webp',
    '/images/pois/sinharaja.jpg': '/images/attractions/rumathsala.webp',
    '/images/pois/kandy-temple.jpg': '/images/placeholder.svg',
    '/images/pois/yala-safari.jpg': '/images/placeholder.svg',
    '/images/pois/galle-food.jpg': '/images/placeholder.svg',
};

function resolvePlannerImagePath(path?: string): string | undefined {
    if (!path) return undefined;
    if (LEGACY_POI_IMAGE_MAP[path]) return LEGACY_POI_IMAGE_MAP[path];
    if (path.startsWith('/images/pois/')) return '/images/placeholder.svg';
    return path;
}

function formatKm(value: unknown): string {
    const n = Number(value);
    return Number.isFinite(n) ? n.toFixed(1) : '0.0';
}

const LOCATION_PRESETS: Record<string, { label: string; lat: number; lng: number }> = {
    KATUNAYAKE_AIRPORT: { label: 'Katunayake Airport (CMB)', lat: 7.1808, lng: 79.8841 },
    COLOMBO: { label: 'Colombo', lat: 6.9271, lng: 79.8612 },
    GALLE: { label: 'Galle', lat: 6.0328, lng: 80.2168 },
    MIRISSA: { label: 'Mirissa', lat: 5.9483, lng: 80.4528 },
    YALA: { label: 'Yala / Tissamaharama', lat: 6.2797, lng: 81.2834 },
    ELLA: { label: 'Ella', lat: 6.8667, lng: 81.0500 },
    KANDY: { label: 'Kandy', lat: 7.2906, lng: 80.6337 },
    DAMBULLA: { label: 'Dambulla', lat: 7.8575, lng: 80.6511 },
    TRINCOMALEE: { label: 'Trincomalee', lat: 8.5874, lng: 81.2152 },
    JAFFNA: { label: 'Jaffna', lat: 9.6615, lng: 80.0255 },
};

const DEFAULT_START_END_KEY = 'KATUNAYAKE_AIRPORT';

function isNear(a: number, b: number, eps = 0.02): boolean {
    return Math.abs(a - b) <= eps;
}

function detectPresetKey(lat?: number, lng?: number): string {
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return DEFAULT_START_END_KEY;
    for (const [key, preset] of Object.entries(LOCATION_PRESETS)) {
        if (isNear(lat!, preset.lat) && isNear(lng!, preset.lng)) {
            return key;
        }
    }
    return 'CUSTOM';
}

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
        opacity: isDragging ? 0.4 : 1,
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

export function OrganizeStep() {
    const { openChat } = useChat();
    const { activeTripId, trips } = useTripCartStore();
    const activeTrip = trips.find(t => t.id === activeTripId);
    const initialDuration = activeTrip?.durationDays || 3;
    const backendItineraryId = activeTrip?.backendItineraryId || activeTrip?.id;

    const [backendItems, setBackendItems] = useState<BackendItem[]>([]);
    const [currentDays, setCurrentDays] = useState(initialDuration);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [showSuggestions, setShowSuggestions] = useState(true);
    const [isOptimizing, setIsOptimizing] = useState(false);
    const [optimizeResult, setOptimizeResult] = useState<any>(null);
    const [optimizeError, setOptimizeError] = useState<string | null>(null);
    const [isDroppingOverflow, setIsDroppingOverflow] = useState(false);
    const [lockedIds, setLockedIds] = useState<Set<string>>(new Set());
    const [showMap, setShowMap] = useState(false);
    const [activeItemId, setActiveItemId] = useState<string | null>(null);
    const [startKey, setStartKey] = useState<string>(DEFAULT_START_END_KEY);
    const [endKey, setEndKey] = useState<string>(DEFAULT_START_END_KEY);
    const [startLat, setStartLat] = useState<number>(LOCATION_PRESETS[DEFAULT_START_END_KEY].lat);
    const [startLng, setStartLng] = useState<number>(LOCATION_PRESETS[DEFAULT_START_END_KEY].lng);
    const [endLat, setEndLat] = useState<number>(LOCATION_PRESETS[DEFAULT_START_END_KEY].lat);
    const [endLng, setEndLng] = useState<number>(LOCATION_PRESETS[DEFAULT_START_END_KEY].lng);
    const [transferDayMaxSightseeing, setTransferDayMaxSightseeing] = useState<1 | 2>(2);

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
                if (typeof itinerary?.daysCount === 'number' && itinerary.daysCount > 0) {
                    setCurrentDays(itinerary.daysCount);
                }
                const prefs = itinerary?.preferencesSnapshot || {};
                const pStartLat = Number(prefs.startLat);
                const pStartLng = Number(prefs.startLng);
                const pEndLat = Number(prefs.endLat);
                const pEndLng = Number(prefs.endLng);
                const pTransferCap = Number(prefs.transferDayMaxSightseeing);

                if (Number.isFinite(pStartLat) && Number.isFinite(pStartLng)) {
                    setStartLat(pStartLat);
                    setStartLng(pStartLng);
                    setStartKey(detectPresetKey(pStartLat, pStartLng));
                }
                if (Number.isFinite(pEndLat) && Number.isFinite(pEndLng)) {
                    setEndLat(pEndLat);
                    setEndLng(pEndLng);
                    setEndKey(detectPresetKey(pEndLat, pEndLng));
                }
                if (pTransferCap === 1 || pTransferCap === 2) {
                    setTransferDayMaxSightseeing(pTransferCap);
                }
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
            image: resolvePlannerImagePath(item.snapshotImageUrl) || resolvePlannerImagePath(localPoi?.image) || undefined,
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
                if (plan[currentDay - 1].places.length >= 3 && currentDay < currentDays) currentDay++;
            });
        });
        return { plan: plan.filter(d => d.places.length > 0), budget: budgetEstimate, unscheduledCount: unscheduled.length };
    }, [items, currentDays, budgetEstimate]);

    // Apply AI suggestions
    const applySuggestions = async () => {
        if (!backendItineraryId) return;
        await handleOptimize(true);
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

    const handleStartPresetChange = (value: string) => {
        setStartKey(value);
        if (value !== 'CUSTOM') {
            setStartLat(LOCATION_PRESETS[value].lat);
            setStartLng(LOCATION_PRESETS[value].lng);
        }
    };

    const handleEndPresetChange = (value: string) => {
        setEndKey(value);
        if (value !== 'CUSTOM') {
            setEndLat(LOCATION_PRESETS[value].lat);
            setEndLng(LOCATION_PRESETS[value].lng);
        }
    };

    const anchorPayload = {
        startLat: Number.isFinite(startLat) ? startLat : LOCATION_PRESETS[DEFAULT_START_END_KEY].lat,
        startLng: Number.isFinite(startLng) ? startLng : LOCATION_PRESETS[DEFAULT_START_END_KEY].lng,
        endLat: Number.isFinite(endLat) ? endLat : LOCATION_PRESETS[DEFAULT_START_END_KEY].lat,
        endLng: Number.isFinite(endLng) ? endLng : LOCATION_PRESETS[DEFAULT_START_END_KEY].lng,
        transferDayMaxSightseeing,
    };

    const handleOptimize = async (fromSuggestions = false) => {
        if (!backendItineraryId) return;
        setIsOptimizing(true);
        setOptimizeResult(null);
        setOptimizeError(null);
        try {
            const result = await optimizeTrip(backendItineraryId, Array.from(lockedIds), anchorPayload);
            setOptimizeResult(result);
            const itinerary = await getItinerary(backendItineraryId);
            if (itinerary?.items) setBackendItems(itinerary.items);
            if (fromSuggestions) {
                setShowSuggestions(false);
            }
        } catch (err: any) {
            console.error('Failed to optimize:', err);
            setOptimizeError(err?.message || 'Optimization failed. Please try again.');
        }
        finally { setIsOptimizing(false); }
    };

    const handleDropOverflowAndReoptimize = async () => {
        if (!backendItineraryId) return;
        const overflow = Array.isArray(optimizeResult?.optimization?.overflow)
            ? optimizeResult.optimization.overflow
            : [];

        if (overflow.length === 0) return;

        setIsDroppingOverflow(true);
        setOptimizeError(null);
        try {
            for (const item of overflow) {
                if (item?.itemId) {
                    await deleteItineraryItem(backendItineraryId, item.itemId);
                }
            }

            const refreshed = await getItinerary(backendItineraryId);
            if (refreshed?.items) {
                setBackendItems(refreshed.items);
            }

            await handleOptimize(false);
        } catch (err: any) {
            console.error('Failed to drop overflow items:', err);
            setOptimizeError(err?.message || 'Failed to drop overflow places. Please try again.');
        } finally {
            setIsDroppingOverflow(false);
        }
    };

    const handleAddDaysAndReoptimize = async () => {
        if (!backendItineraryId) return;

        const recommendation = optimizeResult?.optimization?.overflowRecommendation;
        const suggestedTotalDays = recommendation?.recommendedTotalDays;
        if (!suggestedTotalDays || suggestedTotalDays <= currentDays) return;

        setIsOptimizing(true);
        setOptimizeError(null);
        try {
            await updateItinerary(backendItineraryId, { daysCount: suggestedTotalDays });
            setCurrentDays(suggestedTotalDays);
            await handleOptimize(false);
        } catch (err: any) {
            console.error('Failed to add days and re-optimize:', err);
            setOptimizeError(err?.message || 'Failed to apply additional days. Please try again.');
        } finally {
            setIsOptimizing(false);
        }
    };

    // Drag and drop handlers
    const handleDragStart = (event: DragStartEvent) => {
        setActiveItemId(event.active.id as string);
    };

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;
        setActiveItemId(null);
        if (!active || !over || active.id === over.id) return;

        const activeId = active.id as string;
        const overId = over.id as string;

        const overItem = items.find(i => i.id === overId);
        const activeItem = items.find(i => i.id === activeId);
        if (!overItem || !activeItem) return;

        const targetDay = overItem.day;
        if (!targetDay) return;

        if (activeItem.day === targetDay) {
            // Reorder within same day
            const dayItems = items.filter(i => i.day === targetDay);
            const oldIndex = dayItems.findIndex(i => i.id === activeId);
            const newIndex = dayItems.findIndex(i => i.id === overId);
            if (oldIndex === -1 || newIndex === -1) return;

            const reordered = arrayMove(dayItems, oldIndex, newIndex);
            setIsSaving(true);
            try {
                const timeBlocks: Array<'MORNING' | 'AFTERNOON' | 'EVENING'> = ['MORNING', 'AFTERNOON', 'EVENING'];
                for (let idx = 0; idx < reordered.length; idx++) {
                    const ri = reordered[idx];
                    if (ri.backendItemId && backendItineraryId) {
                        await updateItineraryItem(backendItineraryId, ri.backendItemId, {
                            sortOrder: idx,
                            timeBlock: timeBlocks[Math.min(idx, 2)],
                        });
                    }
                }
                const itinerary = await getItinerary(backendItineraryId!);
                if (itinerary?.items) setBackendItems(itinerary.items);
            } catch (err) { console.error('Reorder failed:', err); }
            finally { setIsSaving(false); }
        } else {
            // Move to different day
            if (backendItineraryId && activeItem.backendItemId) {
                setIsSaving(true);
                try {
                    const existingInTarget = backendItems.filter(i => i.dayNumber === targetDay);
                    const timeBlocks: Array<'MORNING' | 'AFTERNOON' | 'EVENING'> = ['MORNING', 'AFTERNOON', 'EVENING'];
                    await updateItineraryItem(backendItineraryId, activeItem.backendItemId, {
                        dayNumber: targetDay,
                        timeBlock: timeBlocks[Math.min(existingInTarget.length, 2)],
                        sortOrder: existingInTarget.length,
                    });
                    const itinerary = await getItinerary(backendItineraryId);
                    if (itinerary?.items) setBackendItems(itinerary.items);
                } catch (err) { console.error('Move failed:', err); }
                finally { setIsSaving(false); }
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
                                <h3 className="font-bold text-lg text-accent">AI Route Recommendation</h3>
                                <p className="text-sm text-accent/80">Run optimizer on your {items.length} places with travel constraints</p>
                            </div>
                        </div>
                        <button onClick={() => setShowSuggestions(false)} className="btn btn-ghost btn-sm"><X className="w-4 h-4" /></button>
                    </div>

                    <div className="bg-base-100/90 border border-base-300/60 rounded-xl p-4 mb-4 space-y-3">
                        <div>
                            <p className="font-semibold text-accent text-sm mb-1">Feasibility-first optimization</p>
                            <p className="text-sm text-base-content/70">The engine will maximize feasible visits across {currentDays} day(s), respect locks, and unschedule overflow places with clear reasons.</p>
                        </div>
                        {budgetEstimate.high > 0 && (
                            <div className="pt-3 border-t border-base-100 flex justify-between text-sm">
                                <span className="text-base-content/50 flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" /> Est. Budget:</span>
                                <span className="font-semibold text-base-content/70">${budgetEstimate.low} - ${budgetEstimate.high}</span>
                            </div>
                        )}
                        <p className="text-xs text-base-content/60">Unscheduled right now: {suggestions.unscheduledCount}</p>
                    </div>

                    <div className="flex gap-3">
                        <button onClick={applySuggestions} disabled={isSaving} className="flex-1 btn btn-primary rounded-xl">
                            {isOptimizing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Zap className="w-4 h-4 mr-2" />} Run AI Optimization
                        </button>
                        <button onClick={() => openChat()} className="flex-1 btn btn-outline btn-primary rounded-xl border-primary bg-primary/5 hover:bg-primary hover:text-white">
                            <Sparkles className="w-4 h-4 mr-2" /> Ask with AI
                        </button>
                    </div>
                </div>
            )}

            {optimizeError && (
                <div className="bg-error/10 border border-error/30 rounded-xl p-3 text-sm text-error">
                    {optimizeError}
                </div>
            )}

            <div className="bg-base-100 rounded-xl border border-base-300/70 p-4 space-y-3 shadow-sm">
                <p className="text-sm font-semibold text-base-content">Trip anchors (used by optimizer)</p>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                    <div className="space-y-2">
                        <label className="text-xs text-base-content/60">Start point (Day 1)</label>
                        <select className="select select-bordered select-sm rounded-xl w-full" value={startKey} onChange={(e) => handleStartPresetChange(e.target.value)}>
                            {Object.entries(LOCATION_PRESETS).map(([key, preset]) => (
                                <option key={key} value={key}>{preset.label}</option>
                            ))}
                            <option value="CUSTOM">Custom coordinates</option>
                        </select>
                        {startKey === 'CUSTOM' && (
                            <div className="grid grid-cols-2 gap-2">
                                <input type="number" step="0.0001" className="input input-bordered input-sm rounded-xl" value={startLat}
                                    onChange={(e) => setStartLat(Number(e.target.value))} placeholder="Start lat" />
                                <input type="number" step="0.0001" className="input input-bordered input-sm rounded-xl" value={startLng}
                                    onChange={(e) => setStartLng(Number(e.target.value))} placeholder="Start lng" />
                            </div>
                        )}
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs text-base-content/60">End point (final day)</label>
                        <select className="select select-bordered select-sm rounded-xl w-full" value={endKey} onChange={(e) => handleEndPresetChange(e.target.value)}>
                            {Object.entries(LOCATION_PRESETS).map(([key, preset]) => (
                                <option key={key} value={key}>{preset.label}</option>
                            ))}
                            <option value="CUSTOM">Custom coordinates</option>
                        </select>
                        {endKey === 'CUSTOM' && (
                            <div className="grid grid-cols-2 gap-2">
                                <input type="number" step="0.0001" className="input input-bordered input-sm rounded-xl" value={endLat}
                                    onChange={(e) => setEndLat(Number(e.target.value))} placeholder="End lat" />
                                <input type="number" step="0.0001" className="input input-bordered input-sm rounded-xl" value={endLng}
                                    onChange={(e) => setEndLng(Number(e.target.value))} placeholder="End lng" />
                            </div>
                        )}
                    </div>
                </div>
                <div className="pt-1">
                    <label className="text-xs text-base-content/60">Max sightseeing places on long-transfer day only (not daily cap)</label>
                    <select
                        className="select select-bordered select-sm rounded-xl w-full mt-1"
                        value={transferDayMaxSightseeing}
                        onChange={(e) => setTransferDayMaxSightseeing(Number(e.target.value) as 1 | 2)}
                    >
                        <option value={1}>1 place when the day includes a long hop</option>
                        <option value={2}>2 places when the day includes a long hop</option>
                    </select>
                </div>
                <p className="text-xs text-base-content/50">Default is Katunayake Airport for both start and end if you do not change this. Normal nearby days can still have more places based on pace.</p>
            </div>

            {/* Progress + Controls */}
            <div className="flex items-center justify-between bg-base-100 rounded-xl border border-base-300/70 p-4 flex-wrap gap-3 shadow-sm">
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
                    <button onClick={() => handleOptimize(false)} disabled={isOptimizing || items.length < 2} className="btn btn-primary btn-sm rounded-xl gap-1">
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
                <div className="bg-base-100 rounded-2xl border border-base-300 p-5 shadow-sm">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-9 h-9 bg-success/10 rounded-xl flex items-center justify-center">
                            <Brain className="w-5 h-5 text-success" />
                        </div>
                        <div>
                            <h3 className="font-bold text-success">Route Optimized!</h3>
                            <p className="text-xs text-success/70">
                                {formatKm(optimizeResult.optimization.totalDistanceKm)} km total
                                {' \u2022 '}
                                {Math.round(optimizeResult.optimization.totalTravelMin || 0)} min travel
                            </p>
                        </div>
                    </div>
                    <div className="space-y-2">
                        {Array.isArray(optimizeResult.optimization.reasoning?.improvements) && optimizeResult.optimization.reasoning.improvements.length > 0 && (
                            <p className="text-sm text-base-content/75 bg-base-100/80 border border-base-300/50 p-3 rounded-xl">
                                {optimizeResult.optimization.reasoning.improvements[0]}
                            </p>
                        )}
                        {Array.isArray(optimizeResult.optimization.reasoning?.steps) && optimizeResult.optimization.reasoning.steps.length > 0 && (
                            <p className="text-xs text-base-content/60 px-1">{optimizeResult.optimization.reasoning.steps[optimizeResult.optimization.reasoning.steps.length - 1]}</p>
                        )}
                    </div>
                    {optimizeResult.optimization.dayBreakdown?.length > 0 && (
                        <div className="mt-3 space-y-1">
                            {optimizeResult.optimization.dayBreakdown.map((day: any) => (
                                <div key={day.day} className="text-xs text-base-content/60">
                                    <div className="flex items-center gap-2">
                                        <span className="font-semibold">Day {day.day}:</span>
                                        <span>{day.items?.length || 0} places &bull; {formatKm(day.totalDistKm)} km &bull; ~{day.totalTravelMin || day.totalTimeMin} min travel</span>
                                    </div>
                                    {Array.isArray(day.transferNotes) && day.transferNotes.length > 0 && (
                                        <div className="mt-0.5 text-[11px] text-base-content/50">{day.transferNotes[0]}</div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                    {Array.isArray(optimizeResult.optimization.stayRecommendations) && optimizeResult.optimization.stayRecommendations.length > 0 && (
                        <div className="mt-3 rounded-xl border border-sky-200 bg-sky-50 p-3 dark:border-info/30 dark:bg-info/10">
                            <p className="text-sm font-semibold text-sky-900 mb-1 dark:text-info">Where to stay each night</p>
                            <ul className="space-y-1 text-xs text-sky-800 dark:text-info/90">
                                {optimizeResult.optimization.stayRecommendations.map((s: any) => (
                                    <li key={`stay-${s.day}`}>Day {s.day}: Stay in {s.area}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                    {Array.isArray(optimizeResult.optimization.overflow) && optimizeResult.optimization.overflow.length > 0 && (
                        <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3 dark:border-warning/30 dark:bg-warning/10">
                            <p className="text-sm font-semibold text-amber-900 mb-1 dark:text-warning">{optimizeResult.optimization.overflow.length} place(s) not feasible in current days</p>
                            <p className="text-xs text-amber-800 mb-2 dark:text-warning/90">Drop some places or increase days, then optimize again.</p>
                            <ul className="space-y-1 text-xs text-amber-800 dark:text-warning/90">
                                {optimizeResult.optimization.overflow.slice(0, 6).map((o: any) => (
                                    <li key={o.itemId}>• {o.title}</li>
                                ))}
                            </ul>
                            <button
                                onClick={handleDropOverflowAndReoptimize}
                                disabled={isDroppingOverflow || isOptimizing}
                                className="mt-3 btn btn-warning btn-sm rounded-lg"
                            >
                                {isDroppingOverflow ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                                Drop Overflow And Re-Optimize
                            </button>
                            {optimizeResult.optimization.overflowRecommendation?.additionalDaysNeeded > 0 && (
                                <button
                                    onClick={handleAddDaysAndReoptimize}
                                    disabled={isOptimizing || isDroppingOverflow}
                                    className="mt-2 ml-2 btn btn-outline btn-warning btn-sm rounded-lg"
                                >
                                    +{optimizeResult.optimization.overflowRecommendation.additionalDaysNeeded} Day(s) And Re-Optimize All
                                </button>
                            )}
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

            {/* Drag and Drop Layout */}
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Left: Unscheduled Items */}
                    <div className="space-y-4">
                        <h3 className="font-bold text-lg flex items-center justify-between">
                            <span className="flex items-center gap-2"><MapPin className="w-5 h-5 text-primary" /> Your Places</span>
                            <span className="text-xs bg-base-200 px-3 py-1 rounded-full font-normal">{unscheduledItems.length} unscheduled</span>
                        </h3>
                        <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
                            {unscheduledItems.length === 0 ? (
                                <div className="p-8 text-center border-2 border-dashed border-base-200 rounded-2xl text-base-content/50">
                                    <Check className="w-8 h-8 mx-auto mb-2 text-success" />
                                    <p className="font-medium">All places scheduled!</p>
                                </div>
                            ) : (
                                unscheduledItems.map(item => {
                                    const meta = getItemMeta(item);
                                    return (
                                        <div key={item.id} className="bg-base-100 p-4 rounded-2xl border border-base-300/70 transition-all hover:border-primary/40">
                                            <div className="flex items-start gap-3">
                                                <div className="w-14 h-14 rounded-xl overflow-hidden bg-base-200 flex-shrink-0">
                                                    {item.image ? (
                                                        <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center"><MapPin className="w-5 h-5 text-base-content/30" /></div>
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
                                                <select className="select select-bordered select-sm rounded-xl" value=""
                                                    onChange={(e) => { const d = parseInt(e.target.value); if (d) handleAssignDay(item, d); }}>
                                                    <option value="" disabled>Add to...</option>
                                                    {Array.from({ length: currentDays }).map((_, i) => <option key={i + 1} value={i + 1}>Day {i + 1}</option>)}
                                                </select>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>

                    {/* Right: Day Buckets with drag & drop */}
                    <div className="space-y-4">
                        <h3 className="font-bold text-lg flex items-center gap-2"><Calendar className="w-5 h-5 text-primary" /> Your Itinerary</h3>
                        <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                            {Array.from({ length: currentDays }).map((_, idx) => {
                                const dayNum = idx + 1;
                                const dayItems = items.filter(i => i.day === dayNum).sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
                                const dayItemIds = dayItems.map(i => i.id);

                                const dayBreakdown = optimizeResult?.optimization?.dayBreakdown?.find((d: any) => d.day === dayNum);
                                const stayRec = optimizeResult?.optimization?.stayRecommendations?.find((s: any) => s.day === dayNum);
                                const isFinalDay = dayNum === currentDays;
                                const startTransferKm = Number(dayBreakdown?.startTransferKm || 0);
                                const startTransferMin = Number(dayBreakdown?.startTransferMin || 0);
                                const endTransferKm = Number(dayBreakdown?.endTransferKm || 0);
                                const endTransferMin = Number(dayBreakdown?.endTransferMin || 0);
                                const showStartTransfer = dayItems.length > 0 && startTransferMin > 0;
                                const showEndTransfer = isFinalDay && (endTransferMin > 0 || dayItems.length === 0);

                                return (
                                    <div key={dayNum} className="bg-base-100 rounded-2xl border border-base-300/70 overflow-hidden">
                                        <div className="flex items-center justify-between px-4 py-3 border-b border-base-300/60 bg-base-200/50">
                                            <div className="flex items-center gap-2.5">
                                                <span className="w-7 h-7 rounded-lg bg-primary text-white text-xs font-bold flex items-center justify-center shadow-sm">{dayNum}</span>
                                                <h4 className="font-bold text-sm text-base-content">Day {dayNum}</h4>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                {dayBreakdown && (
                                                    <span className="text-[10px] text-base-content/40 flex items-center gap-1">
                                                        <Route className="w-3 h-3" /> {formatKm(dayBreakdown.totalDistKm)} km
                                                    </span>
                                                )}
                                                <span className="text-[11px] text-base-content/40 font-medium">{dayItems.length} {dayItems.length === 1 ? 'place' : 'places'}</span>
                                            </div>
                                        </div>
                                        <div className="p-3">
                                            {stayRec && (
                                                <div className="mb-2 text-[11px] rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-sky-900 dark:border-info/25 dark:bg-info/10 dark:text-info">
                                                    Stay tonight: <span className="font-semibold">{stayRec.area}</span>
                                                </div>
                                            )}
                                            {showStartTransfer && (
                                                <div className="mb-2 text-[11px] rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-blue-900 dark:border-primary/25 dark:bg-primary/10 dark:text-primary-content/90">
                                                    Transfer in: {formatKm(startTransferKm)} km ({Math.round(startTransferMin)} min) from selected start point
                                                </div>
                                            )}
                                            <SortableContext items={dayItemIds} strategy={verticalListSortingStrategy}>
                                                {dayItems.length === 0 ? (
                                                    <div className="text-center py-5 text-xs text-base-content/30 border-2 border-dashed border-base-200 rounded-xl">
                                                        Drag items here or use the dropdown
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
                                            </SortableContext>
                                            {showEndTransfer && (
                                                <div className="mt-2 text-[11px] rounded-lg border border-orange-200 bg-orange-50 px-2.5 py-1.5 text-orange-900 dark:border-secondary/25 dark:bg-secondary/10 dark:text-secondary-content/90">
                                                    {dayItems.length === 0
                                                        ? 'Transfer day / airport buffer day (no sightseeing scheduled)'
                                                        : `Transfer out: ${formatKm(endTransferKm)} km (${Math.round(endTransferMin)} min) to selected end point`}
                                                </div>
                                            )}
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
                        return (
                            <div className="bg-base-100 p-3 rounded-xl border-2 border-primary shadow-lg">
                                <span className="font-semibold text-sm">{item.title}</span>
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
