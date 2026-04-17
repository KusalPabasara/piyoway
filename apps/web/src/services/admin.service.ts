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
    const json = await res.json().catch(() => null);
    if (!res.ok) {
        const msg = json?.error?.message || json?.message || 'Failed to fetch dashboard';
        throw new Error(msg);
    }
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

export async function uploadPublicServiceImage(file: File, folder = 'piyoway/services/applications'): Promise<{ url: string; publicId: string }> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);

    const res = await fetch(`${getApiBaseUrl()}/services/upload-image`, {
        method: 'POST',
        body: formData,
    });

    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.success) {
        throw new Error(json?.error?.message || json?.message || 'Failed to upload image');
    }

    return json.data;
}

// ─── Guides Admin ───

export async function getAdminGuides(page = 1, limit = 20, status?: string, regionSlug?: string, type?: 'GUIDE' | 'HOTEL' | 'RENTAL') {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (status) params.set('status', status);
    if (regionSlug) params.set('regionSlug', regionSlug);
    if (type) params.set('type', type);
    const res = await adminFetch(`${getApiBaseUrl()}/admin/YourServices?${params}`);
    if (!res.ok) {
        const json = await res.json().catch(() => null);
        throw new Error(json?.error?.message || json?.message || 'Failed to fetch guides');
    }
    const json = await res.json();
    return json.data;
}

export async function createAdminGuide(data: any) {
    const res = await adminFetch(`${getApiBaseUrl()}/admin/YourServices`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    if (!res.ok) {
        const errorJson = await res.json().catch(() => null);
        throw new Error(errorJson?.error?.message || 'Failed to create guide');
    }
    const json = await res.json();
    return json.data;
}

export async function updateAdminGuide(id: string, data: any) {
    const res = await adminFetch(`${getApiBaseUrl()}/admin/YourServices/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    if (!res.ok) {
        const errorJson = await res.json().catch(() => null);
        throw new Error(errorJson?.error?.message || 'Failed to update guide');
    }
    const json = await res.json();
    return json.data;
}

export async function deleteAdminGuide(id: string) {
    const res = await adminFetch(`${getApiBaseUrl()}/admin/YourServices/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete guide');
    const json = await res.json();
    return json.data;
}

export async function setAdminGuideStatus(id: string, status: 'DRAFT' | 'PUBLISHED') {
    const res = await adminFetch(`${getApiBaseUrl()}/admin/YourServices/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
    });
    if (!res.ok) throw new Error('Failed to update guide status');
    const json = await res.json();
    return json.data;
}

export async function getGuideApplications(page = 1, limit = 20, status?: string, serviceType?: 'GUIDES' | 'TRANSPORT' | 'HOTELS' | 'RESTAURANTS') {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (status) params.set('status', status);
    if (serviceType) params.set('serviceType', serviceType);
    const res = await adminFetch(`${getApiBaseUrl()}/admin/guide-applications?${params}`);
    if (!res.ok) {
        const json = await res.json().catch(() => null);
        throw new Error(json?.error?.message || json?.message || 'Failed to fetch guide applications');
    }
    const json = await res.json();
    return json.data;
}

export async function reviewGuideApplication(id: string, status: 'APPROVED' | 'REJECTED', adminNotes?: string) {
    const res = await adminFetch(`${getApiBaseUrl()}/admin/guide-applications/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, adminNotes }),
    });
    if (!res.ok) throw new Error('Failed to review application');
    const json = await res.json();
    return json.data;
}

// ─── Public Guide Application ───

