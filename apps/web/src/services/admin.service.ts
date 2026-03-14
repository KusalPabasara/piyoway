import { authenticatedFetch, getApiBaseUrl } from '../lib/api-client';

const ADMIN_BASE = () => `${getApiBaseUrl()}/admin`;

async function adminFetch(url: string, options: RequestInit = {}) {
    try {
        const res = await authenticatedFetch(url, options);
        if (res.status === 401 || res.status === 403) {
            // Token expired or not admin — force re-login
            if (typeof window !== 'undefined') {
                alert('Session expired. Please log in again.');
                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');
                localStorage.removeItem('user');
                document.cookie = 'role=; Path=/; Max-Age=0';
                window.location.href = '/login';
            }
            throw new Error('Session expired');
        }
        return res;
    } catch (e: any) {
        if (e.message === 'User must be logged in' || e.message === 'Session expired. Please login again.') {
            if (typeof window !== 'undefined') {
                window.location.href = '/login';
            }
        }
        throw e;
    }
}

// ─── Dashboard ───

export async function getAdminDashboard() {
    const res = await adminFetch(`${ADMIN_BASE()}/dashboard`);
    if (!res.ok) throw new Error('Failed to fetch dashboard');
    const json = await res.json();
    return json.data;
}

export async function getSystemStats() {
    const res = await adminFetch(`${ADMIN_BASE()}/system-stats`);
    if (!res.ok) throw new Error('Failed to fetch system stats');
    const json = await res.json();
    return json.data;
}

// ─── Users ───

export async function getAdminUsers(page = 1, limit = 20, search?: string, role?: string) {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (search) params.set('search', search);
    if (role) params.set('role', role);
    const res = await adminFetch(`${ADMIN_BASE()}/users?${params}`);
    if (!res.ok) throw new Error('Failed to fetch users');
    const json = await res.json();
    return json.data;
}

export async function getAdminUser(id: string) {
    const res = await adminFetch(`${ADMIN_BASE()}/users/${id}`);
    if (!res.ok) throw new Error('Failed to fetch user');
    const json = await res.json();
    return json.data;
}

export async function updateUserRole(id: string, role: string) {
    const res = await adminFetch(`${ADMIN_BASE()}/users/${id}/role`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
    });
    if (!res.ok) throw new Error('Failed to update role');
    const json = await res.json();
    return json.data;
}

