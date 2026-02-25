"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PageHeader } from "../../components/ui/PageHeader";
import { PoiCard } from "../../components/explore/PoiCard";
import { TripCartDropdown, TripCartDropdownRef } from "../../components/explore/TripCartDropdown";
import { useTripCartStore } from "../../store/tripCartStore";
import { POIS } from "../../data/attractions";
import { REGIONS, CATEGORIES } from "../../data";
import { Header, Footer, Chatbot } from "../../components/layout/Navigation";
import { Search, X, SlidersHorizontal, ShoppingBag } from "lucide-react";
import { DiscoverItem } from "../../data/types";
import { useAuth } from "../../context/AuthContext";
import { addItineraryItem, createItinerary, getUserItineraries } from "../../services/trip.service";

import { Suspense } from "react";
import dynamic from 'next/dynamic';

const InteractiveMap = dynamic(() => import('../../components/explore/Map').then(mod => mod.ExploreMap), {
    ssr: false,
    loading: () => <div className="w-full h-full bg-base-200 animate-pulse rounded-xl flex items-center justify-center text-xs text-base-content/30">Loading Map...</div>
});

function ExploreContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

    const [selectedRegion, setSelectedRegion] = useState<string | null>(searchParams.get("region") || null);
    const [selectedProvince, setSelectedProvince] = useState<string | null>(null);
    const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);
    const [selectedCategory, setSelectedCategory] = useState<string | null>(searchParams.get("category") || null);
    const [searchQuery, setSearchQuery] = useState("");
    const [hoveredPoi, setHoveredPoi] = useState<string | null>(null);
    const [toastMessage, setToastMessage] = useState<string | null>(null);
    const [toastType, setToastType] = useState<'success' | 'warning' | 'info'>('success');
    const [showSelectTripPrompt, setShowSelectTripPrompt] = useState(false);
    const [pendingItem, setPendingItem] = useState<DiscoverItem | null>(null);
    const [dontAskAgain, setDontAskAgain] = useState(false);
    const [isAutoCreating, setIsAutoCreating] = useState(false);
    const tripCartRef = useRef<TripCartDropdownRef>(null);

    const { isAuthenticated } = useAuth();
    const { activeTripId, addItem, trips, createTrip, setActiveTrip, setTrips } = useTripCartStore();

    // Load "don't ask again" preference from localStorage
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const pref = localStorage.getItem('autoCreateTrip');
            setDontAskAgain(pref === 'true');
        }
    }, []);

    // Validate activeTripId on mount - clear stale data
    useEffect(() => {
        if (isAuthenticated && activeTripId) {
            // Validate the trip still exists
            getUserItineraries()
                .then((response: unknown) => {
                    const backendTrips = Array.isArray(response) ? response : [];
                    const tripExists = backendTrips.some((t: { id: string }) => t.id === activeTripId);
                    if (!tripExists) {
                        // Trip was deleted - clear stale data
                        setActiveTrip(null);
                        setTrips([]);
                    }
                })
                .catch(() => {
                    // If fetch fails, clear to be safe
                    setActiveTrip(null);
                    setTrips([]);
                });
        }
    }, [isAuthenticated]); // Only run on auth change, not on every activeTripId change

    const filteredContent = useMemo(() => {
        return POIS.filter(item => {
            // Region Filter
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

            // Category Filter
            let matchCategory = true;
            if (selectedCategory) {
                const catLower = selectedCategory.toLowerCase();
                if (catLower === 'beaches') {
                    matchCategory = item.tags?.some(t => t.toLowerCase().includes('beach') || t.toLowerCase().includes('ocean') || t.toLowerCase().includes('swimming')) || false;
                } else if (catLower === 'heritage') {
                    matchCategory = item.category === 'heritage';
                } else if (catLower === 'nature') {
                    // Nature but exclude things that are primarily beaches
                    matchCategory = item.category === 'nature' && !item.tags?.some(t => t.toLowerCase() === 'beach');
                } else if (catLower === 'experience') {
                    matchCategory = item.category === 'experience';
                } else {
                    matchCategory = item.category === catLower;
                }
            }

            // Search Filter
            const matchSearch =
                (item.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                (item.shortDescription || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                (item.tags || []).some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

            // District Filter
            let matchDistrict = true;
            if (selectedDistrict) {
                matchDistrict = item.district === selectedDistrict || (item.location || '').toLowerCase().includes(selectedDistrict.toLowerCase());
            }

            return matchRegion && matchCategory && matchSearch && matchDistrict;
        });
    }, [selectedRegion, selectedCategory, searchQuery, selectedDistrict]);

    const hasFilters = selectedRegion || selectedCategory || selectedDistrict;

    const clearFilters = () => {
        setSelectedRegion(null);
        setSelectedProvince(null);
        setSelectedDistrict(null);
        setSelectedCategory(null);
        setSearchQuery("");
        router.push("/explore", { scroll: false });
    };

    const toggleRegion = (id: string) => {
        const next = selectedRegion === id ? null : id;
        setSelectedRegion(next);
        // Reset province/district when region changes via filter
        if (next === null) {
            setSelectedProvince(null);
            setSelectedDistrict(null);
        }
    };

    const toggleCategory = (id: string) => {
        const next = selectedCategory === id ? null : id;
        setSelectedCategory(next);
    };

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

    const autoCreateTripAndAdd = async (item: DiscoverItem) => {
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

            // Now add the item with snapshot data
            // dayNumber: 0 means unscheduled - user will assign in Organize step
            await addItineraryItem(newItin.id, {
                dayNumber: 0,
                timeBlock: 'MORNING',
                poiId: item.id, // Store the POI reference
                notes: item.title,
                snapshotTitle: item.title,
                snapshotImageUrl: item.image,
                snapshotLocation: item.location || item.region || 'Sri Lanka',
                snapshotCategory: item.category,
            });

            addItem({
                id: crypto.randomUUID(), // Local item ID
                poiId: item.id, // Original POI ID for duplicate detection
                type: mapCategoryToType(item.category),
                title: item.title,
                location: item.location || item.region || 'Sri Lanka',
                image: item.image,
                rating: item.rating,
                price: item.price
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
        // Save preference if checked
        if (dontAskAgain && typeof window !== 'undefined') {
            localStorage.setItem('autoCreateTrip', 'true');
        }
        // Open the trip cart dropdown
        tripCartRef.current?.open();
    };

    const handleCreateAndAdd = async () => {
        // Save preference
        if (dontAskAgain && typeof window !== 'undefined') {
            localStorage.setItem('autoCreateTrip', 'true');
        }
        if (pendingItem) {
            await autoCreateTripAndAdd(pendingItem);
        }
    };

    const handleAddToTrip = async (item: DiscoverItem) => {
        // Not authenticated → redirect to login
        if (!isAuthenticated) {
            if (typeof window !== 'undefined') {
                sessionStorage.setItem('redirectAfterLogin', window.location.pathname);
            }
            showToast('Please login to add destinations to your trip', 'info');
            setTimeout(() => router.push('/login'), 1500);
            return;
        }

        // Authenticated with active trip → quick add
        if (activeTripId) {
            const activeTrip = trips.find(t => t.id === activeTripId);

            // Check if already added (use poiId for duplicate detection)
            if (activeTrip?.items.some(i => i.poiId === item.id || i.id === item.id)) {
                showToast(`"${item.title}" is already in ${activeTrip.name}`, 'warning');
                return;
            }

            // Check capacity
            if (activeTrip && activeTrip.items.length >= activeTrip.maxItemsCapacity) {
                showToast(`Trip "${activeTrip.name}" is at full capacity`, 'warning');
                return;
            }

            try {
                // Use snapshot data with poiId reference
                // dayNumber: 0 means unscheduled - user will assign in Organize step
                await addItineraryItem(activeTripId, {
                    dayNumber: 0,
                    timeBlock: 'MORNING',
                    poiId: item.id, // Store the POI reference
                    notes: item.title,
                    snapshotTitle: item.title,
                    snapshotImageUrl: item.image,
                    snapshotLocation: item.location || item.region || 'Sri Lanka',
                    snapshotCategory: item.category,
                });

                addItem({
                    id: crypto.randomUUID(), // Local item ID
                    poiId: item.id, // Original POI ID for duplicate detection
                    type: mapCategoryToType(item.category),
                    title: item.title,
                    location: item.location || item.region || 'Sri Lanka',
                    image: item.image,
                    rating: item.rating,
                    price: item.price
                }, activeTripId);

                showToast(`Added "${item.title}" to ${activeTrip?.name || 'your trip'}`, 'success');
            } catch (err: any) {
                const errorMsg = err.message || 'Failed to add item';
                // If trip not found, clear the stale activeTripId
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

        // Authenticated but no active trip
        // If "don't ask again" is set, auto-create trip
        if (dontAskAgain) {
            await autoCreateTripAndAdd(item);
            return;
        }

        // Show prompt to select/create trip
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
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-8 sm:pt-10">
                        <PageHeader
                            title="Explore Sri Lanka"
                            subtitle="Discover ancient wonders, pristine beaches, and vibrant culture."
                        />

                        {/* Search + Trip Cart */}
                        <div className="flex items-center gap-3 max-w-2xl mx-auto mt-2 mb-5">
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

                        {/* Compact Filters — horizontally scrollable on mobile */}
                        <div className="flex items-center gap-2 overflow-x-auto pb-2 hide-scrollbar">
                            <SlidersHorizontal className="w-4 h-4 text-base-content/40 mr-1 shrink-0" />

                            {/* Region pills */}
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

                            <div className="w-px h-5 bg-base-300 mx-1 shrink-0" />

                            {/* Category pills */}
                            {CATEGORIES.map(c => (
                                <button
                                    key={c.id}
                                    onClick={() => toggleCategory(c.id)}
                                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all duration-200 whitespace-nowrap shrink-0 ${selectedCategory === c.id
                                        ? "bg-secondary text-white border-secondary shadow-md shadow-secondary/20"
                                        : "bg-base-100 text-base-content/60 border-base-300/70 hover:border-secondary hover:text-secondary"
                                        }`}
                                >
                                    {c.name}
                                </button>
                            ))}

                            {hasFilters && (
                                <button onClick={clearFilters} className="text-xs text-error/70 hover:text-error font-semibold flex items-center gap-1 ml-2 shrink-0">
                                    <X className="w-3 h-3" /> Clear
                                </button>
                            )}
                        </div>

                        {/* Active district badge */}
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
                        <div className="flex-1 order-2 lg:order-1 lg:h-[calc(100vh-140px)] lg:overflow-y-auto lg:pr-2 hide-scrollbar">
                            <div className="mb-4 flex items-center justify-between sticky top-0 glass-panel bg-base-100/90 z-10 py-2 px-1 rounded-xl">
                                <p className="text-sm font-medium text-base-content/70">
                                    {filteredContent.length} {filteredContent.length === 1 ? "destination" : "destinations"} found
                                </p>
                            </div>

                            {filteredContent.length > 0 ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-3 gap-5 pb-20">
                                    {filteredContent.map(item => (
                                        <div
                                            key={item.id}
                                            ref={el => { cardRefs.current[item.id] = el; }}
                                            className={`transition-all duration-300 rounded-2xl ${hoveredPoi === item.id ? "ring-2 ring-primary ring-offset-2" : ""
                                                }`}
                                            onMouseEnter={() => setHoveredPoi(item.id)}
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
                                                onClick={() => router.push(`/explore/${item.id}`)}
                                                onAddToTrip={() => handleAddToTrip(item)}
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
                        <aside className="lg:w-[45%] xl:w-[40%] 2xl:w-[35%] shrink-0 order-1 lg:order-2 h-[40vh] lg:h-[calc(100vh-140px)] sticky top-24 lg:top-24">
                            <div className="w-full h-full rounded-2xl overflow-hidden border border-base-300 shadow-lg relative bg-base-200">
                                <InteractiveMap
                                    selectedProvince={selectedProvince}
                                    selectedRegion={selectedRegion}
                                    onProvinceSelect={(p: string | null) => {
                                        setSelectedProvince(p);
                                        setSelectedDistrict(null);
                                    }}
                                    onDistrictSelect={(d: string | null) => {
                                        setSelectedDistrict(d);
                                    }}
                                    pois={filteredContent}
                                    onAddToTrip={handleAddToTrip}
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

export default function ExplorePage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><span className="loading loading-spinner loading-lg"></span></div>}>
            <ExploreContent />
        </Suspense>
    );
}
