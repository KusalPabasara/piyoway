import { mkdir, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';

type DistrictSeed = {
  name: string;
};

type SheetItem = {
  slug: string;
  title: string;
  district: string;
  categorySlug: string;
  shortDescription: string;
  sourceUrl: string;
  sourceType: string;
  lat?: number;
  lng?: number;
};

type DestinationSheet = {
  version: string;
  generatedAt: string;
  source: string;
  entries: SheetItem[];
};

const DISTRICTS: DistrictSeed[] = [
  { name: 'Ampara' },
  { name: 'Anuradhapura' },
  { name: 'Badulla' },
  { name: 'Batticaloa' },
  { name: 'Colombo' },
  { name: 'Galle' },
  { name: 'Gampaha' },
  { name: 'Hambantota' },
  { name: 'Jaffna' },
  { name: 'Kalutara' },
  { name: 'Kandy' },
  { name: 'Kegalle' },
  { name: 'Kilinochchi' },
  { name: 'Kurunegala' },
  { name: 'Mannar' },
  { name: 'Matale' },
  { name: 'Matara' },
  { name: 'Monaragala' },
  { name: 'Mullaitivu' },
  { name: 'Nuwara Eliya' },
  { name: 'Polonnaruwa' },
  { name: 'Puttalam' },
  { name: 'Ratnapura' },
  { name: 'Trincomalee' },
  { name: 'Vavuniya' },
];

const CATEGORY_HINTS: Array<{ regex: RegExp; category: string }> = [
  { regex: /beach|bay|lagoon|reef/i, category: 'beach' },
  { regex: /forest|park|reserve|waterfall|peak|mount|hill|lake|garden/i, category: 'nature' },
  { regex: /temple|stupa|fort|museum|palace|monastery|church|mosque|kovil|cave|ruins|castle|memorial|heritage|archaeological/i, category: 'heritage' },
  { regex: /festival|event|surf|safari|boat|hike|viewpoint|zoo|aquarium|theme park/i, category: 'experience' },
];

const DESTINATION_TAGS = [
  'tourism',
  'historic',
  'natural',
  'leisure',
  'amenity',
  'man_made',
  'waterway',
];

const DESTINATION_VALUES = [
  'attraction',
  'viewpoint',
  'zoo',
  'theme_park',
  'museum',
  'gallery',
  'artwork',
  'ruins',
  'archaeological_site',
  'castle',
  'fort',
  'memorial',
  'monument',
  'park',
  'garden',
  'nature_reserve',
  'beach',
  'waterfall',
  'peak',
  'hot_spring',
  'safari_park',
  'fountain',
  'place_of_worship',
  'mall',
  'restaurant',
  'cafe',
  'tourist_information',
];

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const getCategoryForTitle = (title: string) => {
  for (const hint of CATEGORY_HINTS) {
    if (hint.regex.test(title)) return hint.category;
  }
  return 'experience';
};

const fetchJson = async <T>(url: string): Promise<T> => {
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'piyoway-content-bot/1.0 (+https://piyoway.com)',
      Accept: 'application/json',
    },
  });
  if (!response.ok) {
    throw new Error(`Request failed (${response.status}) for ${url}`);
  }
  return (await response.json()) as T;
};

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://lz4.overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

const fetchOverpass = async <T>(query: string): Promise<T> => {
  let lastError: unknown = null;

  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
          'User-Agent': 'piyoway-content-bot/1.0 (+https://piyoway.com)',
        },
        body: `data=${encodeURIComponent(query)}`,
      });

      if (!response.ok) {
        throw new Error(`Overpass request failed (${response.status}) from ${endpoint}`);
      }

      return (await response.json()) as T;
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Overpass request failed');
};

