/**
 * POI Lookup Utility
 * 
 * This utility allows looking up fresh POI data from the local data files
 * by matching against stored snapshot titles. This ensures that when you update
 * images or other POI data in attractions.ts, the changes are reflected
 * in existing itinerary items (while falling back to snapshots for unknown items).
 * 
 * USAGE:
 * - Import `enrichItineraryItem(item)` or `findPoiByTitle(title)`
 * - Use enriched data in components for fresh images/data
 */

import { POIS } from '../data/attractions';
import { DISCOVER_CONTENT } from '../data';

export interface ItineraryItemData {
    id: string;
    snapshotTitle?: string;
    snapshotImageUrl?: string;
    snapshotLocation?: string;
    snapshotCategory?: string;
    dayNumber: number;
    timeBlock: 'MORNING' | 'AFTERNOON' | 'EVENING';
    notes?: string;
}

export interface EnrichedPoiData {
    title: string;
    image: string;
    location: string;
    category: string;
    isFromFreshData: boolean;
}

/**
 * Normalize a title for comparison (lowercase, trim, remove extra spaces)
 */
function normalizeTitle(title: string): string {
    return title.toLowerCase().trim().replace(/\s+/g, ' ');
}

/**
 * Find a POI by exact or fuzzy title match.
 * Checks both POIS (attractions) and full DISCOVER_CONTENT for broader coverage.
 * 
 * @param title - The snapshot title to search for
 * @returns The matching POI or undefined
 */
export function findPoiByTitle(title: string | undefined) {
    if (!title) return undefined;

    const normalizedSearch = normalizeTitle(title);

    // First try exact match in POIS
    let match = POIS.find(poi => normalizeTitle(poi.title) === normalizedSearch);
    if (match) return match;

    // Try partial match (title contains or is contained)
    match = POIS.find(poi =>
        normalizeTitle(poi.title).includes(normalizedSearch) ||
        normalizedSearch.includes(normalizeTitle(poi.title))
    );
    if (match) return match;

    // Try in full DISCOVER_CONTENT as fallback
    const contentMatch = DISCOVER_CONTENT.find(item =>
        normalizeTitle(item.title) === normalizedSearch ||
        normalizeTitle(item.title).includes(normalizedSearch) ||
        normalizedSearch.includes(normalizeTitle(item.title))
    );

    return contentMatch;
}

/**
 * Get fresh data for an itinerary item by looking up the POI.
 * Returns fresh data if found, otherwise uses snapshot data as fallback.
 * 
 * @param item - The itinerary item with snapshot data
 * @returns Enriched POI data with fresh images if available
 */
export function enrichItineraryItem(item: ItineraryItemData): EnrichedPoiData {
    const freshPoi = findPoiByTitle(item.snapshotTitle);

    if (freshPoi) {
        // Use fresh data from local POI files
        return {
            title: freshPoi.title,
            image: freshPoi.image,
            location: freshPoi.region || freshPoi.location || item.snapshotLocation || 'Sri Lanka',
            category: freshPoi.category || item.snapshotCategory || 'attraction',
            isFromFreshData: true,
        };
    }

    // Fallback to snapshot data
    return {
        title: item.snapshotTitle || 'Unnamed Place',
        image: item.snapshotImageUrl || '',
        location: item.snapshotLocation || 'Sri Lanka',
        category: item.snapshotCategory || 'attraction',
        isFromFreshData: false,
    };
}

/**
 * Enrich multiple itinerary items at once.
 * 
 * @param items - Array of itinerary items
 * @returns Array of enriched items with fresh data where available
 */
export function enrichItineraryItems(items: ItineraryItemData[]): (ItineraryItemData & { enriched: EnrichedPoiData })[] {
    return items.map(item => ({
        ...item,
        enriched: enrichItineraryItem(item),
    }));
}
