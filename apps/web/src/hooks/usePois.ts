"use client";

import { useState, useEffect, useCallback } from "react";
import { fetchAllPois, fetchPoiById, PoiItem } from "../services/content.service";
import { POIS } from "../data/attractions";

/**
 * Hook to fetch all POIs from the API with hardcoded fallback.
 */
export function usePois(params?: { category?: string; district?: string; highlighted?: boolean }) {
  const [pois, setPois] = useState<PoiItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refetchCount, setRefetchCount] = useState(0);

  const refetch = useCallback(() => setRefetchCount((c) => c + 1), []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await fetchAllPois(params);
        if (!cancelled) {
          setPois(data);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          // Fallback to hardcoded data — exclude non-visitable categories
          const EXCLUDED = ['cuisine', 'culture', 'event'];
          let fallback: PoiItem[] = (POIS as unknown as PoiItem[]).filter(
            (p) => !EXCLUDED.includes(p.category)
          );
          if (params?.category) {
            fallback = fallback.filter((p) => p.category === params.category);
          }
          if (params?.district) {
            fallback = fallback.filter((p) => (p.district || p.location || '').includes(params.district!));
          }
          if (params?.highlighted) {
            fallback = fallback.filter((p) => p.highlighted);
          }
          setPois(fallback);
          setError((err as Error).message);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [params?.category, params?.district, params?.highlighted, refetchCount]);

  return { pois, loading, error, refetch };
}

/**
 * Hook to fetch a single POI by ID from the API with hardcoded fallback.
 */
export function usePoi(id: string | null) {
  const [poi, setPoi] = useState<PoiItem | null>(null);
  const [nearbyServices, setNearbyServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refetchCount, setRefetchCount] = useState(0);

  const refetch = useCallback(() => setRefetchCount((c) => c + 1), []);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function load() {
      try {
        const data = await fetchPoiById(id!);
        if (!cancelled) {
          const { nearbyServices: ns, ...poiData } = data;
          setPoi(poiData);
          setNearbyServices(ns || []);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          // Fallback to hardcoded data
          const match = (POIS as unknown as PoiItem[]).find((p) => p.id === id);
          setPoi(match || null);
          setNearbyServices([]);
          setError((err as Error).message);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [id, refetchCount]);

  return { poi, nearbyServices, loading, error, refetch };
}
