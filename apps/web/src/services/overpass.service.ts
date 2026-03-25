/**
 * Overpass API utility for fetching nearby amenities from OpenStreetMap.
 * Fully free — no API key required.
 * Uses multiple fallback endpoints and retry logic for reliability.
 */

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
];

const MAX_SUGGESTIONS = 10;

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
  lat: string;
  lng: string;
  distance: string;
  address: string;
  website: string;
}

export interface RestaurantResult {
  name: string;
  cuisine: string;
  rating: string;
  lat: string;
  lng: string;
  distance: string;
  address: string;
  phone: string;
  website: string;
}

export interface StayDiningResult {
  name: string;
  type: 'hotel' | 'guest_house' | 'hostel' | 'restaurant' | 'cafe';
  price: string;
  rating: string;
  image: string;
  cuisine: string;
  lat: string;
  lng: string;
  distance: string;
  address: string;
  phone: string;
  website: string;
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

/** Booking platform brand keywords to filter out — we want the hotel's own website.
 *  Uses brand names (not full domains) to catch all localized TLDs
 *  e.g. airbnb.com, airbnb.co.uk, airbnb.co.in all matched by 'airbnb.' */
const BOOKING_BRANDS = [
  'airbnb.', 'booking.com', 'agoda.', 'expedia.', 'hotels.com',
  'trivago.', 'hostelworld.', 'trip.com', 'makemytrip.', 'goibibo.',
  'tripadvisor.', 'kayak.', 'priceline.', 'vrbo.', 'traveloka.',
  'yatra.', 'despegar.', 'orbitz.', 'hotwire.', 'lastminute.',
];

/** Returns the hotel/restaurant's own private website, filtering out booking platforms */
function getPrivateWebsite(tags: Record<string, string>): string {
  const candidates = [
    tags.website,
    tags['contact:website'],
    tags.url,
  ].filter(Boolean) as string[];

  for (const url of candidates) {
    const lower = url.toLowerCase();
    const isBookingPlatform = BOOKING_BRANDS.some(brand => lower.includes(brand));
    if (!isBookingPlatform) return url;
  }
  return '';
}

function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function normalizeName(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

function dedupeNearbyResults(items: NearbyResult[]) {
  const seen = new Set<string>();
  const result: NearbyResult[] = [];
  for (const item of items) {
    const lat = parseFloat(item.lat || '0');
    const lng = parseFloat(item.lng || '0');
    const key = [
      normalizeName(item.name || ''),
      item.type || '',
      Math.round(lat * 10000),
      Math.round(lng * 10000),
    ].join('|');
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(item);
  }
  return result;
}

function limitResults<T>(items: T[], max = MAX_SUGGESTIONS) {
  return items.length > max ? items.slice(0, max) : items;
}

async function queryOverpass(query: string): Promise<OverpassElement[]> {
  let lastError: Error | null = null;

  for (const endpoint of OVERPASS_ENDPOINTS) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 20000);

        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: `data=${encodeURIComponent(query)}`,
          signal: controller.signal,
        });
        clearTimeout(timeout);

        if (res.status === 429) {
          // Rate limited — wait then retry on next endpoint
          if (attempt === 0) { await delay(2000); continue; }
          break; // move to next endpoint
        }

        if (res.status === 504 || res.status === 503) {
          // Gateway timeout / service unavailable — try next endpoint
          break;
        }

        if (!res.ok) {
          lastError = new Error(`Overpass API returned ${res.status}`);
          break;
        }

        const data = await res.json();
        return data.elements || [];
      } catch (err: any) {
        lastError = err;
        if (err.name === 'AbortError') break; // timeout, try next endpoint
        if (attempt === 0) { await delay(1000); continue; }
        break;
      }
    }
  }

  throw lastError || new Error('All Overpass API endpoints failed');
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

const SHOPPING_TYPE_MAP: Record<string, string[]> = {
  shopping_mall: ['shop=mall', 'shop=department_store', 'shop=supermarket'],
  market: ['amenity=marketplace', 'shop=marketplace'],
  souvenir: ['shop=souvenir', 'tourism=gift_shop'],
  handicraft: ['shop=craft', 'shop=handicraft', 'craft'],
  tea_spice_shop: ['shop=tea', 'shop=spices', 'shop=herbalist'],
};

