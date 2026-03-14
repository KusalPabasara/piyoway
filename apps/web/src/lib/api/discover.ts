import { DiscoverItem } from '../../data/types';
import { authenticatedFetch, getApiBaseUrl } from '../api-client';

const API_BASE_URL = () => `${getApiBaseUrl()}`;

/**
 * Fetch all discover content from the API
 */
export async function getDiscoverContent(category?: string): Promise<DiscoverItem[]> {
  try {
    const base = API_BASE_URL();
    const url = category && category !== 'all'
      ? `${base}/discover?category=${category}`
      : `${base}/discover`;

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
  } catch (error) {
    console.error('[Discover API] Error fetching discover content:', error);
    throw error;
  }
}

/**
 * Fetch a single discover item by ID
 */
export async function getDiscoverItem(id: string): Promise<DiscoverItem> {
  try {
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
  } catch (error) {
    console.error('[Discover API] Error fetching discover item:', error);
    throw error;
  }
}

// ─── Admin Functions ───

export async function getAdminDiscoverItem(id: string) {
  const res = await authenticatedFetch(`${API_BASE_URL()}/discover/admin/${id}`);
  if (!res.ok) throw new Error('Failed to fetch discover item');
  const json = await res.json();
  return json.data ?? json;
}

export async function getAdminDiscoverContent(category?: string): Promise<DiscoverItem[]> {
  const params = new URLSearchParams();
  if (category && category !== 'all') {
    params.set('category', category);
  }

  const suffix = params.toString() ? `?${params.toString()}` : '';
  const res = await authenticatedFetch(`${API_BASE_URL()}/discover/admin${suffix}`);
  if (!res.ok) throw new Error('Failed to fetch discover content');
  const json = await res.json();
  return json.data ?? json;
}

export async function createDiscoverItem(data: any) {
  const res = await authenticatedFetch(`${API_BASE_URL()}/discover`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.message || 'Failed to create discover item');
  }
  const json = await res.json();
  return json.data ?? json;
}

export async function updateDiscoverItem(id: string, data: any) {
  const res = await authenticatedFetch(`${API_BASE_URL()}/discover/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.message || 'Failed to update discover item');
  }
  const json = await res.json();
  return json.data ?? json;
}

export async function deleteDiscoverItem(id: string) {
  const res = await authenticatedFetch(`${API_BASE_URL()}/discover/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete discover item');
  const json = await res.json();
  return json.data ?? json;
}

export async function toggleDiscoverStatus(id: string, currentStatus?: 'DRAFT' | 'PUBLISHED') {
  const nextStatus = currentStatus === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';

  const res = await authenticatedFetch(`${API_BASE_URL()}/discover/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: nextStatus }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.message || 'Failed to update discover status');
  }

  const json = await res.json();
  return json.data ?? json;
}
