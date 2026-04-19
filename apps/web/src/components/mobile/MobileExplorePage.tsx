'use client';
import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Search, X, MapPin, Star, Clock, SlidersHorizontal,
    Umbrella, Landmark, TreePine, Compass, ChevronDown, ShieldCheck, Maximize2, Minimize2, ShoppingBag, Check
} from 'lucide-react';
import { ImageWithFallback } from '../common/ImageWithFallback';
import { BotGate } from '../common/BotGate';
import { TripCartDropdown } from '../explore/TripCartDropdown';
import { usePois } from '../../hooks/usePois';
import { REGIONS } from '../../data/regions';
import { CATEGORIES } from '../../data/categories';
import { MobileBottomNav } from './MobileBottomNav';
import { MobilePoweredBy } from './MobilePoweredBy';
import { Chatbot } from '../layout/Navigation';
import { useAuth } from '../../context/AuthContext';
import { useTripCartStore } from '../../store/tripCartStore';
import { addItineraryItem, createItinerary, deleteItineraryItem, getUserItineraries } from '../../services/trip.service';
import type { CartItemType } from '../planner/tripCartTypes';

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
    Umbrella: Umbrella,
    Landmark: Landmark,
    TreePine: TreePine,
    Compass: Compass,
};

const mapCategoryToType = (category?: string): CartItemType => {
    if (category === 'food') return 'food';
    if (category === 'stay') return 'accommodation';
    if (category === 'experience') return 'experience';
    return 'destination';
};

interface PendingItem {
    id: string;
    title: string;
    category?: string;
    image?: string;
    location?: string;
    region?: string;
    price?: string;
    duration?: string;
    rating?: number;
    coordinates?: { lat: number; lng: number };
    shortDescription?: string;
}

const fadeInUp = {
    initial: { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-40px' as any },
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] },
};

const mapDockMotion = {
    initial: { opacity: 0, y: 14, scale: 0.972 },
    animate: { opacity: 1, y: 0, scale: 1 },
    transition: { type: 'tween' as const, ease: [0.22, 1, 0.36, 1], duration: 0.7 },
};

const mapFloatingMotion = {
    initial: { opacity: 0, y: 6, filter: 'blur(5px)' },
    animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
    exit: { opacity: 0, y: -4, filter: 'blur(6px)' },
    transition: { type: 'tween' as const, ease: [0.22, 1, 0.36, 1], duration: 0.42 },
};

const InteractiveMap = dynamic(() => import('../explore/Map').then(mod => mod.ExploreMap), {
    ssr: false,
    loading: () => (
        <div className="w-full h-full bg-base-200 animate-pulse rounded-2xl flex items-center justify-center text-xs text-base-content/40">
            Loading map...
        </div>
    ),
});

