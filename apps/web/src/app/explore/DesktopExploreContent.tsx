"use client";

import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PageHeader } from "../../components/ui/PageHeader";
import { PoiCard } from "../../components/explore/PoiCard";
import { TripCartDropdown, TripCartDropdownRef } from "../../components/explore/TripCartDropdown";
import { useTripCartStore } from "../../store/tripCartStore";
import { REGIONS, CATEGORIES } from "../../data";
import { REGION_TO_DISTRICTS, getDistrictsForRegion } from "../../data/sriLankaGeo";
import { usePois } from "../../hooks/usePois";
import { Header, Footer, Chatbot } from "../../components/layout/Navigation";
import { Search, X, SlidersHorizontal, ShoppingBag, ChevronDown, Check } from "lucide-react";
import { PoiItem } from "../../services/content.service";
import { useAuth } from "../../context/AuthContext";
import { AdminToolbar } from "../../components/admin/AdminToolbar";
import { addItineraryItem, createItinerary, deleteItineraryItem, getUserItineraries } from "../../services/trip.service";

import dynamic from 'next/dynamic';

const InteractiveMap = dynamic(() => import('../../components/explore/Map').then(mod => mod.ExploreMap), {
    ssr: false,
    loading: () => <div className="w-full h-full bg-base-200 animate-pulse rounded-xl flex items-center justify-center text-xs text-base-content/30">Loading Map...</div>
});