const getDistrictCenter = async (district: string) => {
  const query = encodeURIComponent(`${district} District, Sri Lanka`);
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${query}`;
  const results = await fetchJson<Array<{ lat: string; lon: string }>>(url);
  if (!results.length) return null;
  return {
    lat: Number(results[0].lat),
    lng: Number(results[0].lon),
  };
};

type OverpassElement = {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
};

const BLOCKED_NAME_PATTERNS = [
  /district$/i,
  /division$/i,
  /school/i,
  /college/i,
  /hospital/i,
  /station/i,
  /airport/i,
  /road$/i,
  /junction$/i,
  /post office/i,
  /police station/i,
  /bus stand/i,
  /market road/i,
  /administrative/i,
];

const normalizeTitle = (value: string) => value.replace(/\s+/g, ' ').trim();

const isLikelyDestination = (title: string) => {
  if (!title || title.length < 3) return false;
  return !BLOCKED_NAME_PATTERNS.some((pattern) => pattern.test(title));
};

const scoreDestination = (tags: Record<string, string> | undefined) => {
  if (!tags) return 0;
  let score = 0;
  if (tags.tourism === 'attraction') score += 8;
  if (tags.tourism === 'museum') score += 8;
  if (tags.historic) score += 7;
  if (tags.natural) score += 6;
  if (tags.leisure === 'park' || tags.leisure === 'garden') score += 5;
  if (tags.amenity === 'place_of_worship') score += 5;
  if (tags.tourism === 'viewpoint') score += 5;
  if (tags.tourism === 'zoo' || tags.tourism === 'theme_park') score += 6;
  if (tags.name) score += 1;
  return score;
};

const buildOverpassQuery = (lat: number, lng: number) => {
  const clauses = DESTINATION_TAGS.map((tag) => {
    const matcher = `["${tag}"~"${DESTINATION_VALUES.join('|')}",i]`;
    return [
      `  node(around:25000,${lat},${lng})${matcher};`,
      `  way(around:25000,${lat},${lng})${matcher};`,
      `  relation(around:25000,${lat},${lng})${matcher};`,
    ].join('\n');
  }).join('\n');

  return `
[out:json][timeout:60];
(
${clauses}
);
out center tags;
`;
};

const getOverpassDestinations = async (lat: number, lng: number) => {
  const payload = await fetchOverpass<{ elements?: OverpassElement[] }>(buildOverpassQuery(lat, lng));
  return (payload.elements ?? [])
    .map((element) => {
      const tags = element.tags || {};
      const title = normalizeTitle(tags.name || tags['name:en'] || tags.operator || '');
      const coords = element.lat != null && element.lon != null
        ? { lat: element.lat, lng: element.lon }
        : element.center
          ? { lat: element.center.lat, lng: element.center.lon }
          : null;
      if (!coords || !isLikelyDestination(title)) return null;

      const categorySlug = getCategoryForTitle(`${title} ${Object.values(tags).join(' ')}`);
      const sourceUrl = `https://www.openstreetmap.org/${element.type}/${element.id}`;
      return {
        slug: slugify(title),
        title,
        categorySlug,
        sourceUrl,
        sourceType: 'openstreetmap',
        lat: coords.lat,
        lng: coords.lng,
        tags,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry))
    .sort((a, b) => scoreDestination(b.tags) - scoreDestination(a.tags) || a.title.localeCompare(b.title));
};

async function main() {
  const targetPath = process.argv[2]
    ? join(process.cwd(), process.argv[2])
    : join(process.cwd(), 'prisma', 'content', 'destinations.sheet.json');

  const perDistrict = Number(process.argv[3] || '4');
  const entries: SheetItem[] = [];
  const seen = new Set<string>();

  for (const district of DISTRICTS) {
    try {
      const center = await getDistrictCenter(district.name);
      if (!center) {
        console.warn(`Skipping ${district.name}: district center not found`);
        continue;
      }

      const nearby = await getOverpassDestinations(center.lat, center.lng);
      const filtered = nearby.slice(0, perDistrict);

      for (const row of filtered) {
        const slugBase = slugify(`${district.name}-${row.title}`);
        if (!slugBase || seen.has(slugBase)) continue;
        seen.add(slugBase);

        entries.push({
          slug: slugBase,
          title: row.title,
          district: district.name,
          categorySlug: row.categorySlug,
          shortDescription: `Real tourist destination in ${district.name}, Sri Lanka.`,
          sourceUrl: row.sourceUrl,
          sourceType: row.sourceType,
          lat: row.lat,
          lng: row.lng,
        });
      }

      console.log(`Collected ${filtered.length} places for ${district.name}`);
    } catch (error) {
      console.warn(`Skipping ${district.name}: ${(error as Error).message}`);
    }
  }

  const sheet: DestinationSheet = {
    version: `generated-${new Date().toISOString().slice(0, 10)}`,
    generatedAt: new Date().toISOString(),
    source: 'OpenStreetMap Overpass + Nominatim',
    entries,
  };

  await mkdir(dirname(targetPath), { recursive: true });
  await writeFile(targetPath, JSON.stringify(sheet, null, 2));
  console.log(`Wrote ${entries.length} entries to ${targetPath}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
