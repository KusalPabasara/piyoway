import { authenticatedFetch, getApiBaseUrl } from "../lib/api-client";
import { DISCOVER_CONTENT } from "../data";

export type DiscoverCategory = "culture" | "cuisine" | "experience" | "event";
export type DiscoverStatus = "DRAFT" | "PUBLISHED";

export interface DiscoverContentItem {
  id: string;
  slug: string;
  category: DiscoverCategory;
  title: string;
  subtitle?: string;
  image: string;
  shortDescription: string;
  longDescription: string;
  highlights?: string[];
  tips?: string[];
  warnings?: string[];
  location?: string;
  bestTime?: string;
  tags: string[];
  spiceLevel?: string;
  region?: string;
  date?: string;
  month?: string;
  coordinates?: { lat: number; lng: number };
  district?: string;
  price?: string;
  rating?: number;
  duration?: string;
  transportModes?: ("PICKME" | "UBER" | "LOCAL_BUS" | "TRAIN")[];
  transportTips?: string[];
  gettingThere?: string;
  recommendations?: {
    kind: string;
    type: string;
    name: string;
    priceLevel?: "FREE" | "LOW" | "MEDIUM" | "HIGH";
    distance?: string;
    notes?: string;
    lat?: number;
    lng?: number;
    location?: string;
    district?: string;
  }[];
  stayRecommendations?: DiscoverContentItem["recommendations"];
  nearbyPlaces?: {
    name: string;
    type: string;
    distance?: string;
    description?: string;
    lat?: number;
    lng?: number;
  }[];
  importantPlaces?: DiscoverContentItem["nearbyPlaces"];
  safety?: string;
  highlighted?: boolean;
  status?: DiscoverStatus;
}

export interface DiscoverAdminPayload {
  slug: string;
  category: Uppercase<DiscoverCategory>;
  title: string;
  subtitle?: string;
  image: string;
  shortDescription: string;
  longDescription: string;
  highlights?: string[];
  tips?: string[];
  location?: string;
  bestTime?: string;
  tags?: string[];
  spiceLevel?: string;
  regionLabel?: string;
  dateLabel?: string;
  monthLabel?: string;
  lat?: number;
  lng?: number;
  district?: string;
  price?: string;
  rating?: number;
  duration?: string;
  warnings?: string[];
  transportModes?: ("PICKME" | "UBER" | "LOCAL_BUS" | "TRAIN")[];
  transportTips?: string[];
  gettingThere?: string;
  recommendations?: {
    kind: string;
    type: string;
    name: string;
    priceLevel?: "FREE" | "LOW" | "MEDIUM" | "HIGH";
    distance?: string;
    notes?: string;
    lat?: number;
    lng?: number;
    location?: string;
    district?: string;
  }[];
  nearbyPlaces?: {
    name: string;
    type: string;
    distance?: string;
    description?: string;
    lat?: number;
    lng?: number;
  }[];
  safety?: string;
  highlighted?: boolean;
  status?: DiscoverStatus;
}

async function parseJson(res: Response) {
  const json = await res.json();
  if (!res.ok || !json?.success) {
    throw new Error(json?.error?.message || "Request failed");
  }
  return json.data;
}

const toSlug = (value: string) =>
  String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

function getLocalDiscoverItems(
  category?: Uppercase<DiscoverCategory>,
  highlighted?: boolean,
): DiscoverContentItem[] {
  const allowed = new Set<DiscoverCategory>(["culture", "cuisine", "experience", "event"]);

  let items = (DISCOVER_CONTENT as any[])
    .filter((item) => allowed.has(item.category))
    .map((item, index) => {
      const itemSlug = item.slug || toSlug(item.title || item.id || `discover-${index}`);
      return {
        id: String(item.id || itemSlug),
        slug: itemSlug,
        category: item.category,
        title: item.title,
        subtitle: item.subtitle,
        image: item.image,
        shortDescription: item.shortDescription || item.description || "",
        longDescription: item.longDescription || item.shortDescription || "",
        highlights: item.highlights || [],
        tips: item.tips || [],
        warnings: item.warnings || [],
        location: item.location,
        bestTime: item.bestTime,
        tags: item.tags || [],
        spiceLevel: item.spiceLevel,
        region: item.region,
        date: item.date,
        month: item.month,
        coordinates: item.coordinates,
        district: item.district,
        price: item.price,
        rating: item.rating,
        duration: item.duration,
        transportModes: item.transportModes || [],
        transportTips: item.transportTips || [],
        gettingThere: item.gettingThere,
        recommendations: item.recommendations || [],
        stayRecommendations: item.stayRecommendations || [],
        nearbyPlaces: item.nearbyPlaces || [],
        importantPlaces: item.importantPlaces || [],
        safety: item.safety,
        highlighted: Boolean(item.highlighted),
        status: (item.status as DiscoverStatus) || "PUBLISHED",
      } as DiscoverContentItem;
    });

  if (category) {
    items = items.filter((item) => item.category.toUpperCase() === category);
  }

  if (typeof highlighted === "boolean") {
    items = items.filter((item) => Boolean(item.highlighted) === highlighted);
  }

  return items;
}

