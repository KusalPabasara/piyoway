import { apiGet } from "../lib/api-client";
import type { DiscoverItem } from "../data/types";

/* ── Types matching the API response ── */

interface ApiPoi {
  id: string;
  title: string;
  subtitle?: string;
  shortDesc?: string;
  description: string;
  bestTime?: string;
  durationMin?: number;
  warnings: string[];
  equipment: string[];
  priceLevel: string;
  lat?: number;
  lng?: number;
  images: string[];
  rating?: number;
  district?: string;
  scams?: string;
  highlights: string[];
  tips: string[];
  duration?: string;
  price?: string;
  location?: string;
  highlighted?: boolean;
  status?: string;
  hotels?: { name: string; price: string; rating: number; image: string }[];
  restaurants?: { name: string; cuisine: string; rating: number }[];
  transportNotes?: string;
  challenges?: string[];
  category: { slug: string; name: string };
  region?: { slug: string; name: string };
  tags?: { tag: { slug: string; name: string } }[];
  nearbyServices?: {
    id: string;
    type: string;
    name: string;
    phone?: string;
    distance?: string;
    address?: string;
    lat?: number;
    lng?: number;
  }[];
}

/* ── Frontend-compatible POI shape ── */

export interface PoiItem extends Omit<DiscoverItem, 'category'> {
  category: string;
  hotels?: { name: string; price: string; rating: number; image: string }[];
  restaurants?: { name: string; cuisine: string; rating: number }[];
  whatToCarry?: string[];
  safety?: string;
  scams?: string;
  transportNotes?: string;
  challenges?: string[];
}

/* ── Transform API shape → frontend shape ── */

function transformPoi(api: ApiPoi): PoiItem {
  return {
    id: api.id,
    category: api.category.slug,
    title: api.title,
    subtitle: api.subtitle,
    image: api.images?.[0] || "/images/placeholder.svg",
    shortDescription: api.shortDesc || "",
    longDescription: api.description || "",
    highlights: api.highlights,
    tips: api.tips,
    location: api.location,
    bestTime: api.bestTime,
    tags: api.tags?.map((t) => t.tag.name) || [],
    coordinates:
      api.lat != null && api.lng != null
        ? { lat: api.lat, lng: api.lng }
        : undefined,
    district: api.district,
    price: api.price,
    rating: api.rating,
    duration: api.duration,
    highlighted: api.highlighted,
    region: api.region?.name,
    hotels: api.hotels as PoiItem["hotels"],
    restaurants: api.restaurants as PoiItem["restaurants"],
    whatToCarry: api.equipment?.length ? api.equipment : undefined,
    safety: api.warnings?.join(". ") || undefined,
    scams: api.scams,
    transportNotes: api.transportNotes,
    challenges: api.challenges?.length ? api.challenges : undefined,
    status: api.status as PoiItem['status'],
  };
}

/* ── Public API functions ── */

export async function fetchAllPois(params?: {
  category?: string;
  district?: string;
  highlighted?: boolean;
}): Promise<PoiItem[]> {
  const query = new URLSearchParams();
  if (params?.category) query.set("category", params.category);
  if (params?.district) {
    const normalizedDistrict = params.district.replace(/\s+District$/i, "").trim();
    query.set("district", normalizedDistrict);
  }
  if (params?.highlighted) query.set("highlighted", "true");
  const qs = query.toString();

  const { data } = await apiGet<{ items: ApiPoi[]; page: number; limit: number; total: number }>(`/pois${qs ? `?${qs}` : ""}`);
  return data.items.map(transformPoi);
}

export async function fetchPoiById(id: string): Promise<PoiItem & { nearbyServices?: ApiPoi["nearbyServices"] }> {
  const { data } = await apiGet<ApiPoi>(`/pois/${id}`);
  return {
    ...transformPoi(data),
    nearbyServices: data.nearbyServices,
  };
}

export function getImageUrl(path: string): string {
  // If it's already an absolute URL (Cloudinary etc), return as-is
  if (path.startsWith("http")) return path;
  // Otherwise it's a local public path
  return path;
}