function buildOverpassFilters(tags: string[], lat: number, lng: number, radiusMeters: number) {
  return tags
    .filter((v, i, a) => a.indexOf(v) === i)
    .map((tag) => {
      if (!tag.includes('=')) {
        return `node["${tag}"](around:${radiusMeters},${lat},${lng});`;
      }
      const [key, value] = tag.split('=');
      return `node["${key}"="${value}"](around:${radiusMeters},${lat},${lng});`;
    })
    .join('\n');
}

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
  const amenityFilters = buildOverpassFilters(
    Object.entries(SERVICE_TYPE_MAP).flatMap(([, osmTags]) => osmTags),
    lat,
    lng,
    radiusMeters
  );

  const query = `
    [out:json][timeout:25];
    (
      ${amenityFilters}
    );
    out body;
  `;

  const elements = await queryOverpass(query);

  const sorted = elements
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
    });

  // Limit to closest 3 per service type for manageable results
  const grouped: Record<string, NearbyResult[]> = {};
  for (const item of dedupeNearbyResults(sorted)) {
    if (!grouped[item.type]) grouped[item.type] = [];
    if (grouped[item.type].length < 3) grouped[item.type].push(item);
  }
  return limitResults(Object.values(grouped).flat());
}

/**
 * Fetch nearby shopping places within a given radius (default 10km).
 */
export async function fetchNearbyShopping(
  lat: number,
  lng: number,
  radiusMeters = 10000
): Promise<NearbyResult[]> {
  const shoppingFilters = buildOverpassFilters(
    Object.entries(SHOPPING_TYPE_MAP).flatMap(([, osmTags]) => osmTags),
    lat,
    lng,
    radiusMeters
  );

  const query = `
    [out:json][timeout:25];
    (
      ${shoppingFilters}
    );
    out body;
  `;

  const elements = await queryOverpass(query);

  const sorted = elements
    .filter((el) => el.tags?.name)
    .map((el) => {
      const elLat = el.lat || el.center?.lat || 0;
      const elLng = el.lon || el.center?.lon || 0;
      const dist = haversineDistance(lat, lng, elLat, elLng);
      const tags = el.tags || {};

      const shop = tags.shop || '';
      const amenity = tags.amenity || '';
      const tourism = tags.tourism || '';
      const craft = tags.craft || '';

      let shoppingType = 'shopping_mall';
      if (amenity === 'marketplace' || shop === 'marketplace') shoppingType = 'market';
      else if (shop === 'souvenir' || tourism === 'gift_shop') shoppingType = 'souvenir';
      else if (shop === 'craft' || shop === 'handicraft' || craft) shoppingType = 'handicraft';
      else if (shop === 'tea' || shop === 'spices' || shop === 'herbalist') shoppingType = 'tea_spice_shop';
      else if (shop === 'mall' || shop === 'department_store' || shop === 'supermarket') shoppingType = 'shopping_mall';

      return {
        name: tags.name,
        type: shoppingType,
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
    });

  const grouped: Record<string, NearbyResult[]> = {};
  for (const item of dedupeNearbyResults(sorted)) {
    if (!grouped[item.type]) grouped[item.type] = [];
    if (grouped[item.type].length < 3) grouped[item.type].push(item);
  }
  return limitResults(Object.values(grouped).flat());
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
    [out:json][timeout:25];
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
      const elLat = el.lat || el.center?.lat || 0;
      const elLng = el.lon || el.center?.lon || 0;
      const dist = haversineDistance(lat, lng, elLat, elLng);
      const stars = tags.stars || '';
      return {
        name: tags.name,
        price: '',
        rating: stars || '',
        image: '',
        lat: elLat.toString(),
        lng: elLng.toString(),
        distance: dist < 1 ? `${Math.round(dist * 1000)} m` : `${dist.toFixed(1)} km`,
        address: buildAddress(tags),
        website: getPrivateWebsite(tags),
      };
    })
    .sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance))
    .slice(0, MAX_SUGGESTIONS);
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
    [out:json][timeout:25];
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
      const elLat = el.lat || el.center?.lat || 0;
      const elLng = el.lon || el.center?.lon || 0;
      const dist = haversineDistance(lat, lng, elLat, elLng);
      return {
        name: tags.name,
        cuisine: tags.cuisine || '',
        rating: '',
        lat: elLat.toString(),
        lng: elLng.toString(),
        distance: dist < 1 ? `${Math.round(dist * 1000)} m` : `${dist.toFixed(1)} km`,
        address: buildAddress(tags),
        phone: tags.phone || tags['contact:phone'] || '',
        website: getPrivateWebsite(tags),
      };
    })
    .sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance))
    .slice(0, MAX_SUGGESTIONS);
}

