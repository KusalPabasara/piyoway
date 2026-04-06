import { authenticatedFetch, getApiBaseUrl } from "../lib/api-client";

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

export async function getDiscoverItems(category?: Uppercase<DiscoverCategory>, highlighted?: boolean) {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (typeof highlighted === "boolean") params.set("highlighted", String(highlighted));
  const suffix = params.toString() ? `?${params}` : "";
  const res = await fetch(`${getApiBaseUrl()}/discover${suffix}`, {
    method: "GET",
    next: { revalidate: 60 },
  });
  return parseJson(res);
}

export async function getDiscoverItem(slug: string): Promise<DiscoverContentItem> {
  const res = await fetch(`${getApiBaseUrl()}/discover/${slug}`, {
    method: "GET",
    cache: "no-store",
  });
  return parseJson(res);
}

export async function getAdminDiscoverItemBySlug(slug: string): Promise<DiscoverContentItem> {
  const res = await authenticatedFetch(`${getApiBaseUrl()}/admin/discover/slug/${slug}`);
  return parseJson(res);
}

export async function getAdminDiscoverItems(category?: Uppercase<DiscoverCategory>, status?: DiscoverStatus, q?: string) {
  const params = new URLSearchParams({ page: "1", limit: "100" });
  if (category) params.set("category", category);
  if (status) params.set("status", status);
  if (q) params.set("q", q);
  const res = await authenticatedFetch(`${getApiBaseUrl()}/admin/discover?${params}`);
  return parseJson(res);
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
