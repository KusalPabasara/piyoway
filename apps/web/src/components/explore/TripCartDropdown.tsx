"use client";

import { useState, useRef, useEffect, forwardRef, useImperativeHandle } from "react";
import { useRouter } from "next/navigation";
import { ShoppingBag, Plus, Check, Calendar, MapPin, LogIn, ChevronDown, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTripCartStore, StoreTripData } from "../../store/tripCartStore";
import { getUserItineraries, createItinerary } from "../../services/trip.service";
import { logger } from "../../lib/logger";

export interface TripCartDropdownRef {
    open: () => void;
    close: () => void;
}

export const TripCartDropdown = forwardRef<TripCartDropdownRef>((_, ref) => {
    const { isAuthenticated, loading: authLoading } = useAuth();
    const { trips, activeTripId, setActiveTrip, setTrips, createTrip } = useTripCartStore();
    const router = useRouter();

    const [isOpen, setIsOpen] = useState(false);

    // Expose open/close methods via ref
    useImperativeHandle(ref, () => ({
        open: () => setIsOpen(true),
        close: () => setIsOpen(false)
    }));
    const [isCreatingNew, setIsCreatingNew] = useState(false);
    const [newTripName, setNewTripName] = useState("");
    const [newDuration, setNewDuration] = useState(3);
    const [isLoading, setIsLoading] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [error, setError] = useState("");
    const dropdownRef = useRef<HTMLDivElement>(null);
    const lastFetchAtRef = useRef(0);

    const TRIP_CACHE_TTL_MS = 60_000;

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
                setIsCreatingNew(false);
                setError("");
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Fetch trips when dropdown opens
    useEffect(() => {
        if (isOpen && isAuthenticated) {
            const hasCachedTrips = trips.length > 0;
            const cacheIsFresh = Date.now() - lastFetchAtRef.current < TRIP_CACHE_TTL_MS;

            if (hasCachedTrips && cacheIsFresh) {
                return;
            }

            if (hasCachedTrips) {
                setIsRefreshing(true);
            } else {
                setIsLoading(true);
            }

            getUserItineraries()
                .then((response: any) => {
                    // Ensure backendTrips is an array
                    const backendTrips = Array.isArray(response) ? response : [];

                    const mappedTrips: StoreTripData[] = backendTrips.map(t => ({
                        id: t.id,
                        name: t.title,
                        durationDays: t.daysCount,
                        travelers: 2,
                        maxItemsCapacity: t.daysCount * 3,
                        currentStep: 2,
                        tripStyle: t.preferencesSnapshot?.travelStyle ? [t.preferencesSnapshot.travelStyle] : [],
                        items: t.items?.map((item: any) => ({
                            id: item.id, // Use backend item ID
                            poiId: item.poiId, // Original POI reference for duplicate detection
                            type: 'destination',
                            title: item.snapshotTitle || item.notes || "Item",
                            location: item.snapshotLocation || 'Sri Lanka',
                            image: item.snapshotImageUrl,
                            category: item.snapshotCategory,
                            day: item.dayNumber,
                            time: item.timeBlock,
                            latitude: item.snapshotLat || item.poi?.lat,
                            longitude: item.snapshotLng || item.poi?.lng
                        })) || []
                    }));
                    setTrips(mappedTrips);
                    lastFetchAtRef.current = Date.now();

                    // Clear activeTripId if it no longer exists
                    if (activeTripId && !mappedTrips.some(t => t.id === activeTripId)) {
                        setActiveTrip(null);
                    }
                })
                .catch((err) => {
                    logger.error(err, { context: 'Failed to fetch trips' });
                    setTrips([]);
                })
                .finally(() => {
                    setIsLoading(false);
                    setIsRefreshing(false);
                });
        }
    }, [isOpen, isAuthenticated, trips.length, setTrips, activeTripId, setActiveTrip]);

    const handleSelectTrip = (tripId: string) => {
        setActiveTrip(tripId);
        setIsOpen(false);
    };

    const handleCreateTrip = async () => {
        if (!newTripName.trim()) {
            setError("Please enter a trip name");
            return;
        }

        setIsLoading(true);
        setError("");

        try {
            const newItin = await createItinerary({
                regionSlug: 'galle',
                title: newTripName,
                daysCount: newDuration,
                preferencesSnapshot: { travelStyle: 'SOLO' }
            });

            createTrip(newTripName, newDuration, 2, [], newItin.id);
            setActiveTrip(newItin.id);
            setNewTripName("");
            setNewDuration(3);
            setIsCreatingNew(false);
            setIsOpen(false);
        } catch (err: any) {
            setError(err.message || "Failed to create trip");
        } finally {
            setIsLoading(false);
        }
    };

    const handleLoginRedirect = () => {
        setIsOpen(false);
        if (typeof window !== 'undefined') {
            sessionStorage.setItem('redirectAfterLogin', window.location.pathname);
        }
        router.push('/login');
    };

    const activeTrip = trips.find(t => t.id === activeTripId);
    const itemCount = activeTrip?.items.length || 0;

    return (
        <div className="relative shrink-0" ref={dropdownRef}>
            {/* Cart Icon Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`explore-trip-trigger flex items-center gap-2 px-3 sm:px-4 py-2.5 rounded-full border transition-all ${activeTripId
                    ? "explore-trip-trigger-active"
                    : "explore-trip-trigger-idle"
                    }`}
            >
                <span className="relative inline-flex">
                    <ShoppingBag className="h-4 w-4 sm:h-5 sm:w-5" />
                    {itemCount > 0 && (
                        <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-emerald-400 sm:hidden" />
                    )}
                </span>
                {activeTrip ? (
                    <span className="text-sm font-semibold max-w-[120px] truncate hidden sm:inline">
                        {activeTrip.name}
                    </span>
                ) : (
                    <span className="text-sm font-semibold hidden sm:inline">Trip Cart</span>
                )}
                {itemCount > 0 && (
                    <span className="explore-trip-trigger-count hidden sm:inline-flex text-xs font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center items-center justify-center">
                        {itemCount}
                    </span>
                )}
                <span className="relative inline-flex items-center">
                    <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                    {itemCount > 0 && (
                        <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-emerald-400 sm:hidden" />
                    )}
                </span>
            </button>

            {/* Dropdown Panel */}
            {isOpen && (
                <div className="fixed left-3 right-3 top-[5.25rem] z-[120] w-auto max-h-[72vh] overflow-hidden rounded-2xl border border-base-200 bg-base-100 shadow-2xl animate-in fade-in slide-in-from-top-2 duration-200 sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96 sm:max-w-[90vw] sm:max-h-none">
                    {/* Not Authenticated */}
                    {!authLoading && !isAuthenticated && (
                        <div className="p-6 text-center">
                            <div className="w-12 h-12 mx-auto bg-primary/10 rounded-full flex items-center justify-center mb-3">
                                <LogIn className="w-6 h-6 text-primary" />
                            </div>
                            <h4 className="font-bold text-base-content mb-1">Login Required</h4>
                            <p className="text-sm text-base-content/60 mb-4">
                                Sign in to save destinations to your trip cart.
                            </p>
                            <button
                                onClick={handleLoginRedirect}
                                className="btn btn-primary btn-sm w-full rounded-xl"
                            >
                                <LogIn className="w-4 h-4" /> Sign In
                            </button>
                            <p className="text-xs text-base-content/50 mt-3">
                                No account?{" "}
                                <button
                                    onClick={() => {
                                        setIsOpen(false);
                                        router.push('/register');
                                    }}
                                    className="text-primary font-semibold hover:underline"
                                >
                                    Create free
                                </button>
                            </p>
                        </div>
                    )}

                    {/* Loading */}
                    {isAuthenticated && isLoading && !isCreatingNew && (
                        <div className="p-8 text-center">
                            <div className="loading loading-spinner loading-md text-primary"></div>
                            <p className="text-sm text-base-content/60 mt-2">Loading trips...</p>
                        </div>
                    )}

                    {/* Authenticated - Trip List */}
                    {isAuthenticated && !isLoading && !isCreatingNew && (
                        <div>
                            <div className="p-4 border-b border-base-200">
                                <div className="flex items-center justify-between gap-2">
                                    <h4 className="text-sm font-bold text-base-content/50 uppercase tracking-wider">
                                        Your Trips
                                    </h4>
                                    {isRefreshing && (
                                        <span className="text-[10px] text-base-content/50">Refreshing...</span>
                                    )}
                                </div>
                            </div>

                            {trips.length === 0 ? (
                                <div className="p-6 text-center">
                                    <ShoppingBag className="w-10 h-10 text-base-content/20 mx-auto mb-2" />
                                    <p className="text-sm text-base-content/60">No trips yet</p>
                                    <p className="text-xs text-base-content/40 mt-1">Create one to start adding places!</p>
                                </div>
                            ) : (
                                <div className="max-h-60 overflow-y-auto">
                                    {trips.map(trip => {
                                        const isActive = trip.id === activeTripId;
                                        const isFull = trip.items.length >= trip.maxItemsCapacity;

                                        return (
                                            <button
                                                key={trip.id}
                                                onClick={() => handleSelectTrip(trip.id)}
                                                className={`w-full flex items-start sm:items-center justify-between p-3 sm:p-4 text-left transition-all border-b border-base-100 last:border-b-0 gap-2 ${isActive
                                                    ? "bg-primary/10"
                                                    : "hover:bg-base-200/50"
                                                    }`}
                                            >
                                                <div className="min-w-0 flex-1">
                                                    <div className="font-semibold truncate text-sm flex items-center gap-2 flex-wrap">
                                                        {trip.name}
                                                        {isActive && (
                                                            <span className="badge badge-primary badge-xs whitespace-nowrap">Active</span>
                                                        )}
                                                    </div>
                                                    <div className="text-xs mt-1 flex gap-2 sm:gap-3 text-base-content/50 flex-wrap">
                                                        <span className="flex items-center gap-1">
                                                            <Calendar className="w-3 h-3 shrink-0" /> {trip.durationDays}d
                                                        </span>
                                                        <span className={`flex items-center gap-1 ${isFull ? 'text-error' : ''}`}>
                                                            <MapPin className="w-3 h-3 shrink-0" /> {trip.items.length}/{trip.maxItemsCapacity}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="shrink-0">
                                                    {isActive ? (
                                                        <Check className="w-5 h-5 text-primary" />
                                                    ) : (
                                                        <div className="w-5 h-5 rounded-full border-2 border-base-300" />
                                                    )}
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}

                            <div className="p-3 border-t border-base-200 bg-base-50 space-y-2">
                                {activeTripId && (
                                    <button
                                        onClick={() => {
                                            setIsOpen(false);
                                            router.push(`/planner?trip=${activeTripId}`);
                                        }}
                                        className="btn btn-primary btn-sm w-full rounded-xl"
                                    >
                                        <MapPin className="w-4 h-4" /> Open in Trip Planner
                                    </button>
                                )}
                                <button
                                    onClick={() => setIsCreatingNew(true)}
                                    className="btn btn-outline btn-primary btn-sm w-full rounded-xl"
                                >
                                    <Plus className="w-4 h-4" /> Create New Trip
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Create New Trip Form */}
                    {isAuthenticated && isCreatingNew && (
                        <div className="p-4">
                            <div className="flex items-center justify-between mb-4">
                                <h4 className="font-bold">Create New Trip</h4>
                                <button
                                    onClick={() => {
                                        setIsCreatingNew(false);
                                        setError("");
                                    }}
                                    className="btn btn-ghost btn-xs btn-circle"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {error && (
                                <div className="text-error text-xs mb-3 bg-error/10 px-3 py-2 rounded-lg">
                                    {error}
                                </div>
                            )}

                            <div className="space-y-3">
                                <div>
                                    <label className="text-xs font-semibold text-base-content/70 mb-1 block">
                                        Trip Name
                                    </label>
                                    <input
                                        type="text"
                                        className="input input-bordered input-sm w-full rounded-xl"
                                        placeholder="e.g. Summer Vacation"
                                        value={newTripName}
                                        onChange={(e) => setNewTripName(e.target.value)}
                                        autoFocus
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-base-content/70 mb-1 block">
                                        Duration (Days)
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        max="30"
                                        className="input input-bordered input-sm w-full rounded-xl"
                                        value={newDuration}
                                        onChange={(e) => setNewDuration(parseInt(e.target.value) || 1)}
                                    />
                                </div>
                                <button
                                    onClick={handleCreateTrip}
                                    disabled={isLoading}
                                    className="btn btn-primary btn-sm w-full rounded-xl mt-2"
                                >
                                    {isLoading ? (
                                        <span className="loading loading-spinner loading-xs"></span>
                                    ) : (
                                        <>
                                            <Plus className="w-4 h-4" /> Create Trip
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
});

TripCartDropdown.displayName = 'TripCartDropdown';
