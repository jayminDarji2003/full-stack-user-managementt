import axios from 'axios';
import { getApiBaseUrl } from './endpoints';
import { normalizeApiError } from './error-handler';

export const REQUEST_TIMEOUT_MS = 10_000;

export const apiClient = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: REQUEST_TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => Promise.reject(normalizeApiError(error)),
);
