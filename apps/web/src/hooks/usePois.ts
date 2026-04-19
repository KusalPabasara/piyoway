"use client";

import { useState, useEffect, useCallback } from "react";
import { fetchAllPois, fetchPoiById, PoiItem } from "../services/content.service";
import { getAdminPoi } from "../services/admin.service";
import { POIS } from "../data/attractions";

/**
 * Hook to fetch all POIs from the API with hardcoded fallback.
 */
export function usePois(params?: { category?: string; district?: string; highlighted?: boolean }) {
  const [pois, setPois] = useState<PoiItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refetchCount, setRefetchCount] = useState(0);
  const allowFallback = process.env.NEXT_PUBLIC_ALLOW_POI_FALLBACK === "true";
  const category = params?.category;
  const district = params?.district;
  const highlighted = params?.highlighted;

  const refetch = useCallback(() => setRefetchCount((c) => c + 1), []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await fetchAllPois({ category, district, highlighted });
        if (!cancelled) {
          setPois(data);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          if (allowFallback) {
            // Optional fallback for offline demos only.
            const EXCLUDED = ['cuisine', 'culture', 'event'];
            let fallback: PoiItem[] = (POIS as unknown as PoiItem[]).filter(
              (p) => !EXCLUDED.includes(p.category)
            );
            if (category) {
              fallback = fallback.filter((p) => p.category === category);
            }
            if (district) {
              fallback = fallback.filter((p) => (p.district || p.location || '').includes(district));
            }
            if (highlighted) {
              fallback = fallback.filter((p) => p.highlighted);
            }
            setPois(fallback);
          } else {
            setPois([]);
          }
          setError((err as Error).message);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [category, district, highlighted, allowFallback, refetchCount]);

  return { pois, loading, error, refetch };
}

/**
 * Transform admin API response to PoiItem shape.
 */
function transformAdminPoi(api: any): PoiItem & { nearbyServices?: any[] } {
  return {
    id: api.id,
    category: api.category?.slug || api.category || '',
    title: api.title || '',
    subtitle: api.subtitle,
    image: api.images?.[0] || api.image || '/images/placeholder.svg',
    shortDescription: api.shortDesc || api.shortDescription || '',
    longDescription: api.description || api.longDescription || '',
    highlights: api.highlights || [],
    tips: api.tips || [],
    location: api.location,
    bestTime: api.bestTime,
    tags: api.tags?.map((t: any) => typeof t === 'string' ? t : t.tag?.name || t.name) || [],
    coordinates:
      api.lat != null && api.lng != null
        ? { lat: api.lat, lng: api.lng }
        : undefined,
    district: api.district,
    price: api.price,
    rating: api.rating,
    duration: api.duration,
    highlighted: api.highlighted,
    region: api.region?.name || api.region,
    hotels: api.hotels,
    restaurants: api.restaurants,
    whatToCarry: api.equipment?.length ? api.equipment : undefined,
    safety: api.warnings?.join?.('. ') || api.safety || undefined,
    scams: api.scams,
    transportNotes: api.transportNotes,
    challenges: api.challenges?.length ? api.challenges : undefined,
    status: api.status,
    nearbyServices: api.nearbyServices || [],
  };
}

/**
 * Hook to fetch a single POI by ID from the API with hardcoded fallback.
 * When isAdmin is true, uses admin endpoint so hidden/draft POIs are still visible.
 */
export function usePoi(id: string | null, isAdmin = false) {
  const [poi, setPoi] = useState<PoiItem | null>(null);
  const [nearbyServices, setNearbyServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refetchCount, setRefetchCount] = useState(0);
  const allowFallback = process.env.NEXT_PUBLIC_ALLOW_POI_FALLBACK === "true";

  const refetch = useCallback(() => setRefetchCount((c) => c + 1), []);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function load() {
      try {
        if (isAdmin) {
          // Admin: fetch via admin endpoint (returns all statuses)
          const data = await getAdminPoi(id!);
          if (!cancelled) {
            const transformed = transformAdminPoi(data);
            const { nearbyServices: ns, ...poiData } = transformed;
            setPoi(poiData);
            setNearbyServices(ns || []);
            setError(null);
          }
        } else {
          // Tourist: fetch via public endpoint (only PUBLISHED)
          const data = await fetchPoiById(id!);
          if (!cancelled) {
            const { nearbyServices: ns, ...poiData } = data;
            setPoi(poiData);
            setNearbyServices(ns || []);
            setError(null);
          }
        }
      } catch (err) {
        if (!cancelled) {
          if (allowFallback) {
            const match = (POIS as unknown as PoiItem[]).find((p) => p.id === id);
            setPoi(match || null);
          } else {
            setPoi(null);
          }
          setNearbyServices([]);
          setError((err as Error).message);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [id, isAdmin, refetchCount, allowFallback]);

  return { poi, nearbyServices, loading, error, refetch };
}
