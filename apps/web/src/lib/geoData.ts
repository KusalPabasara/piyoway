export type CountryGeoData = {
    lat: number;
    lng: number;
    name: string;
};

// Fixed destination coordinates
export const SRI_LANKA_GEO: CountryGeoData = {
    lat: 7.8731,
    lng: 80.7718,
    name: "Sri Lanka"
};

// Coordinates for supported origin countries
export const COUNTRY_COORDINATES: Record<string, CountryGeoData> = {
    "Australia": { lat: -25.2744, lng: 133.7751, name: "Australia" },
    "Canada": { lat: 56.1304, lng: -106.3468, name: "Canada" },
    "China": { lat: 35.8617, lng: 104.1954, name: "China" },
    "France": { lat: 46.2276, lng: 2.2137, name: "France" },
    "Germany": { lat: 51.1657, lng: 10.4515, name: "Germany" },
    "India": { lat: 20.5937, lng: 78.9629, name: "India" },
    "Italy": { lat: 41.8719, lng: 12.5674, name: "Italy" },
    "Japan": { lat: 36.2048, lng: 138.2529, name: "Japan" },
    "Russia": { lat: 61.5240, lng: 105.3188, name: "Russia" },
    "United Kingdom": { lat: 55.3781, lng: -3.4360, name: "United Kingdom" },
    "United States": { lat: 37.0902, lng: -95.7129, name: "United States" }
};

/**
 * Calculates straight line distance between two points in km using the Haversine formula
 */
export function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c);
}

/**
 * Estimates flight time in hours assuming an average cruise speed of 850 km/h plus 1 hour for takeoff/landing
 */
export function estimateFlightTimeHours(distanceKm: number): number {
    if (distanceKm === 0) return 0;
    const cruiseSpeedKmph = 850;
    const bufferHours = 1; // Takeoff, landing, taxi

    const totalHours = (distanceKm / cruiseSpeedKmph) + bufferHours;
    return Number(totalHours.toFixed(1));
}