export default function DesktopExploreContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});
    const listContainerRef = useRef<HTMLDivElement | null>(null);
    const filterPopoverRef = useRef<HTMLDivElement | null>(null);

    const [selectedRegion, setSelectedRegion] = useState<string | null>(searchParams.get("region") || null);
    const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);
    const [selectedCategory, setSelectedCategory] = useState<string | null>(searchParams.get("category") || null);
    const [searchQuery, setSearchQuery] = useState("");
    const [hoveredPoi, setHoveredPoi] = useState<string | null>(null);
    const [scrollHighlightedPoi, setScrollHighlightedPoi] = useState<string | null>(null);
    const [isAdvancedFilterOpen, setIsAdvancedFilterOpen] = useState(false);
    const [sortOption, setSortOption] = useState<'default' | 'rated' | 'visited'>('default');
    const [panelRegion, setPanelRegion] = useState<string | null>(selectedRegion);
    const [panelDistrict, setPanelDistrict] = useState<string | null>(selectedDistrict);
    const [panelCategory, setPanelCategory] = useState<string | null>(selectedCategory);
    const [panelSort, setPanelSort] = useState<'default' | 'rated' | 'visited'>(sortOption);
    const [isDistrictDropdownOpen, setIsDistrictDropdownOpen] = useState(false);
    const [toastMessage, setToastMessage] = useState<string | null>(null);
    const [toastType, setToastType] = useState<'success' | 'warning' | 'info'>('success');
    const [showSelectTripPrompt, setShowSelectTripPrompt] = useState(false);
    const [pendingItem, setPendingItem] = useState<PoiItem | null>(null);
    const [dontAskAgain, setDontAskAgain] = useState(false);
    const [isAutoCreating, setIsAutoCreating] = useState(false);
    const tripCartRef = useRef<TripCartDropdownRef>(null);

    const { isAuthenticated, user } = useAuth();
    const { activeTripId, addItem, removeItem, trips, createTrip, setActiveTrip, setTrips } = useTripCartStore();
    const { pois: POIS, loading: poisLoading, refetch: refetchPois } = usePois({
        category: selectedCategory || undefined,
        district: selectedDistrict || undefined
    });


    // Admin selection state
    const [isSelectMode, setIsSelectMode] = useState(false);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPERADMIN';

    const handleToggleSelect = useCallback(() => {
        setIsSelectMode(prev => !prev);
        setSelectedIds([]);
    }, []);

    const handleSelectPoi = useCallback((id: string) => {
        setSelectedIds(prev =>
            prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
        );
    }, []);

    const handleClearSelection = useCallback(() => {
        setSelectedIds([]);
        setIsSelectMode(false);
    }, []);

    const normalizeDistrictName = (name: string | null | undefined) => {
        if (!name) return '';
        return name.replace(/\s+District$/i, '').trim().toLowerCase();
    };

    useEffect(() => {
        if (!isAdvancedFilterOpen) return;

        setPanelRegion(selectedRegion);
        setPanelDistrict(selectedDistrict);
        setPanelCategory(selectedCategory);
        setPanelSort(sortOption);

        const handleOutsideClick = (event: MouseEvent) => {
            const target = event.target as Node;
            if (!filterPopoverRef.current) return;
            if (!filterPopoverRef.current.contains(target)) {
                setIsAdvancedFilterOpen(false);
            }
        };

        document.addEventListener('mousedown', handleOutsideClick);
        return () => document.removeEventListener('mousedown', handleOutsideClick);
    }, [isAdvancedFilterOpen, selectedRegion, selectedDistrict, selectedCategory, sortOption]);

    useEffect(() => {
        if (!isAdvancedFilterOpen) {
            setIsDistrictDropdownOpen(false);
        }
    }, [isAdvancedFilterOpen]);

    // Load "don't ask again" preference from localStorage
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const pref = localStorage.getItem('autoCreateTrip');
            setDontAskAgain(pref === 'true');
        }
    }, []);

    // Validate activeTripId on mount - clear stale data (deferred to not block first paint)
    useEffect(() => {
        if (!isAuthenticated || !activeTripId) return;
        const timer = setTimeout(() => {
            getUserItineraries()
                .then((response: unknown) => {
                    const backendTrips = Array.isArray(response) ? response : [];
                    const tripExists = backendTrips.some((t: { id: string }) => t.id === activeTripId);
                    if (!tripExists) {
                        setActiveTrip(null);
                        setTrips([]);
                    }
                })
                .catch(() => {
                    setActiveTrip(null);
                    setTrips([]);
                });
        }, 0);
        return () => clearTimeout(timer);
    }, [isAuthenticated]); // Only run on auth change, not on every activeTripId change

    const filteredContent = useMemo(() => {
        // Exclude non-visitable categories (cuisine, culture, event belong to Discover page)
        const EXCLUDED_CATEGORIES = ['cuisine', 'culture', 'event'];
        return POIS.filter(item => {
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

            const matchSearch =
                (item.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                (item.shortDescription || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                (item.tags || []).some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

            let matchDistrict = true;
            if (selectedDistrict) {
                const selectedNormalized = normalizeDistrictName(selectedDistrict);
                const itemDistrictNormalized = normalizeDistrictName(item.district);
                matchDistrict = itemDistrictNormalized === selectedNormalized || (item.location || '').toLowerCase().includes(selectedNormalized);
            }

            return matchRegion && matchCategory && matchSearch && matchDistrict;
        });
    }, [POIS, selectedRegion, selectedCategory, searchQuery, selectedDistrict]);

    const districtOptions = useMemo(() => getDistrictsForRegion(selectedRegion), [selectedRegion]);
    const panelDistrictOptions = useMemo(() => getDistrictsForRegion(panelRegion), [panelRegion]);

    const regionDistrictCount = useMemo(() => {
        return Object.fromEntries(
            Object.entries(REGION_TO_DISTRICTS).map(([regionId, districts]) => [regionId, districts.length]),
        ) as Record<string, number>;
    }, []);

    useEffect(() => {
        if (!selectedDistrict) return;
        const selectedNormalized = normalizeDistrictName(selectedDistrict);
        const hasMatch = districtOptions.some((option) => normalizeDistrictName(option) === selectedNormalized);
        if (!hasMatch) {
            setSelectedDistrict(null);
        }
    }, [selectedDistrict, districtOptions, normalizeDistrictName]);

    const displayedContent = useMemo(() => {
        const list = [...filteredContent];
        if (sortOption === 'rated') {
            list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        }
        // visited is UI-only for now; backend metric wiring can be added later.
        return list;
    }, [filteredContent, sortOption]);

    // Track added places to reflect marker state on map.
    const activeTrip = trips.find(t => t.id === activeTripId);
    const addedPoiIds = useMemo(
        () => new Set((activeTrip?.items || []).map(i => i.poiId)),
        [activeTrip?.items],
    );

    const mapPois = useMemo(() => displayedContent
        .filter((item) => item.coordinates?.lat && item.coordinates?.lng)
        .map((item) => ({
            id: item.id,
            title: item.title,
            category: item.category,
            latitude: item.coordinates!.lat,
            longitude: item.coordinates!.lng,
            image: item.image,
            district: item.district,
            location: item.location || item.region,
            duration: item.duration,
            price: item.price,
            isAdded: addedPoiIds.has(item.id),
        })), [displayedContent, addedPoiIds]);

    const hasFilters = selectedRegion || selectedCategory || selectedDistrict;

    useEffect(() => {
        if (!displayedContent.length || !mapPois.length) {
            setScrollHighlightedPoi(null);
            return;
        }

        let rafId: number | null = null;

        const updateHighlightedByScroll = () => {
            rafId = null;

            const containerRect = listContainerRef.current?.getBoundingClientRect();
            if (!containerRect) return;

            const viewportCenterY = containerRect.top + containerRect.height / 2;
            let closestId: string | null = null;
            let closestDistance = Number.POSITIVE_INFINITY;

            for (const item of displayedContent) {
                const itemId = String(item.id);
                const el = cardRefs.current[itemId];
                if (!el) continue;

                const rect = el.getBoundingClientRect();
                const isVisibleInList = rect.bottom > containerRect.top && rect.top < containerRect.bottom;
                if (!isVisibleInList) continue;

                const cardCenterY = rect.top + rect.height / 2;
                const distance = Math.abs(cardCenterY - viewportCenterY);

                if (distance < closestDistance) {
                    closestDistance = distance;
                    closestId = itemId;
                }
            }

            setScrollHighlightedPoi((prev) => (prev === closestId ? prev : closestId));
        };

        const scheduleUpdate = () => {
            if (rafId !== null) return;
            rafId = requestAnimationFrame(updateHighlightedByScroll);
        };

        scheduleUpdate();
        const scrollContainer = listContainerRef.current;
        scrollContainer?.addEventListener('scroll', scheduleUpdate, { passive: true });
        window.addEventListener('resize', scheduleUpdate);

        return () => {
            scrollContainer?.removeEventListener('scroll', scheduleUpdate);
            window.removeEventListener('resize', scheduleUpdate);
            if (rafId !== null) {
                cancelAnimationFrame(rafId);
            }
        };
    }, [displayedContent, mapPois.length]);

    const clearFilters = () => {
        setSelectedRegion(null);
        setSelectedDistrict(null);
        setSelectedCategory(null);
        setSearchQuery("");
        router.push("/explore", { scroll: false });
    };

    const toggleRegion = (id: string) => {
        const next = selectedRegion === id ? null : id;
        setSelectedRegion(next);
        setIsAdvancedFilterOpen(false);
        if (next === null) {
            setSelectedDistrict(null);
        }
    };

    const togglePanelCategory = (id: string) => {
        const next = panelCategory === id ? null : id;
        setPanelCategory(next);
    };

    const handleRegionFromPanel = (regionId: string | null) => {
        setPanelRegion(regionId);
        if (!regionId) {
            setPanelDistrict(null);
            return;
        }

        const mappedDistricts = getDistrictsForRegion(regionId);
        setPanelDistrict(mappedDistricts[0] || null);
    };

    const clearPanelFilters = () => {
        setPanelRegion(null);
        setPanelDistrict(null);
        setPanelCategory(null);
        setPanelSort('default');
    };

    const handleMapDistrictSelect = useCallback((districtName: string | null) => {
        if (!districtName) {
            setSelectedDistrict(null);
            return;
        }

        setSelectedRegion(null);
        setSelectedCategory(null);
        setSearchQuery("");
        setPanelRegion(null);
        setPanelDistrict(districtName);
        setPanelCategory(null);
        setSelectedDistrict(districtName);
    }, []);

    const applyAdvancedFilters = () => {
        setSelectedRegion(panelRegion);
        setSelectedDistrict(panelDistrict);
        setSelectedCategory(panelCategory);
        setSortOption(panelSort);
        setIsAdvancedFilterOpen(false);
    };

    const hasPendingFilterChanges =
        panelRegion !== selectedRegion ||
        panelDistrict !== selectedDistrict ||
        panelCategory !== selectedCategory ||
        panelSort !== sortOption;

    const mapCategoryToType = (category: string) => {
        if (category === 'restaurant' || category === 'food') return 'restaurant';
        if (category === 'accommodation') return 'accommodation';
        if (category === 'experience' || category === 'activity') return 'experience';
        return 'destination';
    };

    const showToast = (message: string, type: 'success' | 'warning' | 'info' = 'success') => {
        setToastMessage(message);
        setToastType(type);
        setTimeout(() => setToastMessage(null), 4000);
    };

    const autoCreateTripAndAdd = async (item: PoiItem) => {
        setIsAutoCreating(true);
        try {
            const newItin = await createItinerary({
                regionSlug: 'galle',
                title: 'My Trip',
                daysCount: 3,
                preferencesSnapshot: { travelStyle: 'SOLO' }
            });

            createTrip('My Trip', 3, 2, [], newItin.id);
            setActiveTrip(newItin.id);

            const createdItem = await addItineraryItem(newItin.id, {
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
                latitude: item.coordinates?.lat,
                longitude: item.coordinates?.lng
            }, newItin.id);

            showToast(`Created "My Trip" and added "${item.title}"`, 'success');
        } catch (err: any) {
            showToast(err.message || 'Failed to create trip', 'warning');
        } finally {
            setIsAutoCreating(false);
            setShowSelectTripPrompt(false);
            setPendingItem(null);
        }
    };

    const handleSelectTripAndAdd = () => {
        setShowSelectTripPrompt(false);
        if (dontAskAgain && typeof window !== 'undefined') {
            localStorage.setItem('autoCreateTrip', 'true');
        }
        tripCartRef.current?.open();
    };

    const handleCreateAndAdd = async () => {
        if (dontAskAgain && typeof window !== 'undefined') {
            localStorage.setItem('autoCreateTrip', 'true');
        }
        if (pendingItem) {
            await autoCreateTripAndAdd(pendingItem);
        }
    };

    const handleAddToTrip = async (item: PoiItem) => {
        if (!isAuthenticated) {
            if (typeof window !== 'undefined') {
                sessionStorage.setItem('redirectAfterLogin', window.location.pathname);
            }
            showToast('Please login to add destinations to your trip', 'info');
            setTimeout(() => router.push('/login'), 1500);
            return;
        }

        if (activeTripId) {
            const activeTrip = trips.find(t => t.id === activeTripId);
            const existingItem = activeTrip?.items.find(i => i.poiId === item.id || i.id === item.id);

            if (existingItem) {
                try {
                    await deleteItineraryItem(activeTripId, existingItem.id);
                } catch (err: any) {
                    const errorMsg = String(err.message || 'Failed to remove item');

                    // Backward-compatibility: older local cache used client UUIDs, so resolve real backend item ID by poiId.
                    if (errorMsg.toLowerCase().includes('record not found')) {
                        try {
                            const userItins = await getUserItineraries();
                            const backendItin = Array.isArray(userItins)
                                ? userItins.find((itin: any) => itin.id === activeTripId)
                                : null;
                            const backendMatch = backendItin?.items?.find((backendItem: any) => backendItem.poiId === item.id);

                            if (backendMatch?.id) {
                                await deleteItineraryItem(activeTripId, backendMatch.id);
                            }
                        } catch {
                            showToast('Failed to remove item', 'warning');
                            return;
                        }
                    } else {
                        showToast(errorMsg, 'warning');
                        return;
                    }
                }

                removeItem(existingItem.id, activeTripId);
                showToast(`Removed "${item.title}" from ${activeTrip?.name || 'your trip'}`, 'info');
                return;
            }

            if (activeTrip && activeTrip.items.length >= activeTrip.maxItemsCapacity) {
                showToast(`Trip "${activeTrip.name}" is at full capacity`, 'warning');
                return;
            }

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
                    latitude: item.coordinates?.lat,
                    longitude: item.coordinates?.lng
                }, activeTripId);

                showToast(`Added "${item.title}" to ${activeTrip?.name || 'your trip'}`, 'success');
            } catch (err: any) {
                const errorMsg = err.message || 'Failed to add item';
                if (errorMsg.toLowerCase().includes('not found')) {
                    setActiveTrip(null);
                    showToast('Trip no longer exists. Please select or create a new trip.', 'warning');
                    setPendingItem(item);
                    setShowSelectTripPrompt(true);
                } else {
                    showToast(errorMsg, 'warning');
                }
            }
            return;
        }

        if (dontAskAgain) {
            await autoCreateTripAndAdd(item);
            return;
        }

        setPendingItem(item);
        setShowSelectTripPrompt(true);
    };

    return (
        <>
            <Header />
            {/* Toast Notification */}
            {toastMessage && (
                <div className="toast toast-top toast-center z-[100] mt-16">
                    <div className={`alert shadow-lg font-bold flex items-center gap-2 pr-6 ${toastType === 'success' ? 'alert-success text-white' :
                        toastType === 'warning' ? 'alert-warning text-warning-content' :
                            'alert-info text-info-content'
                        }`}>
                        {toastType === 'success' && (
                            <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-5 w-5" fill="none" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        )}
                        {toastType === 'warning' && (
                            <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-5 w-5" fill="none" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                        )}
                        {toastType === 'info' && (
                            <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-5 w-5" fill="none" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        )}
                        <span>{toastMessage}</span>
                    </div>
                </div>
            )}

            {/* Select Trip Prompt */}
            {showSelectTripPrompt && pendingItem && (
                <div className="fixed inset-0 bg-black/50 z-[200] flex items-center justify-center p-4" onClick={() => setShowSelectTripPrompt(false)}>
                    <div
                        className="bg-base-100 rounded-2xl shadow-2xl max-w-md w-full p-6 animate-in fade-in zoom-in-95 duration-200"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                                <ShoppingBag className="w-6 h-6 text-primary" />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg">Select a Trip First</h3>
                                <p className="text-sm text-base-content/60">Choose which trip to add &quot;{pendingItem.title}&quot; to</p>
                            </div>
                        </div>

                        <div className="flex gap-3 mb-4">
                            <button
                                onClick={handleSelectTripAndAdd}
                                className="btn btn-primary flex-1 rounded-xl"
                            >
                                Select Trip
                            </button>
                            <button
                                onClick={handleCreateAndAdd}
                                disabled={isAutoCreating}
                                className="btn btn-outline btn-primary flex-1 rounded-xl"
                            >
                                {isAutoCreating ? (
                                    <span className="loading loading-spinner loading-sm"></span>
                                ) : (
                                    'Quick Create'
                                )}
                            </button>
                        </div>

                        <label className="flex items-center gap-2 cursor-pointer justify-center text-sm text-base-content/70">
                            <input
                                type="checkbox"
                                className="checkbox checkbox-primary checkbox-sm"
                                checked={dontAskAgain}
                                onChange={(e) => setDontAskAgain(e.target.checked)}
                            />
                            <span>Don&apos;t ask again (auto-create trip)</span>
                        </label>

                        <p className="text-xs text-base-content/40 text-center mt-3">
                            &quot;Quick Create&quot; will create &quot;My Trip&quot; and add this destination
                        </p>
                    </div>
                </div>
            )}

            <main className="min-h-screen bg-base-100 text-base-content pt-20">

                {/* Hero Section */}
                <section className="bg-gradient-to-br from-primary/5 via-base-100 to-secondary/5 pb-6">
                    <div className="relative mx-auto max-w-7xl px-4 sm:px-6 pt-8 sm:pt-10">
                        <PageHeader
                            title="Explore Sri Lanka"
                            subtitle="Discover ancient wonders, pristine beaches, and vibrant culture."
                        />

                        {isAdmin && (
                            <div className="absolute right-4 top-8 z-20 sm:right-6 sm:top-10">
                                <AdminToolbar
                                    onRefresh={refetchPois}
                                    selectedIds={selectedIds}
                                    onToggleSelect={handleToggleSelect}
                                    isSelectMode={isSelectMode}
                                    onClearSelection={handleClearSelection}
                                />
                            </div>
                        )}

                        {/* Search + Trip Cart + Admin */}
                        <div className="flex items-center gap-3 max-w-3xl mx-auto mt-2 mb-5">
                            <div className="relative flex-1">
                                <input
                                    type="text"
                                    placeholder="Search destinations, attractions..."
                                    className="input w-full pl-11 pr-4 py-3 rounded-full border-base-200/50 shadow-soft focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 focus:shadow-card bg-base-100 transition-all duration-200"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40 w-5 h-5" />
                                {searchQuery && (
                                    <button onClick={() => setSearchQuery("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-base-content/40 hover:text-error">
                                        <X className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                            <TripCartDropdown ref={tripCartRef} />
                        </div>

                        {/* Compact Filters */}
                        <div className="relative" ref={filterPopoverRef}>
                            <div className="flex items-center gap-2 overflow-x-auto pb-2 hide-scrollbar">
                                <button
                                    type="button"
                                    onClick={() => setIsAdvancedFilterOpen((prev) => !prev)}
                                    className="w-9 h-9 rounded-xl bg-base-100/90 border border-base-300 shadow-sm flex items-center justify-center text-base-content/55 hover:text-primary hover:border-primary/40 transition-all shrink-0"
                                    aria-label="Open map filters"
                                >
                                    <SlidersHorizontal className="w-4 h-4" />
                                </button>

                                {REGIONS.map(r => (
                                    <button
                                        key={r.id}
                                        onClick={() => toggleRegion(r.id)}
                                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all duration-200 whitespace-nowrap shrink-0 ${selectedRegion === r.id
                                            ? "bg-primary text-white border-primary shadow-md shadow-primary/20"
                                            : "bg-base-100 text-base-content/60 border-base-300/70 hover:border-primary hover:text-primary"
                                            }`}
                                    >
                                        {r.name}
                                    </button>
                                ))}

                                {hasFilters && (
                                    <button onClick={clearFilters} className="text-xs text-error/70 hover:text-error font-semibold flex items-center gap-1 ml-2 shrink-0">
                                        <X className="w-3 h-3" /> Clear
                                    </button>
                                )}
                            </div>

                            {isAdvancedFilterOpen && (
                                <div className="absolute top-11 left-0 z-30 w-[360px] rounded-2xl border border-base-300 bg-base-100/95 backdrop-blur-md shadow-2xl p-3 space-y-3">
                                    <div>
                                        <p className="text-[11px] font-bold uppercase tracking-wider text-base-content/45 mb-1.5">Main Regions</p>
                                        <div className="grid grid-cols-3 gap-1.5">
                                            {REGIONS.map((r) => {
                                                const active = panelRegion === r.id;
                                                return (
                                                    <button
                                                        key={r.id}
                                                        type="button"
                                                        onClick={() => handleRegionFromPanel(active ? null : r.id)}
                                                        className={`rounded-lg border px-2.5 py-2 text-left transition-all ${active
                                                            ? 'border-primary bg-primary/10 text-primary'
                                                            : 'border-base-300 bg-base-100 text-base-content/70 hover:border-primary/35'
                                                            }`}
                                                    >
                                                        <p className="text-[12px] font-semibold leading-tight">{r.name}</p>
                                                        <p className="text-[10px] opacity-60 mt-0.5">
                                                            {regionDistrictCount[r.id] || 0} districts
                                                        </p>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    <div>
                                        <p className="text-[11px] font-bold uppercase tracking-wider text-base-content/45 mb-1.5">Categories</p>
                                        <div className="grid grid-cols-2 gap-1.5">
                                            {CATEGORIES.map((c) => {
                                                const active = panelCategory === c.id;
                                                return (
                                                    <button
                                                        key={c.id}
                                                        type="button"
                                                        onClick={() => togglePanelCategory(c.id)}
                                                        className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-all text-left ${active
                                                            ? 'bg-secondary text-white border-secondary shadow-md shadow-secondary/20'
                                                            : 'bg-base-100 text-base-content/60 border-base-300/70 hover:border-secondary hover:text-secondary'
                                                            }`}
                                                    >
                                                        {c.name}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <p className="text-[11px] font-bold uppercase tracking-wider text-base-content/45 mb-1.5">District</p>
                                            <div className="relative">
                                                <button
                                                    type="button"
                                                    onClick={() => setIsDistrictDropdownOpen((prev) => !prev)}
                                                    className="w-full h-9 rounded-xl border border-base-300 bg-base-100 px-3 text-left text-sm font-medium text-base-content/80 flex items-center justify-between"
                                                >
                                                    <span className="truncate">{panelDistrict || 'All districts'}</span>
                                                    <ChevronDown className={`w-4 h-4 text-base-content/50 transition-transform ${isDistrictDropdownOpen ? 'rotate-180' : ''}`} />
                                                </button>

                                                {isDistrictDropdownOpen && (
                                                    <div className="absolute left-0 right-0 mt-1 z-40 rounded-xl border border-base-300 bg-base-100 shadow-xl">
                                                        <div className="max-h-44 overflow-y-auto py-1">
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setPanelDistrict(null);
                                                                    setIsDistrictDropdownOpen(false);
                                                                }}
                                                                className="w-full px-3 py-2 text-left text-sm hover:bg-base-200/70 flex items-center gap-2"
                                                            >
                                                                <Check className={`w-4 h-4 ${panelDistrict === null ? 'opacity-100' : 'opacity-0'}`} />
                                                                <span>All districts</span>
                                                            </button>

                                                            {panelDistrictOptions.map((district) => {
                                                                const active = panelDistrict === district;
                                                                return (
                                                                    <button
                                                                        key={district}
                                                                        type="button"
                                                                        onClick={() => {
                                                                            setPanelDistrict(district);
                                                                            setIsDistrictDropdownOpen(false);
                                                                        }}
                                                                        className="w-full px-3 py-2 text-left text-sm hover:bg-base-200/70 flex items-center gap-2"
                                                                    >
                                                                        <Check className={`w-4 h-4 ${active ? 'opacity-100 text-primary' : 'opacity-0'}`} />
                                                                        <span>{district}</span>
                                                                    </button>
                                                                );
                                                            })}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        <div>
                                            <p className="text-[11px] font-bold uppercase tracking-wider text-base-content/45 mb-1.5">Sort</p>
                                            <div className="space-y-1.5">
                                                <label className="flex items-center gap-2 text-sm cursor-pointer">
                                                    <input
                                                        type="radio"
                                                        name="map-sort"
                                                        className="radio radio-xs"
                                                        checked={panelSort === 'default'}
                                                        onChange={() => setPanelSort('default')}
                                                    />
                                                    <span>Default</span>
                                                </label>
                                                <label className="flex items-center gap-2 text-sm cursor-pointer">
                                                    <input
                                                        type="radio"
                                                        name="map-sort"
                                                        className="radio radio-xs"
                                                        checked={panelSort === 'rated'}
                                                        onChange={() => setPanelSort('rated')}
                                                    />
                                                    <span>Most Rated</span>
                                                </label>
                                                <label className="flex items-center gap-2 text-sm cursor-pointer opacity-75">
                                                    <input
                                                        type="radio"
                                                        name="map-sort"
                                                        className="radio radio-xs"
                                                        checked={panelSort === 'visited'}
                                                        onChange={() => setPanelSort('visited')}
                                                    />
                                                    <span>Most Visited (UI)</span>
                                                </label>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-base-300/70">
                                        <button
                                            type="button"
                                            onClick={clearPanelFilters}
                                            className="btn btn-ghost btn-sm"
                                        >
                                            Reset
                                        </button>
                                        <button
                                            type="button"
                                            onClick={applyAdvancedFilters}
                                            className="btn btn-primary btn-sm"
                                        >
                                            Show Results
                                        </button>
                                    </div>
                                    {hasPendingFilterChanges && <div className="h-0.5" />}
                                </div>
                            )}
                        </div>

                        {selectedDistrict && (
                            <div className="flex justify-center mt-2">
                                <span className="badge badge-primary gap-1">
                                    <X className="w-3 h-3 cursor-pointer" onClick={() => setSelectedDistrict(null)} />
                                    {selectedDistrict}
                                </span>
                            </div>
                        )}
                    </div>
                </section>

                {/* Main Content: Split Screen */}
                <section className="mx-auto max-w-7xl px-4 sm:px-6 py-6 h-full">
                    <div className="flex flex-col lg:flex-row gap-6 h-full">

                        {/* Cards Grid (Left) */}
                        <div ref={listContainerRef} className="flex-1 order-2 lg:order-1 lg:h-[calc(100vh-140px)] lg:overflow-y-auto lg:pr-2 hide-scrollbar">
                            <div className="explore-results-bar mb-4 flex items-center justify-between sticky top-0 glass-panel bg-base-100/90 z-10 py-2 px-1 rounded-none">
                                <p className="explore-results-text text-sm font-medium text-base-content/70">
                                    {poisLoading ? 'Loading...' : `${displayedContent.length} ${displayedContent.length === 1 ? "destination" : "destinations"} found`}
                                </p>
                            </div>

                            {poisLoading ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pb-20">
                                    {[...Array(6)].map((_, i) => (
                                        <div key={i} className="bg-base-200/50 rounded-2xl h-72 animate-pulse" />
                                    ))}
                                </div>
                            ) : filteredContent.length > 0 ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pb-20">
                                    {displayedContent.map((item, index) => (
                                        <div
                                            key={item.id}
                                            ref={el => { cardRefs.current[String(item.id)] = el; }}
                                            onMouseEnter={() => setHoveredPoi(String(item.id))}
                                            onMouseLeave={() => setHoveredPoi(null)}
                                        >
                                            <PoiCard
                                                id={item.id}
                                                name={item.title}
                                                region={item.location || item.region || 'Sri Lanka'}
                                                category={item.category}
                                                image={item.image}
                                                rating={item.rating || 4.5}
                                                price={item.price || 'Free'}
                                                duration={item.duration || '2-3 hrs'}
                                                tags={item.tags || []}
                                                isHighlighted={(hoveredPoi ?? scrollHighlightedPoi) === String(item.id)}
                                                onClick={() => router.push(`/explore/${item.id}`)}
                                                onAddToTrip={() => handleAddToTrip(item)}
                                                onAdminRefresh={refetchPois}
                                                isSelectMode={isSelectMode}
                                                isSelected={selectedIds.includes(item.id)}
                                                onSelect={handleSelectPoi}
                                                isAdded={addedPoiIds.has(item.id)}
                                                index={index}
                                            />
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-20 bg-base-200/50 rounded-2xl border border-dashed border-base-300">
                                    <h3 className="font-bold text-lg opacity-50">No destinations found</h3>
                                    <p className="text-sm opacity-40 mt-1">Try adjusting your filters</p>
                                    <button onClick={clearFilters} className="btn btn-link btn-sm mt-2">Clear all filters</button>
                                </div>
                            )}
                        </div>

                        {/* Map Sidebar (Right) */}
                        <aside className="lg:w-[35%] xl:w-[33%] shrink-0 order-1 lg:order-2 h-[40vh] lg:h-[calc(100vh-140px)] sticky top-24 lg:top-24">
                            <div className="w-full h-full rounded-2xl overflow-hidden border border-base-300 shadow-lg relative bg-base-200">
                                <InteractiveMap
                                    pois={mapPois as any}
                                    allPois={POIS as any}
                                    selectedRegion={selectedRegion}
                                    selectedDistrict={selectedDistrict}
                                    highlightedPoiId={hoveredPoi ?? scrollHighlightedPoi}
                                    onSelectDistrict={handleMapDistrictSelect}
                                    onClearFilters={clearFilters}
                                    showClearFilters={Boolean(selectedRegion || selectedDistrict || selectedCategory || searchQuery)}
                                    onOpenDetail={(poiId: string) => router.push(`/explore/${poiId}`)}
                                    onAddToTrip={(poiId: string) => {
                                        const item = POIS.find((p) => p.id === poiId);
                                        if (item) {
                                            handleAddToTrip(item);
                                        }
                                    }}
                                />
                            </div>
                        </aside>

                    </div>
                </section>
            </main>
            <Footer />
            <Chatbot currentPage="explore" />
        </>
    );
}