/**
 * Fetch both hotels and restaurants in a single combined call.
 * Returns a unified StayDiningResult[] sorted by distance.
 */
export async function fetchNearbyStaysDining(
  lat: number,
  lng: number,
  radiusMeters = 10000
): Promise<StayDiningResult[]> {
  const query = `
    [out:json][timeout:25];
    (
      node["tourism"="hotel"](around:${radiusMeters},${lat},${lng});
      node["tourism"="guest_house"](around:${radiusMeters},${lat},${lng});
      node["tourism"="hostel"](around:${radiusMeters},${lat},${lng});
      way["tourism"="hotel"](around:${radiusMeters},${lat},${lng});
      way["tourism"="guest_house"](around:${radiusMeters},${lat},${lng});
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
      const elLat = el.lat || el.center?.lat || 0;
      const elLng = el.lon || el.center?.lon || 0;
      const dist = haversineDistance(lat, lng, elLat, elLng);

      let itemType: StayDiningResult['type'] = 'restaurant';
      if (tags.tourism === 'hotel') itemType = 'hotel';
      else if (tags.tourism === 'guest_house') itemType = 'guest_house';
      else if (tags.tourism === 'hostel') itemType = 'hostel';
      else if (tags.amenity === 'cafe' || tags.amenity === 'fast_food') itemType = 'cafe';

      return {
        name: tags.name,
        type: itemType,
        price: '',
        rating: tags.stars || '',
        image: '',
        cuisine: tags.cuisine || '',
        lat: elLat.toString(),
        lng: elLng.toString(),
        distance: dist < 1 ? `${Math.round(dist * 1000)} m` : `${dist.toFixed(1)} km`,
        address: buildAddress(tags),
        phone: tags.phone || tags['contact:phone'] || '',
        website: getPrivateWebsite(tags),
      };
    })
    .sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance))
    .slice(0, MAX_SUGGESTIONS);
}

/**
 * Fetch nearby transport hubs (bus stations, train stations, taxi stands, airports)
 * within a given radius (default 15km).
 */
export async function fetchNearbyTransport(
  lat: number,
  lng: number,
  radiusMeters = 15000
): Promise<NearbyResult[]> {
  const query = `
    [out:json][timeout:25];
    (
      node["amenity"="bus_station"](around:${radiusMeters},${lat},${lng});
      node["public_transport"="station"](around:${radiusMeters},${lat},${lng});
      node["railway"="station"](around:${radiusMeters},${lat},${lng});
      node["railway"="halt"](around:${radiusMeters},${lat},${lng});
      node["amenity"="taxi"](around:${radiusMeters},${lat},${lng});
      node["aeroway"="aerodrome"](around:${radiusMeters},${lat},${lng});
      way["aeroway"="aerodrome"](around:${radiusMeters},${lat},${lng});
      way["railway"="station"](around:${radiusMeters},${lat},${lng});
      way["amenity"="bus_station"](around:${radiusMeters},${lat},${lng});
    );
    out center body;
  `;

  const elements = await queryOverpass(query);

  const sorted = elements
    .filter((el) => el.tags?.name)
    .map((el) => {
      const tags = el.tags || {};
      const elLat = el.lat || el.center?.lat || 0;
      const elLng = el.lon || el.center?.lon || 0;
      const dist = haversineDistance(lat, lng, elLat, elLng);

      let transportType = 'bus_station';
      if (tags.aeroway === 'aerodrome') transportType = 'airport';
      else if (tags.railway === 'station' || tags.railway === 'halt') transportType = 'train_station';
      else if (tags.amenity === 'taxi') transportType = 'taxi_stand';
      else if (tags.amenity === 'bus_station' || tags.public_transport === 'station') transportType = 'bus_station';

      return {
        name: tags.name,
        type: transportType,
        lat: elLat.toString(),
        lng: elLng.toString(),
        phone: tags.phone || tags['contact:phone'] || '',
        address: buildAddress(tags),
        distance: dist < 1 ? `${Math.round(dist * 1000)} m` : `${dist.toFixed(1)} km`,
      };
    })
    .sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance));

  // Limit: closest 3 per transport type
  const grouped: Record<string, NearbyResult[]> = {};
  for (const item of sorted) {
    if (!grouped[item.type]) grouped[item.type] = [];
    if (grouped[item.type].length < 3) grouped[item.type].push(item);
  }
  return limitResults(Object.values(grouped).flat());
}
