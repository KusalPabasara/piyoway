const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api/v1";

type ApiSuccess<T> = {
  success: true;
  data: T;
};

type ApiError = {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
};

type ApiResponse<T> = ApiSuccess<T> | ApiError;

// Mutex for token refresh — prevents concurrent refresh calls from revoking each other
let refreshPromise: Promise<string | null> | null = null;

// Token refresh function
async function refreshAccessToken(): Promise<string | null> {
  if (typeof window === "undefined") return null;

  // If a refresh is already in flight, reuse its promise
  if (refreshPromise) return refreshPromise;

  refreshPromise = doRefresh();
  try {
    return await refreshPromise;
  } finally {
    refreshPromise = null;
  }
}

async function doRefresh(): Promise<string | null> {
  const refreshToken = localStorage.getItem("refreshToken");
  if (!refreshToken) return null;

  try {
    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });

    if (!response.ok) {
      // Refresh token is invalid, clear auth
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");
      return null;
    }

    const result = await response.json();
    if (result.success && result.data.accessToken) {
      localStorage.setItem("accessToken", result.data.accessToken);
      if (result.data.refreshToken) {
        localStorage.setItem("refreshToken", result.data.refreshToken);
      }
      return result.data.accessToken;
    }
    return null;
  } catch {
    return null;
  }
}

// Authenticated fetch with automatic token refresh
export async function authenticatedFetch(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;

  if (!token) {
    throw new Error("User must be logged in");
  }

  const headers = {
    ...options.headers,
    Authorization: `Bearer ${token}`,
  };

  let response = await fetch(url, { ...options, headers });

  // If unauthorized, try to refresh token
  if (response.status === 401) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      // Retry with new token
      const retryHeaders = {
        ...options.headers,
        Authorization: `Bearer ${newToken}`,
      };
      response = await fetch(url, { ...options, headers: retryHeaders });
    } else {
      // Refresh failed, redirect to login
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
      throw new Error("Session expired. Please login again.");
    }
  }

  return response;
}

export async function apiGet<TResponse>(path: string): Promise<ApiSuccess<TResponse>> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "GET",
    cache: "no-store"
  });

  let payload: ApiResponse<TResponse>;
  try {
    payload = (await response.json()) as ApiResponse<TResponse>;
  } catch (error) {
    throw new Error(`Failed to parse JSON response: ${response.status} ${response.statusText}`);
  }

  if (!response.ok || !payload.success) {
    const message = !payload.success ? payload.error.message : "Request failed";
    throw new Error(message);
  }

  return payload;
}

export async function apiPost<TResponse, TBody extends Record<string, unknown>>(
  path: string,
  body: TBody
): Promise<ApiSuccess<TResponse>> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body),
    cache: "no-store"
  });

  let payload: ApiResponse<TResponse>;
  try {
    payload = (await response.json()) as ApiResponse<TResponse>;
  } catch (error) {
    throw new Error(`Failed to parse JSON response: ${response.status} ${response.statusText}`);
  }

  if (!response.ok || !payload.success) {
    const message = !payload.success ? payload.error.message : "Request failed";
    throw new Error(message);
  }

  return payload;
}

export function getApiBaseUrl() {
  return API_BASE_URL;
}
