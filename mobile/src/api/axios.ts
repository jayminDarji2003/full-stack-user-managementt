import { create } from 'axios';
import { getApiBaseUrl } from './endpoints';
import { normalizeApiError } from './error-handler';

export const REQUEST_TIMEOUT_MS = 10_000;

export const apiClient = create({
  baseURL: getApiBaseUrl(),
  timeout: REQUEST_TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  if (!config.url?.startsWith('http://') && !config.url?.startsWith('https://')) {
    config.baseURL = getApiBaseUrl();
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => Promise.reject(normalizeApiError(error)),
);
