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