function buildLocalDiscoverResponse(
  category?: Uppercase<DiscoverCategory>,
  highlighted?: boolean,
) {
  const items = getLocalDiscoverItems(category, highlighted);
  return {
    items,
    page: 1,
    limit: Math.max(items.length, 1),
    total: items.length,
    totalPages: 1,
  };
}

export async function getDiscoverItems(category?: Uppercase<DiscoverCategory>, highlighted?: boolean) {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (typeof highlighted === "boolean") params.set("highlighted", String(highlighted));
  const suffix = params.toString() ? `?${params}` : "";
  try {
    const res = await fetch(`${getApiBaseUrl()}/discover${suffix}`, {
      method: "GET",
      next: { revalidate: 60 },
    });
    const data = await parseJson(res);

    if (!Array.isArray(data?.items) || data.items.length === 0) {
      return buildLocalDiscoverResponse(category, highlighted);
    }

    return data;
  } catch {
    return buildLocalDiscoverResponse(category, highlighted);
  }
}

export async function getDiscoverItem(slug: string): Promise<DiscoverContentItem> {
  const rawSlug = String(slug || "").trim();
  const decodedSlug = decodeURIComponent(rawSlug);
  const normalizedSlug = toSlug(decodedSlug);

  try {
    const res = await fetch(`${getApiBaseUrl()}/discover/${decodedSlug}`, {
      method: "GET",
      cache: "no-store",
    });
    return parseJson(res);
  } catch {
    const fallback = getLocalDiscoverItems().find((item) => {
      const itemSlug = item.slug || toSlug(item.title || item.id);
      return (
        itemSlug === decodedSlug ||
        itemSlug === normalizedSlug ||
        toSlug(item.id) === normalizedSlug ||
        toSlug(item.title) === normalizedSlug ||
        item.id === decodedSlug
      );
    });
    if (fallback) return fallback;
    throw new Error("Discover item not found");
  }
}

export async function getAdminDiscoverItemBySlug(slug: string): Promise<DiscoverContentItem> {
  const rawSlug = String(slug || "").trim();
  const decodedSlug = decodeURIComponent(rawSlug);
  const normalizedSlug = toSlug(decodedSlug);

  try {
    const res = await authenticatedFetch(`${getApiBaseUrl()}/admin/discover/slug/${decodedSlug}`);
    return parseJson(res);
  } catch {
    // Admin detail endpoint may miss content that is still available publicly/local.
    try {
      return await getDiscoverItem(decodedSlug);
    } catch {
      // Final fallback: resolve from discover list response (API or local fallback).
      const listData = await getDiscoverItems();
      const listMatch = (listData.items || []).find((item) => {
        const itemSlug = item.slug || toSlug(item.title || item.id);
        return (
          itemSlug === decodedSlug ||
          itemSlug === normalizedSlug ||
          toSlug(item.id) === normalizedSlug ||
          toSlug(item.title) === normalizedSlug ||
          item.id === decodedSlug
        );
      });

      if (listMatch) return listMatch;
      throw new Error("Discover item not found");
    }
  }
}

export async function getAdminDiscoverItems(category?: Uppercase<DiscoverCategory>, status?: DiscoverStatus, q?: string) {
  const params = new URLSearchParams({ page: "1", limit: "100" });
  if (category) params.set("category", category);
  if (status) params.set("status", status);
  if (q) params.set("q", q);
  try {
    const res = await authenticatedFetch(`${getApiBaseUrl()}/admin/discover?${params}`);
    const data = await parseJson(res);

    // Admin endpoint may return an empty list when content exists only in public/local sources.
    if (!Array.isArray(data?.items) || data.items.length === 0) {
      return getDiscoverItems(category);
    }

    return data;
  } catch {
    // If admin endpoint is unavailable/unauthorized, keep Discover usable via public data.
    return getDiscoverItems(category);
  }
}

export async function createAdminDiscoverItem(payload: DiscoverAdminPayload) {
  const res = await authenticatedFetch(`${getApiBaseUrl()}/admin/discover`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function updateAdminDiscoverItem(id: string, payload: DiscoverAdminPayload) {
  const res = await authenticatedFetch(`${getApiBaseUrl()}/admin/discover/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function deleteAdminDiscoverItem(id: string) {
  const res = await authenticatedFetch(`${getApiBaseUrl()}/admin/discover/${id}`, {
    method: "DELETE",
  });
  return parseJson(res);
}

export async function setAdminDiscoverItemStatus(id: string, status: DiscoverStatus) {
  const res = await authenticatedFetch(`${getApiBaseUrl()}/admin/discover/${id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  return parseJson(res);
}
