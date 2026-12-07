const DEFAULT_API_BASE_URL = 'http://localhost:5000/api/v1';

/**
 * Returns the configured API base URL without a trailing slash.
 */
export function getApiBaseUrl(): string {
  const rawUrl = import.meta.env.VITE_API_BASE_URL?.trim();
  const baseUrl = rawUrl && rawUrl.length > 0 ? rawUrl : DEFAULT_API_BASE_URL;
  return baseUrl.replace(/\/+$/, '');
}

/**
 * Resolves the root `/health` URL from VITE_API_BASE_URL since `/health` is mounted at server root.
 */
export function getHealthEndpointUrl(): string {
  const apiBase = getApiBaseUrl();

  try {
    const parsed = new URL(apiBase);
    return `${parsed.origin}/health`;
  } catch {
    return '/health';
  }
}

export const API_ENDPOINTS = {
  HEALTH: getHealthEndpointUrl(),
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
    CHANGE_PASSWORD: '/auth/change-password',
  },
  USERS: {
    ROOT: '/users',
    BY_ID: (id: string): string => `/users/${encodeURIComponent(id)}`,
  },
} as const;
