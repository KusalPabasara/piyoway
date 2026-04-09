import { DiscoverItem } from '../../data/types';
import { authenticatedFetch, getApiBaseUrl } from '../api-client';
import { logger } from '../logger';

const API_BASE_URL = () => `${getApiBaseUrl()}`;
const DISCOVER_CACHE_TTL_MS = 5 * 60 * 1000;

type CacheEntry<T> = {
  value: T;
  expiresAt: number;
};

type FetchOptions = {
  forceRefresh?: boolean;
};

const discoverCache = new Map<string, CacheEntry<unknown>>();

function getCachedValue<T>(key: string): T | null {
  const cached = discoverCache.get(key);
  if (!cached) return null;
  if (Date.now() > cached.expiresAt) {
    discoverCache.delete(key);
    return null;
  }
  return cached.value as T;
}

function setCachedValue<T>(key: string, value: T) {
  discoverCache.set(key, {
    value,
    expiresAt: Date.now() + DISCOVER_CACHE_TTL_MS,
  });
}

function clearDiscoverCache() {
  discoverCache.clear();
}

function normalizeCategory(category?: string) {
  return category && category !== 'all' ? category.toUpperCase() : undefined;
}

async function parseResponse<T>(res: Response, fallbackMessage: string): Promise<T> {
  const json = await res.json().catch(() => null);
  if (!res.ok || json?.success === false) {
    throw new Error(json?.error?.message || json?.message || fallbackMessage);
  }
  return (json?.data ?? json) as T;
}

async function fetchDiscoverJson<T>(
  key: string,
  fetcher: () => Promise<T>,
  options?: FetchOptions,
): Promise<T> {
  if (!options?.forceRefresh) {
    const cached = getCachedValue<T>(key);
    if (cached) return cached;
  }

  const value = await fetcher();
  setCachedValue(key, value);
  return value;
}

/**
 * Fetch all discover content from the API
 */
export async function getDiscoverContent(category?: string, options?: FetchOptions): Promise<DiscoverItem[]> {
  try {
    const base = API_BASE_URL();
    const normalizedCategory = normalizeCategory(category);
    const url = normalizedCategory
      ? `${base}/discover?category=${normalizedCategory}`
      : `${base}/discover`;
    const cacheKey = `public:list:${category || 'all'}`;

    return await fetchDiscoverJson(cacheKey, async () => {
      const response = await fetch(url, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
      });

      const data = await parseResponse<any>(response, 'Failed to fetch discover content');
      return Array.isArray(data) ? data : (data.items ?? []);
    }, options);
  } catch (error) {
    logger.error(error, { context: '[Discover API] Error fetching discover content' });
    throw error;
  }
}

/**
 * Fetch a single discover item by ID
 */
export async function getDiscoverItem(id: string, options?: FetchOptions): Promise<DiscoverItem> {
  try {
    return await fetchDiscoverJson(`public:item:${id}`, async () => {
      const response = await fetch(`${API_BASE_URL()}/discover/${id}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
      });

      return parseResponse<DiscoverItem>(response, 'Failed to fetch discover item');
    }, options);
  } catch (error) {
    logger.error(error, { context: '[Discover API] Error fetching discover item' });
    throw error;
  }
}

// ─── Admin Functions ───

export async function getAdminDiscoverItem(id: string, options?: FetchOptions): Promise<DiscoverItem> {
  return fetchDiscoverJson(`admin:item:${id}`, async () => {
    const res = await authenticatedFetch(`${API_BASE_URL()}/admin/discover/${id}`);
    return parseResponse(res, 'Failed to fetch discover item');
  }, options);
}

export async function getAdminDiscoverContent(category?: string, options?: FetchOptions): Promise<DiscoverItem[]> {
  const params = new URLSearchParams();
  const normalizedCategory = normalizeCategory(category);
  if (normalizedCategory) {
    params.set('category', normalizedCategory);
  }

  const suffix = params.toString() ? `?${params.toString()}` : '';
  return fetchDiscoverJson(`admin:list:${category || 'all'}`, async () => {
    const res = await authenticatedFetch(`${API_BASE_URL()}/admin/discover${suffix}`);
    const data = await parseResponse<any>(res, 'Failed to fetch discover content');
    return Array.isArray(data) ? data : (data.items ?? []);
  }, options);
}

export async function createDiscoverItem(data: any): Promise<DiscoverItem> {
  const res = await authenticatedFetch(`${API_BASE_URL()}/admin/discover`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const json = await parseResponse<DiscoverItem>(res, 'Failed to create discover item');
  clearDiscoverCache();
  return json;
}

export async function updateDiscoverItem(id: string, data: any): Promise<DiscoverItem> {
  const res = await authenticatedFetch(`${API_BASE_URL()}/admin/discover/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const json = await parseResponse<DiscoverItem>(res, 'Failed to update discover item');
  clearDiscoverCache();
  return json;
}

export async function deleteDiscoverItem(id: string): Promise<{ deleted: boolean }> {
  const res = await authenticatedFetch(`${API_BASE_URL()}/admin/discover/${id}`, {
    method: 'DELETE',
  });
  const json = await parseResponse<{ deleted: boolean }>(res, 'Failed to delete discover item');
  clearDiscoverCache();
  return json;
}

export async function toggleDiscoverStatus(id: string, currentStatus?: 'DRAFT' | 'PUBLISHED'): Promise<DiscoverItem> {
  const nextStatus = currentStatus === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';

  const res = await authenticatedFetch(`${API_BASE_URL()}/admin/discover/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: nextStatus }),
  });

  const json = await parseResponse<DiscoverItem>(res, 'Failed to update discover status');
  clearDiscoverCache();
  return json;
}
