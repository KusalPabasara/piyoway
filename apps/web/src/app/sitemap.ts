import type { MetadataRoute } from "next";

const BASE = "https://piyoway.com";
const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1";

async function fetchIds(path: string): Promise<string[]> {
  try {
    const res = await fetch(`${API}${path}`, { next: { revalidate: 3600 } });
    if (!res.ok) return [];
    const json = await res.json();
    const items: { id: string }[] = json?.data?.items ?? json?.data ?? [];
    return items.map((i) => i.id).filter(Boolean);
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [listingIds, discoverIds] = await Promise.all([
    fetchIds("/listings?limit=200"),
    fetchIds("/discover?limit=200"),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: BASE, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    { url: `${BASE}/explore`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE}/discover`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE}/listings`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/essentials`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/YourServices`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE}/planner`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
  ];

  const listingRoutes: MetadataRoute.Sitemap = listingIds.map((id) => ({
    url: `${BASE}/listings/${id}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  const discoverRoutes: MetadataRoute.Sitemap = discoverIds.map((id) => ({
    url: `${BASE}/discover/${id}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  return [...staticRoutes, ...listingRoutes, ...discoverRoutes];
}