export const MobileExplorePage = () => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { user, loading, logout } = useAuth();

    const [selectedRegion, setSelectedRegion] = useState<string | null>(searchParams.get('region') || null);
    const [selectedCategory, setSelectedCategory] = useState<string | null>(searchParams.get('category') || null);
    const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
    const [highlightedPoiId, setHighlightedPoiId] = useState<string | null>(null);
    const [mapHeight, setMapHeight] = useState(320);
    const [isMapDocked, setIsMapDocked] = useState(false);
    const [isMapExpandOverride, setIsMapExpandOverride] = useState(false);
    const [showSelectTripPrompt, setShowSelectTripPrompt] = useState(false);
    const [pendingItem, setPendingItem] = useState<PendingItem | null>(null);
    const [dontAskAgain, setDontAskAgain] = useState(false);
    const [isAutoCreating, setIsAutoCreating] = useState(false);
    const mapDockStateRef = useRef(false);
    const profileMenuRef = useRef<HTMLDivElement | null>(null);
    const mapSectionRef = useRef<HTMLElement | null>(null);
    const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});
    const mapResizeRef = useRef({ dragging: false, startY: 0, startHeight: 320, currentHeight: 320 });
    const tripCartRef = useRef<any>(null);

    const { pois, loading: poisLoading } = usePois();
    const { activeTripId, trips, createTrip, addItem, removeItem, setActiveTrip } = useTripCartStore();

    const activeTrip = useMemo(
        () => trips.find((trip) => trip.id === activeTripId) || null,
        [trips, activeTripId],
    );

    const activeTripItemIds = useMemo(
        () => new Set((activeTrip?.items || []).map((item) => item.poiId || item.id)),
        [activeTrip],
    );

    const activeTripItemIdByPoiId = useMemo(() => {
        const map = new Map<string, string>();
        for (const item of activeTrip?.items || []) {
            if (item.poiId) map.set(String(item.poiId), String(item.id));
            map.set(String(item.id), String(item.id));
        }
        return map;
    }, [activeTrip]);

    const normalizeDistrictName = useCallback((value: string | null | undefined) => {
        return String(value || '').replace(/\s+District$/i, '').trim().toLowerCase();
    }, []);

    useEffect(() => {
        if (!isProfileMenuOpen) return;

        const handleOutsidePointer = (event: MouseEvent | TouchEvent) => {
            const target = event.target as Node;
            if (profileMenuRef.current && !profileMenuRef.current.contains(target)) {
                setIsProfileMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', handleOutsidePointer);
        document.addEventListener('touchstart', handleOutsidePointer);

        return () => {
            document.removeEventListener('mousedown', handleOutsidePointer);
            document.removeEventListener('touchstart', handleOutsidePointer);
        };
    }, [isProfileMenuOpen]);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        const minHeight = 220;
        const getMaxHeight = () => Math.max(300, Math.floor(window.innerHeight * 0.75));
        const defaultHeight = Math.max(minHeight, Math.min(getMaxHeight(), Math.floor(window.innerHeight * 0.42)));

        const saved = window.localStorage.getItem('mobileExploreMapHeight');
        const parsed = saved ? Number(saved) : NaN;
        const initial = Number.isFinite(parsed)
            ? Math.max(minHeight, Math.min(getMaxHeight(), parsed))
            : defaultHeight;

        setMapHeight(initial);

        const handleResize = () => {
            setMapHeight((prev) => Math.max(minHeight, Math.min(getMaxHeight(), prev)));
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const startMapResize = (event: React.PointerEvent<HTMLButtonElement>) => {
        if (typeof window === 'undefined') return;
        event.preventDefault();

        mapResizeRef.current = {
            dragging: true,
            startY: event.clientY,
            startHeight: mapHeight,
            currentHeight: mapHeight,
        };

        const minHeight = 220;
        const getMaxHeight = () => Math.max(300, Math.floor(window.innerHeight * 0.75));

        const onPointerMove = (moveEvent: PointerEvent) => {
            if (!mapResizeRef.current.dragging) return;
            const delta = moveEvent.clientY - mapResizeRef.current.startY;
            const nextHeight = Math.max(
                minHeight,
                Math.min(getMaxHeight(), mapResizeRef.current.startHeight + delta),
            );
            mapResizeRef.current.currentHeight = nextHeight;
            setMapHeight(nextHeight);
        };

        const onPointerUp = () => {
            mapResizeRef.current.dragging = false;
            window.localStorage.setItem('mobileExploreMapHeight', String(mapResizeRef.current.currentHeight));
            window.removeEventListener('pointermove', onPointerMove);
            window.removeEventListener('pointerup', onPointerUp);
        };

        window.addEventListener('pointermove', onPointerMove);
        window.addEventListener('pointerup', onPointerUp);
    };

    useEffect(() => {
        if (typeof window === 'undefined') return;
        window.localStorage.setItem('mobileExploreMapHeight', String(mapHeight));
    }, [mapHeight]);

    const filteredContent = useMemo(() => {
        // Exclude non-visitable categories (cuisine, culture, event belong to Discover page)
        const EXCLUDED_CATEGORIES = ['cuisine', 'culture', 'event'];
        return pois.filter(item => {
            if (EXCLUDED_CATEGORIES.includes(item.category)) return false;

            let matchRegion = true;
            if (selectedRegion) {
                const regionMetadata = REGIONS.find(r => r.id === selectedRegion);
                if (regionMetadata) {
                    const loc = (item.location || '').toLowerCase();
                    const regName = regionMetadata.name.toLowerCase();
                    const subRegs = regionMetadata.subRegions.map(s => s.toLowerCase());
                    const itemRegion = (item.region || '').toLowerCase();
                    matchRegion = loc.includes(regName) || subRegs.some(s => loc.includes(s)) || itemRegion.includes(regName);
                }
            }

            let matchCategory = true;
            if (selectedCategory) {
                const catLower = selectedCategory.toLowerCase();
                if (catLower === 'beaches') {
                    matchCategory = item.tags?.some(t => t.toLowerCase().includes('beach') || t.toLowerCase().includes('ocean') || t.toLowerCase().includes('swimming')) || false;
                } else if (catLower === 'heritage') {
                    matchCategory = item.category === 'heritage';
                } else if (catLower === 'nature') {
                    matchCategory = item.category === 'nature' && !item.tags?.some(t => t.toLowerCase() === 'beach');
                } else if (catLower === 'experience') {
                    matchCategory = item.category === 'experience';
                } else {
                    matchCategory = item.category === catLower;
                }
            }

            let matchDistrict = true;
            if (selectedDistrict) {
                const districtNormalized = normalizeDistrictName(selectedDistrict);
                const itemDistrictNormalized = normalizeDistrictName(item.district);
                matchDistrict = itemDistrictNormalized === districtNormalized;
            }

            const matchSearch =
                (item.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                (item.shortDescription || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                (item.tags || []).some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

            return matchRegion && matchCategory && matchDistrict && matchSearch;
        });
    }, [pois, selectedRegion, selectedCategory, selectedDistrict, searchQuery]);

    const hasFilters = selectedRegion || selectedCategory || selectedDistrict;

    const mapPois = useMemo(
        () => pois
            .filter((item: any) => item?.coordinates?.lat && item?.coordinates?.lng)
            .map((item: any) => ({
                ...item,
                id: String(item.id),
                isAdded: activeTripItemIds.has(item.id),
            })),
        [pois, activeTripItemIds]
    );

    const mapPoiIdSet = useMemo(
        () => new Set(mapPois.map((poi: any) => String(poi.id))),
        [mapPois],
    );

    useEffect(() => {
        if (!mapPois.length) {
            setIsMapDocked(false);
            setIsMapExpandOverride(false);
            return;
        }

        const updateDockedState = () => {
            const rect = mapSectionRef.current?.getBoundingClientRect();
            if (!rect) return;

            // Keep docking logic aligned with the current sticky top offset.
            const stickyTop = mapSectionRef.current
                ? Number.parseFloat(window.getComputedStyle(mapSectionRef.current).top || '0')
                : 0;
            const dockThreshold = stickyTop + 2;
            const undockThreshold = stickyTop + 24;
            const shouldDock = mapDockStateRef.current
                ? rect.top <= undockThreshold
                : rect.top <= dockThreshold;

            // If map is no longer sticky, re-enable auto docking behavior.
            if (!shouldDock) {
                setIsMapExpandOverride(false);
            }

            const nextDocked = shouldDock && !isMapExpandOverride;
            mapDockStateRef.current = nextDocked;
            setIsMapDocked((prev) => (prev === nextDocked ? prev : nextDocked));
        };

        updateDockedState();
        window.addEventListener('scroll', updateDockedState, { passive: true });
        window.addEventListener('resize', updateDockedState);

        return () => {
            window.removeEventListener('scroll', updateDockedState);
            window.removeEventListener('resize', updateDockedState);
        };
    }, [mapPois.length, isMapExpandOverride]);

    const handleExpandDockedMap = () => {
        setIsMapExpandOverride(true);
        setIsMapDocked(false);
    };

    const handleMinimizeExpandedMap = () => {
        setIsMapExpandOverride(false);
        setIsMapDocked(true);
    };

    const clearFilters = () => {
        setSelectedRegion(null);
        setSelectedCategory(null);
        setSelectedDistrict(null);
        setSearchQuery('');
    };

    const toggleRegion = (id: string) => setSelectedRegion(selectedRegion === id ? null : id);
    const toggleCategory = (id: string) => setSelectedCategory(selectedCategory === id ? null : id);

    useEffect(() => {
        if (!filteredContent.length || !mapPois.length) {
            setHighlightedPoiId(null);
            return;
        }

        let rafId: number | null = null;

        const updateHighlightedByMapBoundary = () => {
            rafId = null;

            const mapRect = mapSectionRef.current?.getBoundingClientRect();
            if (!mapRect) return;

            const triggerY = mapRect.bottom - 24;
            let candidateNextId: string | null = null;
            let fallbackLastVisibleId: string | null = null;

            for (const item of filteredContent as any[]) {
                const itemId = String(item.id);
                if (!mapPoiIdSet.has(itemId)) continue;

                const el = cardRefs.current[itemId];
                if (!el) continue;

                const rect = el.getBoundingClientRect();
                const isInViewport = rect.bottom > 0 && rect.top < window.innerHeight;
                if (!isInViewport) continue;

                fallbackLastVisibleId = itemId;

                if (rect.top >= triggerY) {
                    candidateNextId = itemId;
                    break;
                }
            }

            const nextHighlighted = candidateNextId || fallbackLastVisibleId || null;
            setHighlightedPoiId((prev) => (prev === nextHighlighted ? prev : nextHighlighted));
        };

        const scheduleUpdate = () => {
            if (rafId !== null) return;
            rafId = requestAnimationFrame(updateHighlightedByMapBoundary);
        };

        scheduleUpdate();
        window.addEventListener('scroll', scheduleUpdate, { passive: true });
        window.addEventListener('resize', scheduleUpdate);

        return () => {
            window.removeEventListener('scroll', scheduleUpdate);
            window.removeEventListener('resize', scheduleUpdate);
            if (rafId !== null) {
                cancelAnimationFrame(rafId);
            }
        };
    }, [filteredContent, mapPois.length, mapPoiIdSet]);

    const handleOpenDetail = (poiId: string) => {
        router.push(`/explore/${poiId}`);
    };

    const handleSelectTripAndAdd = () => {
        setShowSelectTripPrompt(false);
        if (dontAskAgain && typeof window !== 'undefined') {
            localStorage.setItem('autoCreateTrip', 'true');
        }
        // Redirect to trip selection page
        router.push('/itinerary');
    };

    const autoCreateTripAndAdd = async (item: PendingItem) => {
        setIsAutoCreating(true);
        try {
            const newItin = await createItinerary({
                regionSlug: 'galle',
                title: 'My Trip',
                daysCount: 3,
                preferencesSnapshot: { travelStyle: 'SOLO' },
            });

            const targetTripId = createTrip('My Trip', 3, 2, ['relaxed'], newItin.id);
            setActiveTrip(newItin.id);

            const createdItem = await addItineraryItem(targetTripId, {
                dayNumber: 0,
                timeBlock: 'MORNING',
                poiId: item.id,
                notes: item.title,
                snapshotTitle: item.title,
                snapshotImageUrl: item.image,
                snapshotLocation: item.location || item.region || 'Sri Lanka',
                snapshotCategory: item.category,
                snapshotLat: item.coordinates?.lat,
                snapshotLng: item.coordinates?.lng,
            });

            addItem({
                id: createdItem.id,
                poiId: item.id,
                type: mapCategoryToType(item.category),
                title: item.title,
                location: item.location || item.region || 'Sri Lanka',
                image: item.image,
                rating: item.rating,
                price: item.price,
                duration: item.duration,
                latitude: item.coordinates?.lat,
                longitude: item.coordinates?.lng,
                category: item.category,
            }, targetTripId);
        } finally {
            setIsAutoCreating(false);
            setShowSelectTripPrompt(false);
            setPendingItem(null);
        }
    };

    const handleCreateAndAdd = async () => {
        if (dontAskAgain && typeof window !== 'undefined') {
            localStorage.setItem('autoCreateTrip', 'true');
        }
        if (pendingItem) {
            await autoCreateTripAndAdd(pendingItem);
        }
    };

    const handleAddToTrip = async (poiId: string) => {
        const item = filteredContent.find((entry: any) => entry.id === poiId);
        if (!item) return;

        if (!user) {
            if (typeof window !== 'undefined') {
                sessionStorage.setItem('redirectAfterLogin', window.location.pathname);
            }
            router.push('/login');
            return;
        }

        // If already has a trip, just add to it
        if (activeTripId) {
            try {
                const createdItem = await addItineraryItem(activeTripId, {
                    dayNumber: 0,
                    timeBlock: 'MORNING',
                    poiId: item.id,
                    notes: item.title,
                    snapshotTitle: item.title,
                    snapshotImageUrl: item.image,
                    snapshotLocation: item.location || item.region || 'Sri Lanka',
                    snapshotCategory: item.category,
                    snapshotLat: item.coordinates?.lat,
                    snapshotLng: item.coordinates?.lng,
                });

                addItem({
                    id: createdItem.id,
                    poiId: item.id,
                    type: mapCategoryToType(item.category),
                    title: item.title,
                    location: item.location || item.region || 'Sri Lanka',
                    image: item.image,
                    rating: item.rating,
                    price: item.price,
                    duration: item.duration,
                    latitude: item.coordinates?.lat,
                    longitude: item.coordinates?.lng,
                    category: item.category,
                }, activeTripId);
                return;
            } catch (err: any) {
                const errorMsg = String(err.message || 'Failed to add item');
                if (errorMsg.toLowerCase().includes('not found')) {
                    setActiveTrip(null);
                    setPendingItem(item);
                    setShowSelectTripPrompt(true);
                }
                return;
            }

        }

        // Load "don't ask again" preference from localStorage
        if (typeof window !== 'undefined') {
            const pref = localStorage.getItem('autoCreateTrip');
            setDontAskAgain(pref === 'true');
        }

        // Show trip selection prompt
        setPendingItem(item);
        setShowSelectTripPrompt(true);
    };

    const handleToggleTripItem = async (poiId: string) => {
        if (activeTripItemIds.has(poiId)) {
            const tripItemId = activeTripItemIdByPoiId.get(poiId);
            if (activeTripId && tripItemId) {
                if (user) {
                    try {
                        await deleteItineraryItem(activeTripId, tripItemId);
                    } catch (err: any) {
                        const errorMsg = String(err.message || 'Failed to remove item');
                        if (errorMsg.toLowerCase().includes('record not found')) {
                            try {
                                const userItins = await getUserItineraries();
                                const backendItin = Array.isArray(userItins)
                                    ? userItins.find((itin: any) => itin.id === activeTripId)
                                    : null;
                                const backendMatch = backendItin?.items?.find((backendItem: any) => backendItem.poiId === poiId);
                                if (backendMatch?.id) {
                                    await deleteItineraryItem(activeTripId, backendMatch.id);
                                }
                            } catch {
                                return;
                            }
                        } else {
                            return;
                        }
                    }
                }
                removeItem(tripItemId, activeTripId);
            }
            return;
        }
        await handleAddToTrip(poiId);
    };

    return (
        <BotGate>
            <div className="mobile-explore-shell min-h-screen bg-base-200/35 pb-28 font-sans">
                {/* Select Trip Prompt */}
                {showSelectTripPrompt && pendingItem && (
                    <div className="fixed inset-0 bg-black/50 z-[200] flex items-center justify-center p-4" onClick={() => setShowSelectTripPrompt(false)}>
                        <div
                            className="bg-base-100 rounded-2xl shadow-2xl max-w-sm w-full p-5 sm:p-6 animate-in fade-in zoom-in-95 duration-200"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                                    <ShoppingBag className="w-5 h-5 text-primary" />
                                </div>
                                <div className="min-w-0">
                                    <h3 className="font-bold text-base sm:text-lg">Select a Trip First</h3>
                                    <p className="text-xs sm:text-sm text-base-content/60 line-clamp-2">Choose which trip to add &quot;{pendingItem.title}&quot; to</p>
                                </div>
                            </div>

                            <div className="flex flex-col gap-3 mb-4">
                                <button
                                    onClick={handleSelectTripAndAdd}
                                    className="btn btn-primary w-full rounded-xl text-sm"
                                >
                                    Select Trip
                                </button>
                                <button
                                    onClick={handleCreateAndAdd}
                                    disabled={isAutoCreating}
                                    className="btn btn-outline btn-primary w-full rounded-xl text-sm"
                                >
                                    {isAutoCreating ? (
                                        <span className="loading loading-spinner loading-sm"></span>
                                    ) : (
                                        'Quick Create'
                                    )}
                                </button>
                            </div>

                            <label className="flex items-center gap-2 cursor-pointer justify-center text-xs sm:text-sm text-base-content/70">
                                <input
                                    type="checkbox"
                                    className="checkbox checkbox-primary checkbox-sm"
                                    checked={dontAskAgain}
                                    onChange={(e) => setDontAskAgain(e.target.checked)}
                                />
                                <span>Don&apos;t ask again</span>
                            </label>

                            <p className="text-xs text-base-content/40 text-center mt-2">
                                &quot;Quick Create&quot; will create &quot;My Trip&quot; and add this destination
                            </p>
                        </div>
                    </div>
                )}

                {/* ─── Frosted App Bar ─── */}
                <div className="mobile-explore-header sticky top-0 z-[130] bg-base-100/80 backdrop-blur-3xl border-b border-base-300/40">
                    <div className="px-5 pt-4 pb-3">
                        <div className="flex items-center justify-between mb-3">
                            <Link href="/" className="navbar-brand-logo relative block h-10 w-[112px] min-[390px]:w-[132px] cursor-pointer flex-shrink-0">
                                <Image
                                    src="/images/logo1.webp"
                                    alt="Piyoway"
                                    fill
                                    className="navbar-logo-light object-contain object-left"
                                    priority
                                    unoptimized
                                />
                                <Image
                                    src="/images/logo2.webp"
                                    alt="Piyoway"
                                    fill
                                    className="navbar-logo-dark object-contain object-left"
                                    priority
                                    unoptimized
                                />
                            </Link>
                            <div className="flex items-center gap-1.5 min-w-0">
                                <TripCartDropdown ref={tripCartRef} />
                                <Link
                                    href="/essentials"
                                    className="w-9 h-9 rounded-xl bg-base-100/85 backdrop-blur flex items-center justify-center text-base-content/70 hover:text-primary transition-colors shadow-sm border border-base-300/70"
                                >
                                    <ShieldCheck className="w-[18px] h-[18px]" />
                                </Link>
                                {!loading && user ? (
                                    <div className="relative" ref={profileMenuRef}>
                                        <button
                                            type="button"
                                            onClick={() => setIsProfileMenuOpen((prev) => !prev)}
                                            className="flex items-center gap-1.5 rounded-xl bg-base-100/85 backdrop-blur border border-base-300/70 px-2 py-1.5 shadow-sm"
                                        >
                                            <span className="w-6 h-6 rounded-full bg-primary text-white text-[11px] font-bold flex items-center justify-center overflow-hidden">
                                                {user.avatarUrl ? (
                                                    <Image src={user.avatarUrl} alt="User avatar" width={24} height={24} className="h-full w-full object-cover" />
                                                ) : (
                                                    user.email.charAt(0).toUpperCase()
                                                )}
                                            </span>
                                            <span className="hidden min-[390px]:inline text-xs font-bold text-base-content/80 max-w-[64px] truncate">
                                                {user.email.split('@')[0]}
                                            </span>
                                        </button>
                                        {isProfileMenuOpen && (
                                            <ul className="absolute right-0 z-[70] mt-3 w-52 rounded-box border border-base-200 bg-base-100 p-2 text-base-content shadow-lg">
                                                <li>
                                                    <Link href="/profile" className="block rounded-lg px-3 py-2 text-sm" onClick={() => setIsProfileMenuOpen(false)}>My Profile</Link>
                                                </li>
                                                <li>
                                                    <Link href="/itinerary" className="block rounded-lg px-3 py-2 text-sm" onClick={() => setIsProfileMenuOpen(false)}>My Trips</Link>
                                                </li>
                                                {(user.role === 'ADMIN' || user.role === 'SUPERADMIN') && (
                                                    <li>
                                                        <Link href="/admin" className="block rounded-lg px-3 py-2 text-sm" onClick={() => setIsProfileMenuOpen(false)}>Admin Dashboard</Link>
                                                    </li>
                                                )}
                                                <div className="my-1 h-px bg-base-200" />
                                                <li>
                                                    <button
                                                        onClick={() => {
                                                            setIsProfileMenuOpen(false);
                                                            logout();
                                                        }}
                                                        className="w-full rounded-lg px-3 py-2 text-left text-sm text-error"
                                                    >
                                                        Sign Out
                                                    </button>
                                                </li>
                                            </ul>
                                        )}
                                    </div>
                                ) : !loading ? (
                                    <Link
                                        href="/login"
                                        className="flex items-center gap-1.5 rounded-xl bg-primary text-white px-2.5 py-1.5 text-[11px] font-bold leading-tight shadow-sm shadow-primary/25"
                                    >
                                        Sign In
                                    </Link>
                                ) : null}
                            </div>
                        </div>

                        {/* Search */}
                        <div className="flex items-center gap-2.5">
                            <div className="relative flex-1">
                                <input
                                    type="text"
                                    placeholder="Search destinations, attractions..."
                                    className="w-full pl-10 pr-9 py-2.5 rounded-2xl border border-base-300/70 bg-base-100/85 backdrop-blur text-sm text-base-content focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all shadow-sm"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40 w-4 h-4" />
                                {searchQuery && (
                                    <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-base-content/40">
                                        <X className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                            <button
                                onClick={() => setShowFilters(!showFilters)}
                                className={`w-10 h-10 rounded-2xl flex items-center justify-center border transition-colors ${showFilters ? 'bg-primary text-white border-primary shadow-md shadow-primary/20' : 'bg-base-100/85 backdrop-blur text-base-content/70 border-base-300/70 shadow-sm'}`}
                                aria-label="Toggle filters"
                            >
                                <SlidersHorizontal className="w-[18px] h-[18px]" />
                            </button>
                            {hasFilters && (
                                <button
                                    onClick={clearFilters}
                                    className="h-10 rounded-2xl border border-error/20 bg-error/5 text-error px-3 text-xs font-bold shrink-0"
                                    aria-label="Clear filters"
                                >
                                    Clear
                                </button>
                            )}
                        </div>

                        {/* Expandable Filters */}
                        <AnimatePresence>
                            {showFilters && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.25 }}
                                    className="overflow-hidden"
                                >
                                    <div className="pt-3 space-y-3">
                                        {/* Regions */}
                                        <div>
                                            <p className="text-[10px] font-bold text-base-content/40 uppercase tracking-widest mb-2">Regions</p>
                                            <div className="flex flex-wrap gap-2">
                                                {REGIONS.map(r => (
                                                    <button
                                                        key={r.id}
                                                        onClick={() => toggleRegion(r.id)}
                                                        className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${selectedRegion === r.id
                                                            ? 'bg-primary text-white border-primary shadow-md shadow-primary/20'
                                                            : 'bg-base-100 text-base-content/75 border-base-300/60'
                                                            }`}
                                                    >
                                                        {r.name}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                        {/* Categories */}
                                        <div>
                                            <p className="text-[10px] font-bold text-base-content/40 uppercase tracking-widest mb-2">Categories</p>
                                            <div className="flex flex-wrap gap-2">
                                                {CATEGORIES.map(c => {
                                                    const IconComp = CATEGORY_ICONS[c.icon] || Compass;
                                                    return (
                                                        <button
                                                            key={c.id}
                                                            onClick={() => toggleCategory(c.id)}
                                                            className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all flex items-center gap-1.5 ${selectedCategory === c.id
                                                                ? 'bg-secondary text-white border-secondary shadow-md shadow-secondary/20'
                                                                : 'bg-base-100 text-base-content/75 border-base-300/60'
                                                                }`}
                                                        >
                                                            <IconComp className="w-3.5 h-3.5" />
                                                            {c.name}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                    <div className="mobile-explore-divider h-[1px] bg-gradient-to-r from-transparent via-base-content/[0.1] to-transparent" />
                </div>

                <main className="px-5 py-5">
                    {/* Region Quick Scroll (always visible) */}
                    {!showFilters && (
                        <div className="flex overflow-x-auto snap-x gap-2 pb-4 pr-1 scrollbar-hide">
                            {REGIONS.map(r => (
                                <button
                                    key={r.id}
                                    onClick={() => toggleRegion(r.id)}
                                    className={`snap-start shrink-0 px-3.5 py-2 rounded-2xl text-xs font-bold border transition-all ${selectedRegion === r.id
                                        ? 'bg-primary text-white border-primary shadow-md shadow-primary/20'
                                        : 'bg-base-100 text-base-content/75 border-base-300/60'
                                        }`}
                                >
                                    {r.name}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Results Count */}
                    <div className="flex items-center justify-between mb-4">
                        <p className="text-xs font-bold text-base-content/40">
                            {filteredContent.length} {filteredContent.length === 1 ? 'destination' : 'destinations'} found
                        </p>
                        {hasFilters && (
                            <div className="flex items-center gap-1.5">
                                {selectedRegion && (
                                    <span className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full flex items-center gap-1">
                                        {REGIONS.find(r => r.id === selectedRegion)?.name}
                                        <X className="w-3 h-3 cursor-pointer" onClick={() => setSelectedRegion(null)} />
                                    </span>
                                )}
                                {selectedCategory && (
                                    <span className="text-[10px] font-bold text-secondary bg-secondary/10 px-2 py-0.5 rounded-full flex items-center gap-1">
                                        {CATEGORIES.find(c => c.id === selectedCategory)?.name}
                                        <X className="w-3 h-3 cursor-pointer" onClick={() => setSelectedCategory(null)} />
                                    </span>
                                )}
                            </div>
                        )}
                    </div>

                    {mapPois.length > 0 && (
                        <section
                            ref={mapSectionRef}
                            className={`sticky top-[7.95rem] z-50 mb-4 ${isMapDocked
                                ? 'bg-transparent p-0 shadow-none border-transparent flex justify-end'
                                : 'rounded-3xl border border-base-300/60 bg-base-100 p-3 shadow-sm'
                                }`}
                        >
                            <AnimatePresence initial={false}>
                                {!isMapDocked && (
                                    <motion.div
                                        key="map-header"
                                        {...mapFloatingMotion}
                                        className="mb-2 flex items-center justify-between gap-2 overflow-hidden px-1"
                                    >
                                        <div className="flex items-center gap-2">
                                            <MapPin className="h-4 w-4 text-primary" />
                                            <p className="text-xs font-bold uppercase tracking-wider text-base-content/55">Map View</p>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                            <div className="relative">
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none"
                                    style={{ height: `${mapHeight}px` }}
                                />

                                <motion.div
                                    key="map-shell"
                                    initial={false}
                                    animate={isMapDocked ? 'docked' : 'expanded'}
                                    variants={{
                                        expanded: {
                                            opacity: 1,
                                            scale: 1,
                                            y: 0,
                                            top: 0,
                                            right: 0,
                                            width: '100%',
                                            height: mapHeight,
                                            boxShadow: '0 14px 40px rgba(0,0,0,0.10)',
                                            borderRadius: '16px',
                                            transition: { type: 'tween', ease: [0.16, 1, 0.3, 1], duration: 0.82 },
                                        },
                                        docked: {
                                            opacity: 1,
                                            scale: 1,
                                            y: 0,
                                            top: 138,
                                            right: 16,
                                            width: 200,
                                            height: 120,
                                            boxShadow: '0 14px 46px rgba(0,0,0,0.54), 0 0 0 1.5px rgba(255,255,255,0.14), 0 18px 52px rgba(0,0,0,0.16)',
                                            borderRadius: '14px',
                                            transition: { type: 'tween', ease: [0.16, 1, 0.3, 1], duration: 0.82 },
                                        },
                                    }}
                                    className={`overflow-hidden border backdrop-blur-md transform-gpu ${isMapDocked
                                        ? 'fixed z-[60] border-white/20 bg-white/10'
                                        : 'absolute z-30 border-base-300/50 bg-base-200/50'
                                        }`}
                                    style={{
                                        left: isMapDocked ? 'auto' : 0,
                                    }}
                                >
                                    {isMapDocked && (
                                        <motion.button
                                            type="button"
                                            onClick={handleExpandDockedMap}
                                            className="absolute right-2 top-2 z-40 inline-flex h-7 w-7 items-center justify-center rounded-lg border border-base-100/30 bg-black/35 text-white backdrop-blur-md transition hover:bg-black/55"
                                            aria-label="Expand map"
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ type: 'tween', ease: [0.22, 1, 0.36, 1], duration: 0.24 }}
                                        >
                                            <Maximize2 className="h-3.5 w-3.5" />
                                        </motion.button>
                                    )}

                                    {!isMapDocked && isMapExpandOverride && (
                                        <motion.button
                                            type="button"
                                            onClick={handleMinimizeExpandedMap}
                                            className="absolute right-2 top-2 z-40 inline-flex h-7 w-7 items-center justify-center rounded-lg border border-base-100/30 bg-black/35 text-white backdrop-blur-md transition hover:bg-black/55"
                                            aria-label="Minimize map"
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ type: 'tween', ease: [0.22, 1, 0.36, 1], duration: 0.24 }}
                                        >
                                            <Minimize2 className="h-3.5 w-3.5" />
                                        </motion.button>
                                    )}

                                    <InteractiveMap
                                        pois={mapPois as any}
                                        selectedDistrict={selectedDistrict}
                                        onSelectDistrict={setSelectedDistrict}
                                        onOpenDetail={handleOpenDetail}
                                        onAddToTrip={handleAddToTrip}
                                        highlightedPoiId={highlightedPoiId}
                                        compactMode={isMapDocked}
                                    />
                                </motion.div>
                            </div>
                            <AnimatePresence>
                                {!isMapDocked && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                                    >
                                        <p className="mt-2 text-center text-[10px] font-semibold text-base-content/45">
                                            Drag to resize
                                        </p>
                                        <button
                                            type="button"
                                            onPointerDown={startMapResize}
                                            className="mt-1 flex w-full touch-none items-center justify-center pb-1"
                                            aria-label="Resize map"
                                        >
                                            <span className="h-1.5 w-12 rounded-full bg-base-300/80" />
                                        </button>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </section>
                    )}

                    {/* Destination Cards */}
                    {filteredContent.length > 0 ? (
                        <div className="flex flex-col gap-4">
                            {filteredContent.map((item, i) => (
                                <motion.div
                                    key={item.id}
                                    ref={(el) => {
                                        cardRefs.current[String(item.id)] = el;
                                    }}
                                    data-poi-id={String(item.id)}
                                    initial={{ opacity: 0, y: 16 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.4, delay: i * 0.04 }}
                                    onPointerEnter={() => setHighlightedPoiId(String(item.id))}
                                    onPointerLeave={() => setHighlightedPoiId(null)}
                                >
                                    <div className="bg-base-100 rounded-3xl shadow-[0_8px_30px_rgba(0,0,0,0.12)] overflow-hidden border border-base-300/50 p-2">
                                        <Link
                                            href={`/explore/${item.id}`}
                                            className="flex h-[150px] active:scale-[0.99] transition-transform"
                                        >
                                            <div className="w-[130px] shrink-0 relative rounded-2xl overflow-hidden">
                                                <ImageWithFallback src={item.image} alt={item.title} className="w-full h-full object-cover" />
                                                {item.rating && (
                                                    <div className="absolute top-2 left-2 bg-black/30 backdrop-blur-md text-white text-[8px] font-bold px-2 py-1 rounded-lg flex items-center gap-0.5">
                                                        <Star className="w-2.5 h-2.5 fill-yellow-400 text-yellow-400" /> {item.rating}
                                                    </div>
                                                )}
                                                <div className="absolute bottom-2 left-2">
                                                    <span className="bg-secondary/90 backdrop-blur-sm text-white px-2 py-0.5 rounded-lg text-[8px] font-bold uppercase tracking-wider">
                                                        {item.category}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="p-3 pl-4 flex flex-col justify-center flex-1 min-w-0">
                                                <h3 className="font-black text-sm leading-snug text-base-content mb-1 line-clamp-1 tracking-tight">{item.title}</h3>
                                                <div className="flex items-center gap-1 text-[9px] text-base-content/50 font-medium mb-2">
                                                    <MapPin className="w-3 h-3 shrink-0" />
                                                    <span className="truncate">{item.location || item.region || 'Sri Lanka'}</span>
                                                </div>
                                                <p className="text-[11px] text-base-content/50 line-clamp-2 leading-relaxed mb-2">{item.shortDescription}</p>
                                                <div className="flex items-center gap-2">
                                                    {item.duration && (
                                                        <div className="flex items-center gap-1 text-[9px] font-medium text-base-content/50 bg-base-200/50 px-2 py-0.5 rounded-md">
                                                            <Clock className="w-3 h-3 text-primary/70" />
                                                            {item.duration}
                                                        </div>
                                                    )}
                                                    {item.price && (
                                                        <div className="text-[9px] font-bold text-primary bg-primary/5 px-2 py-0.5 rounded-md">
                                                            {item.price}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </Link>

                                        <div className="mt-2 grid grid-cols-2 gap-2 px-1 pb-1">
                                            <button
                                                type="button"
                                                onClick={() => handleToggleTripItem(String(item.id))}
                                                className={`inline-flex items-center justify-center rounded-lg px-2 sm:px-3 py-2.5 sm:py-3 text-xs sm:text-sm font-bold shadow-sm transition-transform active:scale-[0.96] min-h-[44px] ${activeTripItemIds.has(String(item.id))
                                                        ? 'bg-green-500 text-white hover:bg-green-600'
                                                        : 'bg-primary text-white hover:bg-primary-focus'
                                                    }`}
                                            >
                                                {activeTripItemIds.has(String(item.id)) ? 'Already Added' : 'Add'}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleOpenDetail(String(item.id))}
                                                className="inline-flex items-center justify-center rounded-lg border border-base-300/70 bg-base-100 px-2 sm:px-3 py-2.5 sm:py-3 text-xs sm:text-sm font-bold text-base-content/75 shadow-sm transition-transform active:scale-[0.96] min-h-[44px] hover:border-base-300 hover:bg-base-200/50"
                                            >
                                                View Details
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-20">
                            <div className="w-16 h-16 rounded-full bg-base-200/50 flex items-center justify-center mx-auto mb-4">
                                <Search className="w-7 h-7 text-base-content/20" />
                            </div>
                            <h3 className="font-bold text-lg text-base-content/50 mb-1">No destinations found</h3>
                            <p className="text-sm text-base-content/40 mb-4">Try adjusting your filters</p>
                            <button onClick={clearFilters} className="text-sm font-bold text-primary">Clear all filters</button>
                        </div>
                    )}

                    {/* Region Cards Preview */}
                    {!selectedRegion && !searchQuery && (
                        <motion.section {...fadeInUp} className="mt-10">
                            <div className="flex items-center justify-between mb-5">
                                <div>
                                    <h2 className="text-xl font-black text-base-content font-display tracking-tight">Regions</h2>
                                    <p className="text-xs text-base-content/50 mt-0.5">Browse by area</p>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                {REGIONS.map((region, i) => (
                                    <motion.div
                                        key={region.id}
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        whileInView={{ opacity: 1, scale: 1 }}
                                        viewport={{ once: true }}
                                        transition={{ duration: 0.3, delay: i * 0.06 }}
                                    >
                                        <button
                                            onClick={() => toggleRegion(region.id)}
                                            className="w-full relative h-[140px] rounded-2xl overflow-hidden shadow-soft active:scale-95 transition-transform"
                                        >
                                            <ImageWithFallback src={region.image} alt={region.name} className="w-full h-full object-cover" />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent z-[1]" />
                                            <div className="absolute bottom-0 left-0 right-0 p-3 text-white z-10 text-left">
                                                <h3 className="font-black font-display text-sm tracking-tight">{region.name}</h3>
                                                <p className="text-[9px] text-white/70 font-medium">{region.subRegions.length} places</p>
                                            </div>
                                        </button>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.section>
                    )}
                </main>

                <MobilePoweredBy />
                <Chatbot currentPage="explore" />
                <MobileBottomNav />
            </div>
        </BotGate>
    );
};
