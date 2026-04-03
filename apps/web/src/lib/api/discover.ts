import { DiscoverItem } from '../../data/types';
import { authenticatedFetch, getApiBaseUrl } from '../api-client';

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
    const url = category && category !== 'all'
      ? `${base}/discover?category=${category}`
      : `${base}/discover`;
    const cacheKey = `public:list:${category || 'all'}`;

    return await fetchDiscoverJson(cacheKey, async () => {
      const response = await fetch(url, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch discover content: ${response.statusText}`);
      }

      const json = await response.json();
      return json.data ?? json;
    }, options);
  } catch (error) {
    console.error('[Discover API] Error fetching discover content:', error);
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

      if (!response.ok) {
        throw new Error(`Failed to fetch discover item: ${response.statusText}`);
      }

      const json = await response.json();
      return json.data ?? json;
    }, options);
  } catch (error) {
    console.error('[Discover API] Error fetching discover item:', error);
    throw error;
  }
}

// ─── Admin Functions ───

export async function getAdminDiscoverItem(id: string, options?: FetchOptions) {
  return fetchDiscoverJson(`admin:item:${id}`, async () => {
    const res = await authenticatedFetch(`${API_BASE_URL()}/admin/discover/${id}`);
    if (!res.ok) throw new Error('Failed to fetch discover item');
    const json = await res.json();
    return json.data ?? json;
  }, options);
}

export async function getAdminDiscoverContent(category?: string, options?: FetchOptions): Promise<DiscoverItem[]> {
  const params = new URLSearchParams();
  if (category && category !== 'all') {
    params.set('category', category);
  }

  const suffix = params.toString() ? `?${params.toString()}` : '';
  return fetchDiscoverJson(`admin:list:${category || 'all'}`, async () => {
    const res = await authenticatedFetch(`${API_BASE_URL()}/admin/discover${suffix}`);
    if (!res.ok) throw new Error('Failed to fetch discover content');
    const json = await res.json();
    return json.data ?? json;
  }, options);
}

export async function createDiscoverItem(data: any) {
  const res = await authenticatedFetch(`${API_BASE_URL()}/admin/discover`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.message || 'Failed to create discover item');
  }
  const json = await res.json();
  clearDiscoverCache();
  return json.data ?? json;
}

export async function updateDiscoverItem(id: string, data: any) {
  const res = await authenticatedFetch(`${API_BASE_URL()}/admin/discover/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.message || 'Failed to update discover item');
  }
  const json = await res.json();
  clearDiscoverCache();
  return json.data ?? json;
}

export async function deleteDiscoverItem(id: string) {
  const res = await authenticatedFetch(`${API_BASE_URL()}/admin/discover/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete discover item');
  const json = await res.json();
  clearDiscoverCache();
  return json.data ?? json;
}

export async function toggleDiscoverStatus(id: string, currentStatus?: 'DRAFT' | 'PUBLISHED') {
  const nextStatus = currentStatus === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';

  const res = await authenticatedFetch(`${API_BASE_URL()}/admin/discover/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: nextStatus }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.message || 'Failed to update discover status');
  }

  const json = await res.json();
  clearDiscoverCache();
  return json.data ?? json;
}
