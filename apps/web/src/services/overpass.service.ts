/**
 * Overpass API utility for fetching nearby amenities from OpenStreetMap.
 * Fully free — no API key required.
 */

const OVERPASS_API = 'https://overpass-api.de/api/interpreter';

interface OverpassElement {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

export interface NearbyResult {
  name: string;
  type: string;
  lat: string;
  lng: string;
  phone: string;
  address: string;
  distance: string;
}

export interface HotelResult {
  name: string;
  price: string;
  rating: string;
  image: string;
}

export interface RestaurantResult {
  name: string;
  cuisine: string;
  rating: string;
}

function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function buildAddress(tags: Record<string, string>): string {
  const parts = [
    tags['addr:housenumber'],
    tags['addr:street'],
    tags['addr:city'] || tags['addr:town'] || tags['addr:village'],
  ].filter(Boolean);
  return parts.join(', ');
}

async function queryOverpass(query: string): Promise<OverpassElement[]> {
  const res = await fetch(OVERPASS_API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `data=${encodeURIComponent(query)}`,
  });
  if (!res.ok) throw new Error('Overpass API request failed');
  const data = await res.json();
  return data.elements || [];
}

// Map of our service types to OSM amenity tags
const SERVICE_TYPE_MAP: Record<string, string[]> = {
  police: ['amenity=police'],
  tourist_police: ['amenity=police'],
  hospital: ['amenity=hospital', 'amenity=clinic'],
  pharmacy: ['amenity=pharmacy'],
  atm: ['amenity=atm', 'amenity=bank'],
  fire_station: ['amenity=fire_station'],
};

/**
 * Fetch nearby essential services (police, hospital, pharmacy, ATM, fire station)
 * within a given radius (default 10km) of a coordinate.
 */
export async function fetchNearbyServices(
  lat: number,
  lng: number,
  radiusMeters = 10000
): Promise<NearbyResult[]> {
  // Build a union query for all service amenity types
  const amenityFilters = Object.entries(SERVICE_TYPE_MAP)
    .flatMap(([, osmTags]) => osmTags)
    .filter((v, i, a) => a.indexOf(v) === i) // dedupe
    .map((tag) => {
      const [key, value] = tag.split('=');
      return `node["${key}"="${value}"](around:${radiusMeters},${lat},${lng});`;
    })
    .join('\n');

  const query = `
    [out:json][timeout:15];
    (
      ${amenityFilters}
    );
    out body;
  `;

  const elements = await queryOverpass(query);

  return elements
    .filter((el) => el.tags?.name)
    .map((el) => {
      const elLat = el.lat || el.center?.lat || 0;
      const elLng = el.lon || el.center?.lon || 0;
      const dist = haversineDistance(lat, lng, elLat, elLng);
      const tags = el.tags || {};

      // Determine our internal service type from OSM amenity
      let serviceType = 'police';
      const amenity = tags.amenity || '';
      if (amenity === 'hospital' || amenity === 'clinic') serviceType = 'hospital';
      else if (amenity === 'pharmacy') serviceType = 'pharmacy';
      else if (amenity === 'atm' || amenity === 'bank') serviceType = 'atm';
      else if (amenity === 'fire_station') serviceType = 'fire_station';
      else if (amenity === 'police') serviceType = 'police';

      return {
        name: tags.name,
        type: serviceType,
        lat: elLat.toString(),
        lng: elLng.toString(),
        phone: tags.phone || tags['contact:phone'] || '',
        address: buildAddress(tags),
        distance: dist < 1 ? `${Math.round(dist * 1000)} m` : `${dist.toFixed(1)} km`,
      };
    })
    .sort((a, b) => {
      const dA = parseFloat(a.distance);
      const dB = parseFloat(b.distance);
      return dA - dB;
    })
    .slice(0, 20); // Limit results
}

/**
 * Fetch nearby hotels/guesthouses within a radius of a coordinate.
 */
export async function fetchNearbyHotels(
  lat: number,
  lng: number,
  radiusMeters = 10000
): Promise<HotelResult[]> {
  const query = `
    [out:json][timeout:15];
    (
      node["tourism"="hotel"](around:${radiusMeters},${lat},${lng});
      node["tourism"="guest_house"](around:${radiusMeters},${lat},${lng});
      node["tourism"="hostel"](around:${radiusMeters},${lat},${lng});
      way["tourism"="hotel"](around:${radiusMeters},${lat},${lng});
      way["tourism"="guest_house"](around:${radiusMeters},${lat},${lng});
    );
    out center body;
  `;

  const elements = await queryOverpass(query);

  return elements
    .filter((el) => el.tags?.name)
    .map((el) => {
      const tags = el.tags || {};
      // Stars tag is sometimes available
      const stars = tags.stars || '';
      return {
        name: tags.name,
        price: '',
        rating: stars || '',
        image: '',
      };
    })
    .slice(0, 15);
}

/**
 * Fetch nearby restaurants/cafes within a radius of a coordinate.
 */
export async function fetchNearbyRestaurants(
  lat: number,
  lng: number,
  radiusMeters = 10000
): Promise<RestaurantResult[]> {
  const query = `
    [out:json][timeout:15];
    (
      node["amenity"="restaurant"](around:${radiusMeters},${lat},${lng});
      node["amenity"="cafe"](around:${radiusMeters},${lat},${lng});
      node["amenity"="fast_food"](around:${radiusMeters},${lat},${lng});
      way["amenity"="restaurant"](around:${radiusMeters},${lat},${lng});
    );
    out center body;
  `;

  const elements = await queryOverpass(query);

  return elements
    .filter((el) => el.tags?.name)
    .map((el) => {
      const tags = el.tags || {};
      return {
        name: tags.name,
        cuisine: tags.cuisine || '',
        rating: '',
      };
    })
    .slice(0, 15);
}
