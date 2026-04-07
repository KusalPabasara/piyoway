export type ProvinceId =
    | 'western'
    | 'central'
    | 'southern'
    | 'northern'
    | 'eastern'
    | 'north-western'
    | 'north-central'
    | 'uva'
    | 'sabaragamuwa';

export const SRI_LANKA_PROVINCES: Array<{ id: ProvinceId; name: string; districts: string[] }> = [
    {
        id: 'western',
        name: 'Western Province',
        districts: ['Colombo', 'Gampaha', 'Kalutara'],
    },
    {
        id: 'central',
        name: 'Central Province',
        districts: ['Kandy', 'Matale', 'Nuwara Eliya'],
    },
    {
        id: 'southern',
        name: 'Southern Province',
        districts: ['Galle', 'Matara', 'Hambantota'],
    },
    {
        id: 'northern',
        name: 'Northern Province',
        districts: ['Jaffna', 'Kilinochchi', 'Mannar', 'Mullaitivu', 'Vavuniya'],
    },
    {
        id: 'eastern',
        name: 'Eastern Province',
        districts: ['Trincomalee', 'Batticaloa', 'Ampara'],
    },
    {
        id: 'north-western',
        name: 'North Western Province',
        districts: ['Kurunegala', 'Puttalam'],
    },
    {
        id: 'north-central',
        name: 'North Central Province',
        districts: ['Anuradhapura', 'Polonnaruwa'],
    },
    {
        id: 'uva',
        name: 'Uva Province',
        districts: ['Badulla', 'Monaragala'],
    },
    {
        id: 'sabaragamuwa',
        name: 'Sabaragamuwa Province',
        districts: ['Ratnapura', 'Kegalle'],
    },
];

export const REGION_TO_PROVINCES: Record<string, ProvinceId[]> = {
    south: ['southern'],
    triangle: ['north-central', 'central'],
    hills: ['central', 'uva', 'sabaragamuwa'],
    east: ['eastern'],
    wildlife: ['southern', 'north-central', 'uva', 'eastern', 'north-western'],
    urban: ['western'],
};

// Main 6 tourism regions used in Explore page with explicit district coverage.
// This mapping intentionally covers all 25 districts of Sri Lanka.
export const REGION_TO_DISTRICTS: Record<string, string[]> = {
    south: ['Galle', 'Matara', 'Hambantota'],
    triangle: ['Anuradhapura', 'Polonnaruwa', 'Matale'],
    hills: ['Kandy', 'Nuwara Eliya', 'Badulla', 'Ratnapura', 'Kegalle'],
    east: ['Trincomalee', 'Batticaloa', 'Ampara'],
    wildlife: ['Monaragala', 'Puttalam', 'Kurunegala', 'Mannar', 'Mullaitivu', 'Vavuniya'],
    urban: ['Colombo', 'Gampaha', 'Kalutara', 'Jaffna', 'Kilinochchi'],
};

const ALL_DISTRICTS_25 = SRI_LANKA_PROVINCES.flatMap((province) => province.districts);

export const getRegionDistrictCoverage = () => {
    return Object.entries(REGION_TO_DISTRICTS).map(([regionId, districts]) => ({
        regionId,
        districts: [...districts],
        count: districts.length,
    }));
};

export const getDistrictsForRegion = (regionId: string | null): string[] => {
    if (!regionId) {
        return [...ALL_DISTRICTS_25].sort((a, b) => a.localeCompare(b));
    }

    const mappedDistricts = REGION_TO_DISTRICTS[regionId] || [];
    if (mappedDistricts.length > 0) {
        return [...mappedDistricts].sort((a, b) => a.localeCompare(b));
    }

    // Fallback to province mapping if a new region is introduced without explicit mapping.
    const provinceIds = REGION_TO_PROVINCES[regionId] || [];
    const fallbackDistricts = SRI_LANKA_PROVINCES
        .filter((province) => provinceIds.includes(province.id))
        .flatMap((province) => province.districts);

    return Array.from(new Set(fallbackDistricts)).sort((a, b) => a.localeCompare(b));
};
