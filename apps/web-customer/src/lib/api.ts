// src/lib/api.ts

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export async function apiFetch<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;
  
  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers ?? {}),
      },
      ...options,
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => 'Unknown network error');
      throw new Error(`API error ${response.status}: ${errorText}`);
    }

    if (response.status === 204) {
      return null as any;
    }

    return (await response.json()) as T;
  } catch (error: any) {
    // If backend is unreachable, gracefully log and throw or return fallback
    console.warn(`[API] Fallback triggered for ${endpoint}:`, error.message);
    throw error;
  }
}

export const api = {
  get: <T = any>(endpoint: string, headers?: Record<string, string>) =>
    apiFetch<T>(endpoint, { method: 'GET', headers }),
    
  post: <T = any>(endpoint: string, body?: any, headers?: Record<string, string>) =>
    apiFetch<T>(endpoint, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
      headers,
    }),
    
  put: <T = any>(endpoint: string, body?: any, headers?: Record<string, string>) =>
    apiFetch<T>(endpoint, {
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
      headers,
    }),
    
  delete: <T = any>(endpoint: string, headers?: Record<string, string>) =>
    apiFetch<T>(endpoint, { method: 'DELETE', headers }),
};
