const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export interface FetchOptions extends RequestInit {
  includeCredentials?: boolean;
}

export async function apiFetch<T>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<T> {
  const { includeCredentials = true, ...fetchOptions } = options;

  const url = `${API_BASE_URL}${endpoint}`;

  // ✅ FIXED: was "token", must match what authService saves
  const token =
    typeof window !== "undefined" ? localStorage.getItem("access_token") : null;

  const defaultHeaders: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (token) {
    defaultHeaders["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...fetchOptions,
    headers: {
      ...defaultHeaders,
      ...fetchOptions.headers,
    },
    credentials: includeCredentials ? "include" : "omit",
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({
      message: `HTTP ${response.status}`,
    }));
    throw new Error(error.detail || error.message || "API request failed");
  }

  return response.json();
}