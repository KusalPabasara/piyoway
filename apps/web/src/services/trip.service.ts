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
    snapshotLat?: number;
    snapshotLng?: number;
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
    // Use dedicated GET by ID endpoint
    const response = await authenticatedFetch(`${getApiBaseUrl()}/itineraries/${itineraryId}`, {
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

    return result.data;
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
    specializationAreas?: string[];
    workingAreas?: string[];
    islandWide?: boolean;
    experience: string;
    experienceStartYear?: number;
    rating: number;
    email?: string;
    phone?: string;
    whatsapp?: string;
    contactPreference?: string;
    pricingRange: string;
    pricingAmount?: number;
    pricingCurrency?: string;
    pricingUnit?: string;
    bio?: string;
    description: string;
}

export async function getGuides(regionSlug: string = 'galle'): Promise<Guide[]> {
    const response = await fetch(`${getApiBaseUrl()}/regions/${regionSlug}/listings?type=GUIDE&page=1&limit=50`, {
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

// ────────── AI Trip Generation ──────────

export interface GenerateTripPayload {
    title: string;
    daysCount: number;
    startDate?: string;
    travelStyle: 'SOLO' | 'COUPLE' | 'GROUP' | 'FAMILY';
    preferences: string[];
    budget: 'LOW' | 'MEDIUM' | 'HIGH';
    travelPace: 'RELAXED' | 'MODERATE' | 'ACTIVE';
    travelers?: number;
    startLat?: number;
    startLng?: number;
    endLat?: number;
    endLng?: number;
    regionSlug?: string;
}

export interface GeneratedDayBreakdown {
    day: number;
    items: GeneratedItemResult[];
    totalDistKm: number;
    totalTimeMin: number;
}

export interface GeneratedItemResult {
    poiId: string;
    title: string;
    dayNumber: number;
    timeBlock: 'MORNING' | 'AFTERNOON' | 'EVENING';
    sortOrder: number;
    durationMin: number;
    travelFromPrevMin: number;
    distFromPrevKm: number;
    score: number;
    reason: string;
    lat: number;
    lng: number;
    categorySlug: string;
    description?: string;
    shortDesc?: string;
    images?: string[];
}

export interface GenerateTripResult {
    itinerary: any;
    generationResult: {
        totalDistanceKm: number;
        summary: string;
        dayBreakdown: GeneratedDayBreakdown[];
    };
}

export async function generateTrip(payload: GenerateTripPayload): Promise<GenerateTripResult> {
    const response = await authenticatedFetch(`${getApiBaseUrl()}/itineraries/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error?.message || "Failed to generate trip");
    }

    const result = await response.json();
    if (!result.success) {
        throw new Error(result.error?.message || "Failed to generate trip");
    }

    return result.data;
}

export interface RecalculateTripPayload {
    lockedItems: { poiId: string; dayNumber: number; sortOrder: number }[];
    daysCount: number;
    travelStyle: 'SOLO' | 'COUPLE' | 'GROUP' | 'FAMILY';
    preferences: string[];
    budget: 'LOW' | 'MEDIUM' | 'HIGH';
    travelPace: 'RELAXED' | 'MODERATE' | 'ACTIVE';
    startLat?: number;
    startLng?: number;
}

export async function recalculateTrip(itineraryId: string, payload: RecalculateTripPayload): Promise<GenerateTripResult> {
    const response = await authenticatedFetch(`${getApiBaseUrl()}/itineraries/${itineraryId}/recalculate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error?.message || "Failed to recalculate trip");
    }

    const result = await response.json();
    if (!result.success) {
        throw new Error(result.error?.message || "Failed to recalculate trip");
    }

    return result.data;
}

// ────────── AI Chat ──────────

export interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
}

export interface ChatResponse {
    reply: string;
    sources: string[];
    provider: 'groq' | 'gemini' | 'fallback';
}

export async function sendChatMessage(message: string, history?: ChatMessage[]): Promise<ChatResponse> {
    const response = await authenticatedFetch(`${getApiBaseUrl()}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, history }),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error?.message || "Failed to send message");
    }

    const result = await response.json();
    if (!result.success) {
        throw new Error(result.error?.message || "Failed to send message");
    }

    return result.data;
}

// ────────── Route Optimization ──────────

// ────────── Update Trip Status ──────────

export async function updateTripStatus(itineraryId: string, status: 'PLANNING' | 'ACTIVE' | 'COMPLETED'): Promise<{ id: string; status: string }> {
    const response = await authenticatedFetch(`${getApiBaseUrl()}/itineraries/${itineraryId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error?.message || "Failed to update trip status");
    }

    const result = await response.json();
    if (!result.success) {
        throw new Error(result.error?.message || "Failed to update trip status");
    }

    return result.data;
}

export interface OptimizeTripResult {
    itinerary: any;
    optimization: {
        totalDistanceKm: number;
        totalTravelMin: number;
        reasoning: {
            algorithm: string;
            steps: string[];
            improvements: string[];
            constraints: string[];
        };
        dayBreakdown: Array<{
            day: number;
            items?: Array<{ title: string }>;
            totalDistKm: number;
            totalTravelMin?: number;
            totalTimeMin?: number;
            startTransferKm?: number;
            startTransferMin?: number;
            endTransferKm?: number;
            endTransferMin?: number;
            transferNotes?: string[];
        }>;
        assignments: Array<{
            itemId: string;
            dayNumber: number;
            timeBlock: string;
            sortOrder: number;
            reason: string;
        }>;
        overflow?: Array<{
            itemId: string;
            title: string;
            reason: string;
            locked: boolean;
        }>;
        stayRecommendations?: Array<{
            day: number;
            area: string;
            lat: number;
            lng: number;
            reason: string;
        }>;
        overflowRecommendation?: {
            additionalDaysNeeded: number;
            recommendedTotalDays: number;
        } | null;
    };
}

export async function optimizeTrip(
    itineraryId: string,
    lockedItemIds: string[] = [],
    anchors?: {
        startLat?: number;
        startLng?: number;
        endLat?: number;
        endLng?: number;
        transferDayMaxSightseeing?: 1 | 2;
    }
): Promise<OptimizeTripResult> {
    const response = await authenticatedFetch(`${getApiBaseUrl()}/itineraries/${itineraryId}/optimize`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            lockedItemIds,
            startLat: anchors?.startLat,
            startLng: anchors?.startLng,
            endLat: anchors?.endLat,
            endLng: anchors?.endLng,
            transferDayMaxSightseeing: anchors?.transferDayMaxSightseeing,
        }),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error?.message || "Failed to optimize trip");
    }

    const result = await response.json();
    if (!result.success) {
        throw new Error(result.error?.message || "Failed to optimize trip");
    }

    return result.data;
}

// ────────── AI Place Suggestions ──────────

export interface PlaceSuggestion {
    id: string;
    title: string;
    categorySlug: string;
    tags: string[];
    lat: number;
    lng: number;
    durationMin: number;
    priceLevel: string;
    bestTime?: string;
    images: string[];
    shortDesc?: string;
    description?: string;
    score: number;
    reason: string;
    complementsExisting: string;
}

export async function getTripSuggestions(itineraryId: string, limit = 5): Promise<PlaceSuggestion[]> {
    const response = await authenticatedFetch(`${getApiBaseUrl()}/itineraries/${itineraryId}/suggestions?limit=${limit}`, {
        method: "GET",
        cache: "no-store",
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error?.message || "Failed to get suggestions");
    }

    const result = await response.json();
    if (!result.success) {
        throw new Error(result.error?.message || "Failed to get suggestions");
    }

    return result.data;
}
