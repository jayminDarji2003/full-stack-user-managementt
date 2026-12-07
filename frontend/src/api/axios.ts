import axios, { InternalAxiosRequestConfig } from 'axios';
import {
  clearAccessToken,
  getAccessToken,
  notifySessionExpired,
  setAccessToken,
} from '@/features/auth/lib/tokenStore';
import { API_ENDPOINTS, getApiBaseUrl } from './endpoints';
import { normalizeApiError } from './error-handler';

export const REQUEST_TIMEOUT_MS = 10_000;

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const SKIP_REFRESH_PATHS = [
  API_ENDPOINTS.AUTH.LOGIN,
  API_ENDPOINTS.AUTH.REGISTER,
  API_ENDPOINTS.AUTH.REFRESH,
  API_ENDPOINTS.AUTH.LOGOUT,
  API_ENDPOINTS.AUTH.CHANGE_PASSWORD,
];

function shouldSkipRefresh(url: string | undefined): boolean {
  if (!url) return false;
  return SKIP_REFRESH_PATHS.some((path) => url.includes(path));
}

export const apiClient = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: REQUEST_TIMEOUT_MS,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  const isHealthCheck = config.url?.includes('/health');

  if (token && !isHealthCheck) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise: Promise<string> | null = null;

async function performSingleFlightRefresh(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = axios
      .post<{
        success: true;
        data: { accessToken: string };
      }>(
        API_ENDPOINTS.AUTH.REFRESH,
        {},
        {
          baseURL: getApiBaseUrl(),
          withCredentials: true,
          timeout: REQUEST_TIMEOUT_MS,
        },
      )
      .then((res) => {
        const nextToken = res.data?.data?.accessToken;
        if (!nextToken) {
          throw new Error('Missing access token from refresh response');
        }
        setAccessToken(nextToken);
        return nextToken;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      const originalConfig = error.config as RetryableRequestConfig | undefined;

      if (
        status === 401 &&
        originalConfig &&
        !originalConfig._retry &&
        !shouldSkipRefresh(originalConfig.url)
      ) {
        originalConfig._retry = true;
        try {
          const freshToken = await performSingleFlightRefresh();
          originalConfig.headers.Authorization = `Bearer ${freshToken}`;
          return await apiClient(originalConfig);
        } catch (refreshErr) {
          clearAccessToken();
          notifySessionExpired();
          return Promise.reject(normalizeApiError(refreshErr));
        }
      }
    }

    return Promise.reject(normalizeApiError(error));
  },
);
