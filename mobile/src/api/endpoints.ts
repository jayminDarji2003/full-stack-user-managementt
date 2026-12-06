import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { getStorageItem, removeStorageItem, setStorageItem } from '@/lib/storage';

const DEFAULT_API_BASE_URL = 'http://localhost:5000/api/v1';
const CUSTOM_API_URL_KEY = 'useradmin:custom-api-base-url';

let customApiBaseUrlOverride: string | null = null;

function extractExpoHostIp(): string | null {
  const hostUri = Constants.expoConfig?.hostUri;
  if (typeof hostUri === 'string' && hostUri.length > 0) {
    const host = hostUri.split(':')[0];
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      return host;
    }
  }
  return null;
}

function normalizeUrl(rawUrl: string): string {
  return rawUrl.trim().replace(/\/+$/, '');
}

/**
 * Resolves localhost/127.0.0.1 to the host machine LAN IP when running on a physical device via Expo Go,
 * or 10.0.2.2 on Android emulators if no LAN hostUri is available.
 */
export function resolveMobileFriendlyUrl(rawUrl: string): string {
  const cleaned = normalizeUrl(rawUrl);

  try {
    const parsed = new URL(cleaned);
    const isLocalhost =
      parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';

    if (isLocalhost && Platform.OS !== 'web') {
      const expoHostIp = extractExpoHostIp();
      if (expoHostIp) {
        parsed.hostname = expoHostIp;
        return normalizeUrl(parsed.toString());
      }
      if (Platform.OS === 'android') {
        parsed.hostname = '10.0.2.2';
        return normalizeUrl(parsed.toString());
      }
    }
  } catch {
    // Return cleaned string as-is if URL parsing fails
  }

  return cleaned;
}

export function getEnvApiBaseUrl(): string {
  const envUrl = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();
  const base = envUrl && envUrl.length > 0 ? envUrl : DEFAULT_API_BASE_URL;
  return resolveMobileFriendlyUrl(base);
}

export function getApiBaseUrl(): string {
  if (customApiBaseUrlOverride && customApiBaseUrlOverride.length > 0) {
    return normalizeUrl(customApiBaseUrlOverride);
  }
  return getEnvApiBaseUrl();
}

export function getCustomApiBaseUrlOverride(): string | null {
  return customApiBaseUrlOverride;
}

export async function hydrateCustomApiBaseUrl(): Promise<string | null> {
  const saved = await getStorageItem(CUSTOM_API_URL_KEY);
  customApiBaseUrlOverride = saved ? normalizeUrl(saved) : null;
  return customApiBaseUrlOverride;
}

export async function setCustomApiBaseUrl(url: string | null): Promise<string> {
  const trimmed = url?.trim() ?? '';
  if (trimmed.length === 0) {
    customApiBaseUrlOverride = null;
    await removeStorageItem(CUSTOM_API_URL_KEY);
  } else {
    customApiBaseUrlOverride = normalizeUrl(trimmed);
    await setStorageItem(CUSTOM_API_URL_KEY, customApiBaseUrlOverride);
  }
  return getApiBaseUrl();
}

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
  USERS: {
    ROOT: '/users',
    BY_ID: (id: string): string => `/users/${encodeURIComponent(id)}`,
  },
} as const;
