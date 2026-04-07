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

export const getDistrictsForRegion = (regionId: string | null): string[] => {
  if (!regionId) {
    return SRI_LANKA_PROVINCES.flatMap((province) => province.districts).sort((a, b) => a.localeCompare(b));
  }

  const provinceIds = REGION_TO_PROVINCES[regionId] || [];
  const districts = SRI_LANKA_PROVINCES
    .filter((province) => provinceIds.includes(province.id))
    .flatMap((province) => province.districts);

  return Array.from(new Set(districts)).sort((a, b) => a.localeCompare(b));
};
