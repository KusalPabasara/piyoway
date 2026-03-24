/**
 * Nearby essential services data for each destination/POI.
 *
 * This file contains:
 * 1. Per-destination nearby services (police, hospitals, pharmacies, ATMs) with contact details and coordinates
 * 2. Sri Lanka-wide emergency numbers (exported for a future common details tab)
 *
 * To add services for a new destination, add an entry to NEARBY_SERVICES keyed by the POI id from attractions.ts.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type NearbyServiceType =
    | 'police'
    | 'hospital'
    | 'pharmacy'
    | 'atm'
    | 'tourist_police'
    | 'fire_station'
    | 'bus_station'
    | 'train_station'
    | 'taxi_stand'
    | 'airport'
    | 'shopping_mall'
    | 'market'
    | 'souvenir'
    | 'handicraft'
    | 'tea_spice_shop';

export interface NearbyService {
    type: NearbyServiceType;
    name: string;
    distance?: string;
    phone?: string;
    address?: string;
    lat?: number;
    lng?: number;
}

export interface EmergencyNumbers {
    police: string;
    ambulance: string;
    fire: string;
    generalEmergency: string;
    touristHotline: string;
}

// ---------------------------------------------------------------------------
// Sri Lanka-wide emergency numbers (for future common details tab)
// ---------------------------------------------------------------------------

export const SRI_LANKA_EMERGENCY_NUMBERS: EmergencyNumbers = {
    police: '119',
    ambulance: '1990',
    fire: '110',
    generalEmergency: '112',
    touristHotline: '1912',
};

// ---------------------------------------------------------------------------
// Shared service entries (reused across multiple Galle-area destinations)
// ---------------------------------------------------------------------------

const KARAPITIYA_HOSPITAL: NearbyService = {
    type: 'hospital',
    name: 'Karapitiya Teaching Hospital',
    phone: '091-223-2823',
    lat: 6.0241,
    lng: 80.2200,
};

const MAHAMODARA_HOSPITAL: NearbyService = {
    type: 'hospital',
    name: 'Mahamodara Hospital',
    phone: '091-222-2261',
    lat: 6.0390,
    lng: 80.2230,
};

const GALLE_POLICE: NearbyService = {
    type: 'police',
    name: 'Galle Police Station',
    phone: '091-223-4222',
    lat: 6.0350,
    lng: 80.2170,
};

const TOURIST_POLICE_GALLE: NearbyService = {
    type: 'tourist_police',
    name: 'Tourist Police Unit – Galle',
    phone: '091-222-2222',
    lat: 6.0284,
    lng: 80.2161,
};

// ---------------------------------------------------------------------------
// Per-destination nearby services keyed by POI id
// ---------------------------------------------------------------------------

export const NEARBY_SERVICES: Record<string, NearbyService[]> = {

    // ── Galle Fort ────────────────────────────────────────────────────────
    'galle-fort': [
        { ...GALLE_POLICE, distance: '1 km' },
        { ...TOURIST_POLICE_GALLE, distance: '0.5 km' },
        { ...MAHAMODARA_HOSPITAL, distance: '2 km' },
        { ...KARAPITIYA_HOSPITAL, distance: '3.5 km' },
        {
            type: 'pharmacy',
            name: 'City Pharmacy – Galle Fort',
            distance: '0.2 km',
            lat: 6.0282,
            lng: 80.2170,
        },
        {
            type: 'atm',
            name: 'Commercial Bank ATM – Galle Fort',
            distance: '0.1 km',
            lat: 6.0286,
            lng: 80.2165,
        },
    ],

    // ── Galle Lighthouse ──────────────────────────────────────────────────
    'galle-lighthouse': [
        { ...GALLE_POLICE, distance: '1.2 km' },
        { ...TOURIST_POLICE_GALLE, distance: '0.3 km' },
        { ...MAHAMODARA_HOSPITAL, distance: '2.2 km' },
        { ...KARAPITIYA_HOSPITAL, distance: '3.8 km' },
        {
            type: 'pharmacy',
            name: 'City Pharmacy – Galle Fort',
            distance: '0.3 km',
            lat: 6.0282,
            lng: 80.2170,
        },
    ],

    // ── National Maritime Museum ──────────────────────────────────────────
    'maritime-museum': [
        { ...GALLE_POLICE, distance: '1 km' },
        { ...TOURIST_POLICE_GALLE, distance: '0.4 km' },
        { ...MAHAMODARA_HOSPITAL, distance: '2 km' },
        {
            type: 'atm',
            name: 'Bank of Ceylon ATM – Galle Fort',
            distance: '0.2 km',
            lat: 6.0290,
            lng: 80.2158,
        },
    ],

    // ── Dutch Hospital Shopping Precinct ──────────────────────────────────
    'galle-dutch-hospital': [
        { ...GALLE_POLICE, distance: '0.8 km' },
        { ...TOURIST_POLICE_GALLE, distance: '0.3 km' },
        { ...MAHAMODARA_HOSPITAL, distance: '1.5 km' },
        { ...KARAPITIYA_HOSPITAL, distance: '3 km' },
        {
            type: 'pharmacy',
            name: 'City Pharmacy – Galle Fort',
            distance: '0.3 km',
            lat: 6.0282,
            lng: 80.2170,
        },
        {
            type: 'atm',
            name: 'Hatton National Bank ATM – Galle',
            distance: '0.2 km',
            lat: 6.0310,
            lng: 80.2172,
        },
    ],

    // ── Unawatuna Beach ───────────────────────────────────────────────────
    'unawatuna-beach': [
        {
            type: 'police',
            name: 'Unawatuna Police Post',
            phone: '091-222-4294',
            distance: '0.5 km',
            lat: 6.0098,
            lng: 80.2490,
        },
        { ...KARAPITIYA_HOSPITAL, distance: '5 km' },
        { ...MAHAMODARA_HOSPITAL, distance: '4 km' },
        {
            type: 'pharmacy',
            name: 'Unawatuna Pharmacy',
            distance: '0.3 km',
            lat: 6.0105,
            lng: 80.2485,
        },
        {
            type: 'atm',
            name: 'Commercial Bank ATM – Unawatuna',
            distance: '0.4 km',
            lat: 6.0110,
            lng: 80.2480,
        },
    ],

    // ── Jungle Beach ──────────────────────────────────────────────────────
    'jungle-beach': [
        {
            type: 'police',
            name: 'Unawatuna Police Post',
            phone: '091-222-4294',
            distance: '1.5 km',
            lat: 6.0098,
            lng: 80.2490,
        },
        { ...KARAPITIYA_HOSPITAL, distance: '6 km' },
        {
            type: 'pharmacy',
            name: 'Unawatuna Pharmacy',
            distance: '1.5 km',
            lat: 6.0105,
            lng: 80.2485,
        },
    ],

    // ── Japanese Peace Pagoda ─────────────────────────────────────────────
    'peace-pagoda': [
        {
            type: 'police',
            name: 'Unawatuna Police Post',
            phone: '091-222-4294',
            distance: '2 km',
            lat: 6.0098,
            lng: 80.2490,
        },
        { ...KARAPITIYA_HOSPITAL, distance: '6 km' },
        { ...MAHAMODARA_HOSPITAL, distance: '5 km' },
    ],

    // ── Rumassala Hill ────────────────────────────────────────────────────
    'rumassala-hill': [
        {
            type: 'police',
            name: 'Unawatuna Police Post',
            phone: '091-222-4294',
            distance: '1.5 km',
            lat: 6.0098,
            lng: 80.2490,
        },
        { ...KARAPITIYA_HOSPITAL, distance: '5.5 km' },
        { ...MAHAMODARA_HOSPITAL, distance: '4.5 km' },
    ],

    // ── Hikkaduwa Coral Reef ──────────────────────────────────────────────
    'hikkaduwa-coral': [
        {
            type: 'police',
            name: 'Hikkaduwa Police Station',
            phone: '091-227-7222',
            distance: '1 km',
            lat: 6.1412,
            lng: 80.1010,
        },
        { ...KARAPITIYA_HOSPITAL, distance: '18 km' },
        {
            type: 'hospital',
            name: 'Hikkaduwa District Hospital',
            distance: '1.5 km',
            lat: 6.1405,
            lng: 80.1020,
        },
        {
            type: 'pharmacy',
            name: 'Hikkaduwa Pharmacy',
            distance: '0.5 km',
            lat: 6.1400,
            lng: 80.1015,
        },
        {
            type: 'atm',
            name: 'People\'s Bank ATM – Hikkaduwa',
            distance: '0.8 km',
            lat: 6.1410,
            lng: 80.1022,
        },
    ],

    // ── Mirissa Beach ─────────────────────────────────────────────────────
    'mirissa-beach': [
        {
            type: 'police',
            name: 'Mirissa Police Post',
            phone: '041-225-1222',
            distance: '1 km',
            lat: 5.9485,
            lng: 80.4560,
        },
        {
            type: 'hospital',
            name: 'Base Hospital Weligama',
            phone: '041-225-0261',
            distance: '6 km',
            lat: 5.9738,
            lng: 80.4295,
        },
        {
            type: 'hospital',
            name: 'District General Hospital Matara',
            phone: '041-222-2261',
            distance: '12 km',
            lat: 5.9490,
            lng: 80.5350,
        },
        {
            type: 'pharmacy',
            name: 'Mirissa Pharmacy',
            distance: '0.5 km',
            lat: 5.9480,
            lng: 80.4555,
        },
    ],

    // ── Koggala Beach ─────────────────────────────────────────────────────
    'koggala-beach': [
        {
            type: 'police',
            name: 'Habaraduwa Police Station',
            phone: '091-228-3222',
            distance: '3 km',
            lat: 5.9960,
            lng: 80.3145,
        },
        { ...KARAPITIYA_HOSPITAL, distance: '12 km' },
        {
            type: 'hospital',
            name: 'Karapitiya Base Hospital – Habaraduwa',
            distance: '4 km',
            lat: 5.9975,
            lng: 80.3130,
        },
        {
            type: 'atm',
            name: 'Bank of Ceylon ATM – Koggala',
            distance: '1 km',
            lat: 5.9890,
            lng: 80.3100,
        },
    ],

    // ── Sea Turtle Hatchery (Koggala) ─────────────────────────────────────
    'sea-turtle-hatchery': [
        {
            type: 'police',
            name: 'Habaraduwa Police Station',
            phone: '091-228-3222',
            distance: '2.5 km',
            lat: 5.9960,
            lng: 80.3145,
        },
        { ...KARAPITIYA_HOSPITAL, distance: '11 km' },
        {
            type: 'pharmacy',
            name: 'Koggala Pharmacy',
            distance: '1 km',
            lat: 5.9890,
            lng: 80.3095,
        },
    ],

    // ── Weligama Bay ──────────────────────────────────────────────────────
    'weligama-bay': [
        {
            type: 'police',
            name: 'Weligama Police Station',
            phone: '041-225-0073',
            distance: '1 km',
            lat: 5.9745,
            lng: 80.4280,
        },
        {
            type: 'hospital',
            name: 'Base Hospital Weligama',
            phone: '041-225-0261',
            distance: '1.5 km',
            lat: 5.9738,
            lng: 80.4295,
        },
        {
            type: 'pharmacy',
            name: 'Weligama Town Pharmacy',
            distance: '0.5 km',
            lat: 5.9740,
            lng: 80.4275,
        },
        {
            type: 'atm',
            name: 'Sampath Bank ATM – Weligama',
            distance: '0.8 km',
            lat: 5.9742,
            lng: 80.4290,
        },
    ],

    // ── Handunugoda Tea Estate ─────────────────────────────────────────────
    'handunugoda-tea': [
        {
            type: 'police',
            name: 'Habaraduwa Police Station',
            phone: '091-228-3222',
            distance: '5 km',
            lat: 5.9960,
            lng: 80.3145,
        },
        { ...KARAPITIYA_HOSPITAL, distance: '14 km' },
    ],

    // ── Sigiriya Lion Rock ────────────────────────────────────────────────
    'sigiriya': [
        {
            type: 'police',
            name: 'Sigiriya Police Station',
            phone: '066-228-6622',
            distance: '1 km',
            lat: 7.9560,
            lng: 80.7598,
        },
        {
            type: 'hospital',
            name: 'Base Hospital Dambulla',
            phone: '066-228-4215',
            distance: '15 km',
            lat: 7.8600,
            lng: 80.6520,
        },
        {
            type: 'pharmacy',
            name: 'Sigiriya Town Pharmacy',
            distance: '1 km',
            lat: 7.9555,
            lng: 80.7600,
        },
        {
            type: 'atm',
            name: 'People\'s Bank ATM – Sigiriya',
            distance: '1.5 km',
            lat: 7.9550,
            lng: 80.7595,
        },
    ],

    // ── Yala National Park ────────────────────────────────────────────────
    'yala-park': [
        {
            type: 'police',
            name: 'Tissamaharama Police Station',
            phone: '047-223-7222',
            distance: '20 km',
            lat: 6.2830,
            lng: 81.2880,
        },
        {
            type: 'hospital',
            name: 'Base Hospital Tissamaharama',
            phone: '047-223-7261',
            distance: '20 km',
            lat: 6.2840,
            lng: 81.2875,
        },
        {
            type: 'pharmacy',
            name: 'Tissamaharama Town Pharmacy',
            distance: '20 km',
            lat: 6.2835,
            lng: 81.2885,
        },
    ],

    // ── Tea Hill Train Journey (Ella) ──────────────────────────────────────
    'ella-train': [
        {
            type: 'police',
            name: 'Ella Police Station',
            phone: '057-222-8622',
            distance: '0.5 km',
            lat: 6.8755,
            lng: 81.0465,
        },
        {
            type: 'hospital',
            name: 'Provincial General Hospital Badulla',
            phone: '055-222-2261',
            distance: '12 km',
            lat: 6.9895,
            lng: 81.0560,
        },
        {
            type: 'hospital',
            name: 'Ella Rural Hospital',
            distance: '0.5 km',
            lat: 6.8760,
            lng: 81.0470,
        },
        {
            type: 'pharmacy',
            name: 'Ella Town Pharmacy',
            distance: '0.3 km',
            lat: 6.8752,
            lng: 81.0462,
        },
        {
            type: 'atm',
            name: 'Bank of Ceylon ATM – Ella',
            distance: '0.4 km',
            lat: 6.8750,
            lng: 81.0460,
        },
    ],
};
