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
    "Afghanistan": { lat: 33.9391, lng: 67.7100, name: "Afghanistan" },
    "Albania": { lat: 41.1533, lng: 20.1683, name: "Albania" },
    "Algeria": { lat: 28.0339, lng: 1.6596, name: "Algeria" },
    "Argentina": { lat: -38.4161, lng: -63.6167, name: "Argentina" },
    "Armenia": { lat: 40.0691, lng: 45.0382, name: "Armenia" },
    "Australia": { lat: -25.2744, lng: 133.7751, name: "Australia" },
    "Austria": { lat: 47.5162, lng: 14.5501, name: "Austria" },
    "Azerbaijan": { lat: 40.1431, lng: 47.5769, name: "Azerbaijan" },
    "Bahrain": { lat: 26.0667, lng: 50.5577, name: "Bahrain" },
    "Bangladesh": { lat: 23.6850, lng: 90.3563, name: "Bangladesh" },
    "Belarus": { lat: 53.7098, lng: 27.9534, name: "Belarus" },
    "Belgium": { lat: 50.5039, lng: 4.4699, name: "Belgium" },
    "Bolivia": { lat: -16.2902, lng: -63.5887, name: "Bolivia" },
    "Bosnia and Herzegovina": { lat: 43.9159, lng: 17.6791, name: "Bosnia and Herzegovina" },
    "Brazil": { lat: -14.2350, lng: -51.9253, name: "Brazil" },
    "Brunei": { lat: 4.5353, lng: 114.7277, name: "Brunei" },
    "Bulgaria": { lat: 42.7339, lng: 25.4858, name: "Bulgaria" },
    "Cambodia": { lat: 12.5657, lng: 104.9910, name: "Cambodia" },
    "Cameroon": { lat: 7.3697, lng: 12.3547, name: "Cameroon" },
    "Canada": { lat: 56.1304, lng: -106.3468, name: "Canada" },
    "Chile": { lat: -35.6751, lng: -71.5430, name: "Chile" },
    "China": { lat: 35.8617, lng: 104.1954, name: "China" },
    "Colombia": { lat: 4.5709, lng: -74.2973, name: "Colombia" },
    "Costa Rica": { lat: 9.7489, lng: -83.7534, name: "Costa Rica" },
    "Croatia": { lat: 45.1000, lng: 15.2000, name: "Croatia" },
    "Cuba": { lat: 21.5218, lng: -77.7812, name: "Cuba" },
    "Cyprus": { lat: 35.1264, lng: 33.4299, name: "Cyprus" },
    "Czech Republic": { lat: 49.8175, lng: 15.4730, name: "Czech Republic" },
    "Denmark": { lat: 56.2639, lng: 9.5018, name: "Denmark" },
    "Dominican Republic": { lat: 18.7357, lng: -70.1627, name: "Dominican Republic" },
    "Ecuador": { lat: -1.8312, lng: -78.1834, name: "Ecuador" },
    "Egypt": { lat: 26.8206, lng: 30.8025, name: "Egypt" },
    "Estonia": { lat: 58.5953, lng: 25.0136, name: "Estonia" },
    "Ethiopia": { lat: 9.1450, lng: 40.4897, name: "Ethiopia" },
    "Finland": { lat: 61.9241, lng: 25.7482, name: "Finland" },
    "France": { lat: 46.2276, lng: 2.2137, name: "France" },
    "Georgia": { lat: 42.3154, lng: 43.3569, name: "Georgia" },
    "Germany": { lat: 51.1657, lng: 10.4515, name: "Germany" },
    "Ghana": { lat: 7.9465, lng: -1.0232, name: "Ghana" },
    "Greece": { lat: 39.0742, lng: 21.8243, name: "Greece" },
    "Guatemala": { lat: 15.7835, lng: -90.2308, name: "Guatemala" },
    "Hong Kong": { lat: 22.3193, lng: 114.1694, name: "Hong Kong" },
    "Hungary": { lat: 47.1625, lng: 19.5033, name: "Hungary" },
    "Iceland": { lat: 64.9631, lng: -19.0208, name: "Iceland" },
    "India": { lat: 20.5937, lng: 78.9629, name: "India" },
    "Indonesia": { lat: -0.7893, lng: 113.9213, name: "Indonesia" },
    "Iran": { lat: 32.4279, lng: 53.6880, name: "Iran" },
    "Iraq": { lat: 33.2232, lng: 43.6793, name: "Iraq" },
    "Ireland": { lat: 53.1424, lng: -7.6921, name: "Ireland" },
    "Israel": { lat: 31.0461, lng: 34.8516, name: "Israel" },
    "Italy": { lat: 41.8719, lng: 12.5674, name: "Italy" },
    "Jamaica": { lat: 18.1096, lng: -77.2975, name: "Jamaica" },
    "Japan": { lat: 36.2048, lng: 138.2529, name: "Japan" },
    "Jordan": { lat: 30.5852, lng: 36.2384, name: "Jordan" },
    "Kazakhstan": { lat: 48.0196, lng: 66.9237, name: "Kazakhstan" },
    "Kenya": { lat: -0.0236, lng: 37.9062, name: "Kenya" },
    "Kuwait": { lat: 29.3117, lng: 47.4818, name: "Kuwait" },
    "Laos": { lat: 19.8563, lng: 102.4955, name: "Laos" },
    "Latvia": { lat: 56.8796, lng: 24.6032, name: "Latvia" },
    "Lebanon": { lat: 33.8547, lng: 35.8623, name: "Lebanon" },
    "Lithuania": { lat: 55.1694, lng: 23.8813, name: "Lithuania" },
    "Luxembourg": { lat: 49.8153, lng: 6.1296, name: "Luxembourg" },
    "Macau": { lat: 22.1987, lng: 113.5439, name: "Macau" },
    "Malaysia": { lat: 4.2105, lng: 101.9758, name: "Malaysia" },
    "Maldives": { lat: 3.2028, lng: 73.2207, name: "Maldives" },
    "Malta": { lat: 35.9375, lng: 14.3754, name: "Malta" },
    "Mauritius": { lat: -20.3484, lng: 57.5522, name: "Mauritius" },
    "Mexico": { lat: 23.6345, lng: -102.5528, name: "Mexico" },
    "Mongolia": { lat: 46.8625, lng: 103.8467, name: "Mongolia" },
    "Morocco": { lat: 31.7917, lng: -7.0926, name: "Morocco" },
    "Mozambique": { lat: -18.6657, lng: 35.5296, name: "Mozambique" },
    "Myanmar": { lat: 21.9162, lng: 95.9560, name: "Myanmar" },
    "Nepal": { lat: 28.3949, lng: 84.1240, name: "Nepal" },
    "Netherlands": { lat: 52.1326, lng: 5.2913, name: "Netherlands" },
    "New Zealand": { lat: -40.9006, lng: 174.8860, name: "New Zealand" },
    "Nigeria": { lat: 9.0820, lng: 8.6753, name: "Nigeria" },
    "North Korea": { lat: 40.3399, lng: 127.5101, name: "North Korea" },
    "Norway": { lat: 60.4720, lng: 8.4689, name: "Norway" },
    "Oman": { lat: 21.4735, lng: 55.9754, name: "Oman" },
    "Pakistan": { lat: 30.3753, lng: 69.3451, name: "Pakistan" },
    "Palestine": { lat: 31.9522, lng: 35.2332, name: "Palestine" },
    "Panama": { lat: 8.5380, lng: -80.7821, name: "Panama" },
    "Paraguay": { lat: -23.4425, lng: -58.4438, name: "Paraguay" },
    "Peru": { lat: -9.1900, lng: -75.0152, name: "Peru" },
    "Philippines": { lat: 12.8797, lng: 121.7740, name: "Philippines" },
    "Poland": { lat: 51.9194, lng: 19.1451, name: "Poland" },
    "Portugal": { lat: 39.3999, lng: -8.2245, name: "Portugal" },
    "Qatar": { lat: 25.3548, lng: 51.1839, name: "Qatar" },
    "Romania": { lat: 45.9432, lng: 24.9668, name: "Romania" },
    "Russia": { lat: 61.5240, lng: 105.3188, name: "Russia" },
    "Saudi Arabia": { lat: 23.8859, lng: 45.0792, name: "Saudi Arabia" },
    "Seychelles": { lat: -4.6796, lng: 55.4920, name: "Seychelles" },
    "Singapore": { lat: 1.3521, lng: 103.8198, name: "Singapore" },
    "Slovakia": { lat: 48.6690, lng: 19.6990, name: "Slovakia" },
    "Slovenia": { lat: 46.1512, lng: 14.9955, name: "Slovenia" },
    "South Africa": { lat: -30.5595, lng: 22.9375, name: "South Africa" },
    "South Korea": { lat: 35.9078, lng: 127.7669, name: "South Korea" },
    "Spain": { lat: 40.4637, lng: -3.7492, name: "Spain" },
    "Sweden": { lat: 60.1282, lng: 18.6435, name: "Sweden" },
    "Switzerland": { lat: 46.8182, lng: 8.2275, name: "Switzerland" },
    "Taiwan": { lat: 23.6978, lng: 120.9605, name: "Taiwan" },
    "Tanzania": { lat: -6.3690, lng: 34.8888, name: "Tanzania" },
    "Thailand": { lat: 15.8700, lng: 100.9925, name: "Thailand" },
    "Tunisia": { lat: 33.8869, lng: 9.5375, name: "Tunisia" },
    "Turkey": { lat: 38.9637, lng: 35.2433, name: "Turkey" },
    "UAE": { lat: 23.4241, lng: 53.8478, name: "UAE" },
    "Uganda": { lat: 1.3733, lng: 32.2903, name: "Uganda" },
    "Ukraine": { lat: 48.3794, lng: 31.1656, name: "Ukraine" },
    "United Kingdom": { lat: 55.3781, lng: -3.4360, name: "United Kingdom" },
    "United States": { lat: 37.0902, lng: -95.7129, name: "United States" },
    "Uruguay": { lat: -32.5228, lng: -55.7658, name: "Uruguay" },
    "Uzbekistan": { lat: 41.3775, lng: 64.5853, name: "Uzbekistan" },
    "Venezuela": { lat: 6.4238, lng: -66.5897, name: "Venezuela" },
    "Vietnam": { lat: 14.0583, lng: 108.2772, name: "Vietnam" },
    "Zimbabwe": { lat: -19.0154, lng: 29.1549, name: "Zimbabwe" }
};