export async function submitGuideApplication(data: {
    fullName: string;
    email: string;
    phone?: string;
    whatsapp?: string;
    languages: string[];
    certifications?: string[];
    specializationAreas: string[];
    workingAreas: string[];
    islandWide?: boolean;
    coverageArea: string[];
    experienceStartYear: number;
    profileImage?: string;
    preferredContact?: string;
    pricingAmount: number;
    pricingCurrency?: string;
    pricingUnit?: string;
    pricingInfo: string;
    bio?: string;
}) {
    const res = await fetch(`${getApiBaseUrl()}/guides/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok || !json?.success) {
        throw new Error(json?.error?.message || 'Failed to submit guide application');
    }
    return json.data;
}

export async function submitTransportApplication(data: {
    fullName: string;
    email: string;
    phone?: string;
    whatsapp?: string;
    businessName: string;
    serviceAreas: string[];
    pricingInfo: string;
    availability?: string;
    preferredContact?: string;
    details?: string;
    image?: string;
}) {
    const res = await fetch(`${getApiBaseUrl()}/services/transport/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok || !json?.success) {
        throw new Error(json?.error?.message || 'Failed to submit transport application');
    }
    return json.data;
}

export async function submitHotelApplication(data: {
    fullName: string;
    email: string;
    phone?: string;
    whatsapp?: string;
    businessName: string;
    serviceAreas: string[];
    pricingInfo: string;
    availability?: string;
    preferredContact?: string;
    details?: string;
    image?: string;
}) {
    const res = await fetch(`${getApiBaseUrl()}/services/hotels/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok || !json?.success) {
        throw new Error(json?.error?.message || 'Failed to submit hotel application');
    }
    return json.data;
}

export async function submitRestaurantApplication(data: {
    fullName: string;
    email: string;
    phone?: string;
    whatsapp?: string;
    businessName: string;
    serviceAreas: string[];
    pricingInfo: string;
    availability?: string;
    preferredContact?: string;
    details?: string;
    image?: string;
}) {
    const res = await fetch(`${getApiBaseUrl()}/services/restaurants/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok || !json?.success) {
        throw new Error(json?.error?.message || 'Failed to submit restaurant application');
    }
    return json.data;
}

export async function getMyGuideProfile() {
    const res = await authenticatedFetch(`${getApiBaseUrl()}/guides/me`);
    if (!res.ok) throw new Error('Failed to fetch guide profile');
    const json = await res.json();
    return json.data;
}

export async function submitGuideRequest(data: any) {
    const res = await authenticatedFetch(`${getApiBaseUrl()}/guides/me/requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    if (!res.ok) {
        const json = await res.json().catch(() => null);
        throw new Error(json?.error?.message || 'Failed to submit guide request');
    }
    const json = await res.json();
    return json.data;
}

export async function cancelGuideRequest(id: string) {
    const res = await authenticatedFetch(`${getApiBaseUrl()}/guides/me/requests/${id}`, {
        method: 'DELETE',
    });
    if (!res.ok) {
        const json = await res.json().catch(() => null);
        throw new Error(json?.error?.message || 'Failed to cancel guide request');
    }
    const json = await res.json();
    return json.data;
}

export async function getGuideRequests(page = 1, limit = 20, type?: string, status?: string) {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (type) params.set('type', type);
    if (status) params.set('status', status);
    const res = await adminFetch(`${getApiBaseUrl()}/admin/guide-requests?${params}`);
    if (!res.ok) {
        const json = await res.json().catch(() => null);
        throw new Error(json?.error?.message || json?.message || 'Failed to fetch guide requests');
    }
    const json = await res.json();
    return json.data;
}

export async function reviewGuideRequest(id: string, status: string, adminNotes?: string) {
    const res = await adminFetch(`${getApiBaseUrl()}/admin/guide-requests/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, adminNotes }),
    });
    if (!res.ok) {
        const json = await res.json().catch(() => null);
        throw new Error(json?.error?.message || 'Failed to review guide request');
    }
    const json = await res.json();
    return json.data;
}

// ─── Metrics ───

export async function trackVisit(path: string) {
    try {
        await fetch(`${getApiBaseUrl()}/metrics/visits`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ path }),
            keepalive: true,
        });
    } catch {
        // Non-blocking analytics call
    }
}