export async function deleteAdminUser(id: string) {
    const res = await adminFetch(`${ADMIN_BASE()}/users/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete user');
    const json = await res.json();
    return json.data;
}

// ─── POIs ───

export async function getAdminPois(page = 1, limit = 20, search?: string, status?: string, category?: string) {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (search) params.set('search', search);
    if (status) params.set('status', status);
    if (category) params.set('category', category);
    const res = await adminFetch(`${ADMIN_BASE()}/pois?${params}`);
    if (!res.ok) throw new Error('Failed to fetch POIs');
    const json = await res.json();
    return json.data;
}

export async function getAdminPoi(id: string) {
    const res = await adminFetch(`${ADMIN_BASE()}/pois/${id}`);
    if (!res.ok) throw new Error('Failed to fetch POI');
    const json = await res.json();
    return json.data;
}

export async function createAdminPoi(data: any) {
    const res = await adminFetch(`${ADMIN_BASE()}/pois`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    if (!res.ok) {
        const errorJson = await res.json().catch(() => null);
        const msg = errorJson?.error?.message || errorJson?.message || 'Failed to create POI';
        throw new Error(msg);
    }
    const json = await res.json();
    return json.data;
}

export async function updateAdminPoi(id: string, data: any) {
    const res = await adminFetch(`${ADMIN_BASE()}/pois/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    if (!res.ok) {
        const errorJson = await res.json().catch(() => null);
        const msg = errorJson?.error?.message || errorJson?.message || 'Failed to update POI';
        throw new Error(msg);
    }
    const json = await res.json();
    return json.data;
}

export async function deleteAdminPoi(id: string) {
    const res = await adminFetch(`${ADMIN_BASE()}/pois/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete POI');
    const json = await res.json();
    return json.data;
}

export async function togglePoiStatus(id: string) {
    const res = await adminFetch(`${ADMIN_BASE()}/pois/${id}/toggle-status`, { method: 'PATCH' });
    if (!res.ok) throw new Error('Failed to toggle status');
    const json = await res.json();
    return json.data;
}

// ─── Reviews ───

export async function getAdminReviews(page = 1, limit = 20, status?: string) {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (status) params.set('status', status);
    const res = await adminFetch(`${ADMIN_BASE()}/reviews?${params}`);
    if (!res.ok) throw new Error('Failed to fetch reviews');
    const json = await res.json();
    return json.data;
}

export async function moderateReview(id: string, action: 'VISIBLE' | 'HIDDEN') {
    const res = await adminFetch(`${ADMIN_BASE()}/reviews/${id}/moderate`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
    });
    if (!res.ok) throw new Error('Failed to moderate review');
    const json = await res.json();
    return json.data;
}

export async function deleteAdminReview(id: string) {
    const res = await adminFetch(`${ADMIN_BASE()}/reviews/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete review');
    const json = await res.json();
    return json.data;
}

// ─── Categories, Tags & Regions ───

export async function getAdminCategories() {
    const res = await adminFetch(`${ADMIN_BASE()}/categories`);
    if (!res.ok) throw new Error('Failed to fetch categories');
    const json = await res.json();
    return json.data;
}

export async function getAdminRegions() {
    const res = await adminFetch(`${ADMIN_BASE()}/regions`);
    if (!res.ok) throw new Error('Failed to fetch regions');
    const json = await res.json();
    return json.data;
}

export async function getAdminTags() {
    const res = await adminFetch(`${ADMIN_BASE()}/tags`);
    if (!res.ok) throw new Error('Failed to fetch tags');
    const json = await res.json();
    return json.data;
}

// ─── Itineraries ───

export async function getAdminItineraries(page = 1, limit = 20) {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    const res = await adminFetch(`${ADMIN_BASE()}/itineraries?${params}`);
    if (!res.ok) throw new Error('Failed to fetch itineraries');
    const json = await res.json();
    return json.data;
}

// ─── Nearby Services ───

export async function getPoiNearbyServices(poiId: string) {
    const res = await adminFetch(`${ADMIN_BASE()}/pois/${poiId}/nearby-services`);
    if (!res.ok) throw new Error('Failed to fetch nearby services');
    const json = await res.json();
    return json.data;
}

export async function createPoiNearbyService(poiId: string, data: {
    type: string; name: string; phone?: string; distance?: string;
    address?: string; lat?: number; lng?: number;
}) {
    const res = await adminFetch(`${ADMIN_BASE()}/pois/${poiId}/nearby-services`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create nearby service');
    const json = await res.json();
    return json.data;
}

export async function updateNearbyService(id: string, data: {
    type?: string; name?: string; phone?: string; distance?: string;
    address?: string; lat?: number; lng?: number;
}) {
    const res = await adminFetch(`${ADMIN_BASE()}/nearby-services/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update nearby service');
    const json = await res.json();
    return json.data;
}

export async function deleteNearbyService(id: string) {
    const res = await adminFetch(`${ADMIN_BASE()}/nearby-services/${id}`, {
        method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete nearby service');
    const json = await res.json();
    return json.data;
}

// ─── Image Upload ───

export async function uploadImage(file: File, folder = 'piyoway/pois'): Promise<{ url: string; publicId: string }> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);
    const res = await authenticatedFetch(`${ADMIN_BASE()}/upload`, {
        method: 'POST',
        body: formData,
    });
    if (!res.ok) {
        const errorJson = await res.json().catch(() => null);
        const msg = errorJson?.error?.message || errorJson?.message || 'Failed to upload image';
        throw new Error(msg);
    }
    const json = await res.json();
    return json.data;
}