// Country name → ISO 3166-1 alpha-2 code for flag emoji rendering
export const COUNTRY_ISO_CODES: Record<string, string> = {
    "Afghanistan": "AF", "Albania": "AL", "Algeria": "DZ", "Argentina": "AR",
    "Armenia": "AM", "Australia": "AU", "Austria": "AT", "Azerbaijan": "AZ",
    "Bahrain": "BH", "Bangladesh": "BD", "Belarus": "BY", "Belgium": "BE",
    "Bolivia": "BO", "Bosnia and Herzegovina": "BA", "Brazil": "BR", "Brunei": "BN",
    "Bulgaria": "BG", "Cambodia": "KH", "Cameroon": "CM", "Canada": "CA",
    "Chile": "CL", "China": "CN", "Colombia": "CO", "Costa Rica": "CR",
    "Croatia": "HR", "Cuba": "CU", "Cyprus": "CY", "Czech Republic": "CZ",
    "Denmark": "DK", "Dominican Republic": "DO", "Ecuador": "EC", "Egypt": "EG",
    "Estonia": "EE", "Ethiopia": "ET", "Finland": "FI", "France": "FR",
    "Georgia": "GE", "Germany": "DE", "Ghana": "GH", "Greece": "GR",
    "Guatemala": "GT", "Hong Kong": "HK", "Hungary": "HU", "Iceland": "IS",
    "India": "IN", "Indonesia": "ID", "Iran": "IR", "Iraq": "IQ",
    "Ireland": "IE", "Israel": "IL", "Italy": "IT", "Jamaica": "JM",
    "Japan": "JP", "Jordan": "JO", "Kazakhstan": "KZ", "Kenya": "KE",
    "Kuwait": "KW", "Laos": "LA", "Latvia": "LV", "Lebanon": "LB",
    "Lithuania": "LT", "Luxembourg": "LU", "Macau": "MO", "Malaysia": "MY",
    "Maldives": "MV", "Malta": "MT", "Mauritius": "MU", "Mexico": "MX",
    "Mongolia": "MN", "Morocco": "MA", "Mozambique": "MZ", "Myanmar": "MM",
    "Nepal": "NP", "Netherlands": "NL", "New Zealand": "NZ", "Nigeria": "NG",
    "North Korea": "KP", "Norway": "NO", "Oman": "OM", "Pakistan": "PK",
    "Palestine": "PS", "Panama": "PA", "Paraguay": "PY", "Peru": "PE",
    "Philippines": "PH", "Poland": "PL", "Portugal": "PT", "Qatar": "QA",
    "Romania": "RO", "Russia": "RU", "Saudi Arabia": "SA", "Seychelles": "SC",
    "Singapore": "SG", "Slovakia": "SK", "Slovenia": "SI", "South Africa": "ZA",
    "South Korea": "KR", "Spain": "ES", "Sweden": "SE", "Switzerland": "CH",
    "Taiwan": "TW", "Tanzania": "TZ", "Thailand": "TH", "Tunisia": "TN",
    "Turkey": "TR", "UAE": "AE", "Uganda": "UG", "Ukraine": "UA",
    "United Kingdom": "GB", "United States": "US", "Uruguay": "UY",
    "Uzbekistan": "UZ", "Venezuela": "VE", "Vietnam": "VN", "Zimbabwe": "ZW"
};

/**
 * Converts an ISO 3166-1 alpha-2 country code to a flag emoji.
 * Works by mapping each letter to a regional indicator symbol (Unicode).
 */
export function countryCodeToFlag(isoCode: string): string {
    return isoCode
        .toUpperCase()
        .split('')
        .map(char => String.fromCodePoint(0x1F1E6 + char.charCodeAt(0) - 65))
        .join('');
}

/**
 * Gets a flag emoji for a country name. Returns empty string if not found.
 */
export function getCountryFlag(countryName: string): string {
    const code = COUNTRY_ISO_CODES[countryName];
    return code ? countryCodeToFlag(code) : '';
}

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
