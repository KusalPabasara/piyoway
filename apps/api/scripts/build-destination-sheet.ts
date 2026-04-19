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
  { regex: /forest|park|reserve|waterfall|peak|mount|hill|lake/i, category: 'nature' },
  { regex: /temple|stupa|fort|museum|palace|monastery|church|mosque|kovil|cave/i, category: 'heritage' },
  { regex: /festival|event/i, category: 'experience' },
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

const getWikipediaNearby = async (lat: number, lng: number) => {
  const url = `https://en.wikipedia.org/w/api.php?action=query&format=json&list=geosearch&gscoord=${lat}|${lng}&gsradius=40000&gslimit=30&origin=*`;
  const payload = await fetchJson<{
    query?: {
      geosearch?: Array<{ title: string; lat: number; lon: number }>;
    };
  }>(url);
  return payload.query?.geosearch ?? [];
};

const searchWikipedia = async (query: string) => {
  const encoded = encodeURIComponent(query);
  const url = `https://en.wikipedia.org/w/api.php?action=query&format=json&list=search&srsearch=${encoded}&srlimit=20&origin=*`;
  const payload = await fetchJson<{
    query?: {
      search?: Array<{ title: string }>;
    };
  }>(url);
  return payload.query?.search ?? [];
};

const isLikelyDestination = (title: string, district: string) => {
  const blocked = /railway station|hospital|school|college|airport|district|division|electorate/i;
  if (blocked.test(title)) return false;
  if (title.toLowerCase() === district.toLowerCase()) return false;
  return true;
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

      const nearby = await getWikipediaNearby(center.lat, center.lng);
      const geoCandidates = nearby.filter((x) => isLikelyDestination(x.title, district.name));

      const fallbackSearch =
        geoCandidates.length >= perDistrict
          ? []
          : await searchWikipedia(`tourist attractions in ${district.name} District Sri Lanka`);

      const mergedTitles = [
        ...geoCandidates.map((x) => ({ title: x.title, lat: x.lat, lon: x.lon })),
        ...fallbackSearch.map((x) => ({ title: x.title, lat: center.lat, lon: center.lng })),
      ];

      const filtered = mergedTitles.filter((x) => isLikelyDestination(x.title, district.name)).slice(0, perDistrict);

      for (const row of filtered) {
        const slugBase = slugify(`${district.name}-${row.title}`);
        if (!slugBase || seen.has(slugBase)) continue;
        seen.add(slugBase);

        const wikiTitle = encodeURIComponent(row.title.replace(/\s+/g, '_'));
        entries.push({
          slug: slugBase,
          title: row.title,
          district: district.name,
          categorySlug: getCategoryForTitle(row.title),
          shortDescription: `Popular destination near ${district.name}, Sri Lanka.`,
          sourceUrl: `https://en.wikipedia.org/wiki/${wikiTitle}`,
          lat: row.lat,
          lng: row.lon,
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
    source: 'OpenStreetMap Nominatim + Wikipedia GeoSearch',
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
