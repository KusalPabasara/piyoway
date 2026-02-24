import { getApiBaseUrl, authenticatedFetch } from "../lib/api-client";
import { TripCartItem } from "../components/planner/tripCartTypes";

interface CreateItineraryPayload {
    regionSlug?: string;
    title: string;
    daysCount: number;
    startDate?: string;
    preferencesSnapshot?: object;
    items?: TripCartItem[];
}

export async function createItinerary(payload: CreateItineraryPayload): Promise<{ id: string }> {
    const response = await authenticatedFetch(`${getApiBaseUrl()}/itineraries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error?.message || "Failed to create itinerary");
    }

    const result = await response.json();
    if (!result.success) {
        throw new Error(result.error?.message || "Failed to create itinerary");
    }

    return result.data;
}

export async function getUserItineraries() {
    const response = await authenticatedFetch(`${getApiBaseUrl()}/itineraries`, {
        method: "GET",
        cache: "no-store",
    });

    if (!response.ok) {
        throw new Error("Failed to fetch user itineraries");
    }

    const result = await response.json();
    if (!result.success) {
        throw new Error(result.error?.message || "Failed to fetch user itineraries");
    }

    return result.data;
}

interface AddItineraryItemPayload {
    dayNumber: number;
    timeBlock: "MORNING" | "AFTERNOON" | "EVENING";
    poiId?: string;
    notes?: string;
    // Snapshot fields for POI data
    snapshotTitle?: string;
    snapshotImageUrl?: string;
    snapshotLocation?: string;
    snapshotCategory?: string;
}

export async function addItineraryItem(itineraryId: string, payload: AddItineraryItemPayload): Promise<{ id: string }> {
    const response = await authenticatedFetch(`${getApiBaseUrl()}/itineraries/${itineraryId}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error?.message || "Failed to add item to itinerary");
    }

    const result = await response.json();
    if (!result.success) {
        throw new Error(result.error?.message || "Failed to add item to itinerary");
    }

    return result.data;
}

export async function deleteItinerary(itineraryId: string): Promise<void> {
    const response = await authenticatedFetch(`${getApiBaseUrl()}/itineraries/${itineraryId}`, {
        method: "DELETE"
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error?.message || "Failed to delete itinerary");
    }
}

export async function deleteAllItineraries(): Promise<void> {
    const response = await authenticatedFetch(`${getApiBaseUrl()}/itineraries/all`, {
        method: "DELETE"
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error?.message || "Failed to delete itineraries");
    }
}

interface UpdateItineraryPayload {
    title?: string;
    daysCount?: number;
    startDate?: string;
    travelers?: number;
    travelPace?: 'RELAXED' | 'MODERATE' | 'ACTIVE';
    startTime?: string;
    budget?: 'LOW' | 'MEDIUM' | 'HIGH';
    guideId?: string | null;
    preferencesSnapshot?: object;
}

export async function updateItinerary(itineraryId: string, payload: UpdateItineraryPayload): Promise<{ id: string; title: string; daysCount: number }> {
    const response = await authenticatedFetch(`${getApiBaseUrl()}/itineraries/${itineraryId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error?.message || "Failed to update itinerary");
    }

    const result = await response.json();
    if (!result.success) {
        throw new Error(result.error?.message || "Failed to update itinerary");
    }

    return result.data;
}

export async function checkDuplicateTripName(title: string, excludeId?: string): Promise<boolean> {
    const params = new URLSearchParams({ title });
    if (excludeId) params.append('excludeId', excludeId);

    const response = await authenticatedFetch(`${getApiBaseUrl()}/itineraries/check-duplicate?${params.toString()}`, {
        method: "GET",
    });

    if (!response.ok) {
        // If check fails, allow creation (better UX than blocking)
        return false;
    }

    const result = await response.json();
    return result.data?.isDuplicate || false;
}

export async function deleteItineraryItem(itineraryId: string, itemId: string): Promise<void> {
    const response = await authenticatedFetch(`${getApiBaseUrl()}/itineraries/${itineraryId}/items/${itemId}`, {
        method: "DELETE"
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error?.message || "Failed to delete item");
    }
}

export async function getItinerary(itineraryId: string): Promise<any> {
    // Add timestamp to bust browser cache
    const cacheBuster = `?_t=${Date.now()}`;
    const response = await authenticatedFetch(`${getApiBaseUrl()}/itineraries${cacheBuster}`, {
        method: "GET",
        cache: "no-store",
        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache"
        }
    });

    if (!response.ok) {
        throw new Error("Failed to fetch itinerary");
    }

    const result = await response.json();
    if (!result.success) {
        throw new Error(result.error?.message || "Failed to fetch itinerary");
    }

    // Find the specific itinerary
    const itineraries = result.data || [];
    return itineraries.find((it: any) => it.id === itineraryId) || null;
}

interface UpdateItineraryItemPayload {
    dayNumber?: number;
    timeBlock?: 'MORNING' | 'AFTERNOON' | 'EVENING';
    sortOrder?: number;
    notes?: string;
}

export async function updateItineraryItem(
    itineraryId: string,
    itemId: string,
    payload: UpdateItineraryItemPayload
): Promise<{ id: string; dayNumber: number; timeBlock: string; sortOrder: number }> {
    const response = await authenticatedFetch(`${getApiBaseUrl()}/itineraries/${itineraryId}/items/${itemId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error?.message || "Failed to update item");
    }

    const result = await response.json();
    if (!result.success) {
        throw new Error(result.error?.message || "Failed to update item");
    }

    return result.data;
}

export interface Guide {
    id: string;
    name: string;
    image: string;
    languages: string[];
    specialization: string;
    experience: string;
    rating: number;
    pricingRange: string;
    description: string;
}

export async function getGuides(regionSlug: string = 'galle'): Promise<Guide[]> {
    const response = await fetch(`${getApiBaseUrl()}/regions/${regionSlug}/listings?type=GUIDE`, {
        method: "GET",
        cache: "no-store",
    });

    if (!response.ok) {
        throw new Error("Failed to fetch guides");
    }

    const result = await response.json();
    if (!result.success) {
        throw new Error(result.error?.message || "Failed to fetch guides");
    }

    return result.data?.items || [];
}
