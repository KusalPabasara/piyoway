import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { TripCartData, TripCartItem } from '../components/planner/tripCartTypes';

// Extended TripCartData specifically for the store to hold metadata
export interface StoreTripData extends TripCartData {
    id: string; // Unique ID for the trip instance
    backendItineraryId?: string; // Backend itinerary ID after creation
    durationDays: number;
    travelers: number;
    maxItemsCapacity: number;
    currentStep: number; // 1: Setup, 2: Add Places, 3: Organize, 4: Review
    tripStyle: string[];
}

interface TripState {
    // Multi-Trip State
    trips: StoreTripData[];
    activeTripId: string | null;

    // Derived quick-access helpers (computed dynamically in components usually, but helpful here)
    hasActiveTrip: boolean;

    // Actions
    createTrip: (name: string, days: number, travelers: number, tripStyle?: string[], overrideId?: string) => string; // Returns new trip ID
    setActiveTrip: (id: string | null) => void;
    deleteTrip: (id: string) => void;
    setTrips: (trips: StoreTripData[]) => void;
    setTripStep: (step: number, targetTripId?: string) => void;

    // Item Actions (operates on activeTripId, or specific trip if passed)
    addItem: (item: TripCartItem, targetTripId?: string) => { success: boolean; error?: string };
    removeItem: (itemId: string, targetTripId?: string) => void;
    updateItem: (itemId: string, updates: Partial<TripCartItem>, targetTripId?: string) => void;
    setCartName: (name: string, targetTripId?: string) => void;
    resetCart: () => void;
}

const ITEMS_PER_DAY = 3; // Basic heuristic

export const useTripCartStore = create<TripState>()(
    persist(
        (set, get) => ({
            trips: [],
            activeTripId: null,
            hasActiveTrip: false,

            createTrip: (name, days, travelers, tripStyle = [], overrideId?) => {
                const newId = overrideId || crypto.randomUUID();
                const newTrip: StoreTripData = {
                    id: newId,
                    name: name,
                    items: [],
                    durationDays: days,
                    travelers: travelers,
                    maxItemsCapacity: days * ITEMS_PER_DAY,
                    currentStep: 1,
                    tripStyle,
                    backendItineraryId: overrideId // Store backend ID when provided
                };

                set((state) => ({
                    trips: [...state.trips, newTrip],
                    activeTripId: newId, // Auto-select newly created trip
                    hasActiveTrip: true
                }));

                return newId;
            },

            setActiveTrip: (id) => {
                const exists = get().trips.some(t => t.id === id);
                if (exists || id === null) {
                    set({
                        activeTripId: id,
                        hasActiveTrip: id !== null
                    });
                }
            },

            deleteTrip: (id) => {
                set((state) => {
                    const newTrips = state.trips.filter(t => t.id !== id);
                    // If we just deleted the active trip, reset activeTripId
                    const newActiveId = state.activeTripId === id
                        ? (newTrips.length > 0 ? newTrips[0].id : null)
                        : state.activeTripId;

                    return {
                        trips: newTrips,
                        activeTripId: newActiveId,
                        hasActiveTrip: newActiveId !== null
                    };
                });
            },

            setTrips: (newTrips) => {
                const currentActiveId = get().activeTripId;
                const hasCurrentActive = !!currentActiveId && newTrips.some((trip) => trip.id === currentActiveId);
                const nextActiveId = hasCurrentActive
                    ? currentActiveId
                    : (newTrips.length > 0 ? newTrips[0].id : null);

                set({
                    trips: newTrips,
                    activeTripId: nextActiveId,
                    hasActiveTrip: nextActiveId !== null,
                });
            },

            setTripStep: (step, targetTripId) => {
                const state = get();
                const tripIdToUse = targetTripId || state.activeTripId;
                if (!tripIdToUse) return;

                const tripIndex = state.trips.findIndex(t => t.id === tripIdToUse);
                if (tripIndex === -1) return;

                const trip = state.trips[tripIndex];
                const updatedTrips = [...state.trips];
                updatedTrips[tripIndex] = {
                    ...trip,
                    currentStep: step
                };

                set({ trips: updatedTrips });
            },

            addItem: (item, targetTripId) => {
                const state = get();
                const tripIdToUse = targetTripId || state.activeTripId;

                if (!tripIdToUse) {
                    return { success: false, error: 'NO_ACTIVE_TRIP' };
                }

                const tripIndex = state.trips.findIndex(t => t.id === tripIdToUse);
                if (tripIndex === -1) return { success: false, error: 'TRIP_NOT_FOUND' };

                const trip = state.trips[tripIndex];

                // Block if item already exists in this specific trip (check both id and poiId)
                if (trip.items.some(i => i.id === item.id || (item.poiId && i.poiId === item.poiId))) {
                    return { success: false, error: 'ALREADY_EXISTS' };
                }

                // Check capacity constraint
                if (trip.items.length >= trip.maxItemsCapacity) {
                    return { success: false, error: 'CAPACITY_REACHED' };
                }

                // Update the specific trip inside the array
                const updatedTrips = [...state.trips];
                updatedTrips[tripIndex] = {
                    ...trip,
                    items: [...trip.items, item]
                };

                set({ trips: updatedTrips });
                return { success: true };
            },

            removeItem: (itemId, targetTripId) => {
                const state = get();
                const tripIdToUse = targetTripId || state.activeTripId;
                if (!tripIdToUse) return;

                const tripIndex = state.trips.findIndex(t => t.id === tripIdToUse);
                if (tripIndex === -1) return;

                const trip = state.trips[tripIndex];
                const updatedTrips = [...state.trips];
                updatedTrips[tripIndex] = {
                    ...trip,
                    items: trip.items.filter((item) => item.id !== itemId)
                };

                set({ trips: updatedTrips });
            },

            updateItem: (itemId, updates, targetTripId) => {
                const state = get();
                const tripIdToUse = targetTripId || state.activeTripId;
                if (!tripIdToUse) return;

                const tripIndex = state.trips.findIndex(t => t.id === tripIdToUse);
                if (tripIndex === -1) return;

                const trip = state.trips[tripIndex];
                const updatedTrips = [...state.trips];
                updatedTrips[tripIndex] = {
                    ...trip,
                    items: trip.items.map((item) =>
                        item.id === itemId ? { ...item, ...updates } : item
                    )
                };

                set({ trips: updatedTrips });
            },

            setCartName: (name, targetTripId) => {
                const state = get();
                const tripIdToUse = targetTripId || state.activeTripId;
                if (!tripIdToUse) return;

                const tripIndex = state.trips.findIndex(t => t.id === tripIdToUse);
                if (tripIndex === -1) return;

                const trip = state.trips[tripIndex];
                const updatedTrips = [...state.trips];
                updatedTrips[tripIndex] = {
                    ...trip,
                    name: name
                };

                set({ trips: updatedTrips });
            },

            resetCart: () => {
                set({
                    trips: [],
                    activeTripId: null,
                    hasActiveTrip: false
                });
            },
        }),
        {
            name: 'piyoway-trip-cart-storage-v2', // Change name to prevent crashing from old invalid localstorage
        }
    ),
);
