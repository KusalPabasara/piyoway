const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000/api/v1";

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
