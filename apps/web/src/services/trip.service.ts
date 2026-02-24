import { getApiBaseUrl } from "../lib/api-client";
import { TripCartItem } from "../components/planner/tripCartTypes";

interface CreateItineraryPayload {
    regionSlug: string;
    title: string;
    daysCount: number;
    startDate?: string;
    preferencesSnapshot?: object;
    items?: TripCartItem[];
}

export async function createItinerary(payload: CreateItineraryPayload): Promise<{ id: string }> {
    const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;

    if (!token) {
        throw new Error("User must be logged in to create an itinerary");
    }

    const response = await fetch(`${getApiBaseUrl()}/itineraries`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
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
    const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;

    if (!token) {
        throw new Error("User must be logged in to fetch itineraries");
    }

    const response = await fetch(`${getApiBaseUrl()}/itineraries`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`
        },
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
}

export async function addItineraryItem(itineraryId: string, payload: AddItineraryItemPayload): Promise<{ id: string }> {
    const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;

    if (!token) {
        throw new Error("User must be logged in to modify an itinerary");
    }

    const response = await fetch(`${getApiBaseUrl()}/itineraries/${itineraryId}/items`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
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
