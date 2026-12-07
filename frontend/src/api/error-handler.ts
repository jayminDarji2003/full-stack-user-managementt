import axios, { AxiosError } from 'axios';
import {
  ApiClientError,
  ApiErrorDetail,
  ApiErrorEnvelope,
  NormalizedApiErrorKind,
} from '@/types/api';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isApiErrorEnvelope(value: unknown): value is ApiErrorEnvelope {
  if (!isRecord(value)) return false;
  if (value.success !== false) return false;
  if (!isRecord(value.error)) return false;
  return (
    typeof value.error.code === 'string' &&
    typeof value.error.message === 'string'
  );
}

function extractFieldErrors(
  details: ApiErrorDetail[] | Record<string, unknown> | undefined,
  fallbackMessage: string,
): Record<string, string> {
  const fieldErrors: Record<string, string> = {};

  if (Array.isArray(details)) {
    for (const item of details) {
      if (item && typeof item.field === 'string' && typeof item.message === 'string') {
        if (item.field !== 'root' && !fieldErrors[item.field]) {
          fieldErrors[item.field] = item.message;
        }
      }
    }
    return fieldErrors;
  }

  if (isRecord(details)) {
    for (const key of Object.keys(details)) {
      fieldErrors[key] = fallbackMessage;
    }
  }

  return fieldErrors;
}

function mapStatusAndCodeToKind(
  statusCode: number | undefined,
  code: string,
): NormalizedApiErrorKind {
  if (
    statusCode === 401 ||
    code === 'UNAUTHORIZED' ||
    code === 'TOKEN_EXPIRED' ||
    code === 'TOKEN_INVALID' ||
    code === 'TOKEN_REVOKED' ||
    code === 'TOKEN_MISSING' ||
    code === 'INVALID_CREDENTIALS' ||
    code === 'INVALID_CURRENT_PASSWORD'
  ) {
    return 'UNAUTHORIZED';
  }
  if (statusCode === 403 || code === 'FORBIDDEN') {
    return 'FORBIDDEN';
  }
  if (statusCode === 429 || code === 'RATE_LIMITED') {
    return 'RATE_LIMITED';
  }
  if (code === 'CONFLICT' || code === 'DUPLICATE_RESOURCE' || statusCode === 409) {
    return 'CONFLICT';
  }
  if (code === 'NOT_FOUND' || statusCode === 404) {
    return 'NOT_FOUND';
  }
  if (code === 'INVALID_ID') {
    return 'INVALID_ID';
  }
  if (
    code === 'VALIDATION_ERROR' ||
    code === 'BAD_REQUEST' ||
    code === 'INVALID_JSON' ||
    statusCode === 400 ||
    statusCode === 422
  ) {
    return 'VALIDATION_ERROR';
  }
  if (statusCode !== undefined && statusCode >= 500) {
    return 'SERVER_ERROR';
  }
  return 'UNKNOWN_ERROR';
}

function getFriendlyStatusMessage(statusCode: number): string {
  if (statusCode === 401) return 'Your session has expired. Please sign in again.';
  if (statusCode === 403) return 'You do not have permission to perform this action.';
  if (statusCode === 404) return 'The requested resource was not found.';
  if (statusCode === 409) return 'A conflict occurred with an existing record.';
  if (statusCode === 429) return 'Too many requests. Please wait a moment and try again.';
  if (statusCode >= 500) {
    return 'The server encountered an unexpected error. Please try again later.';
  }
  return 'The request could not be completed.';
}

/**
 * Normalizes Axios, network, timeout, cancellation, and backend error envelopes into ApiClientError.
 */
export function normalizeApiError(error: unknown): ApiClientError {
  if (error instanceof ApiClientError) {
    return error;
  }

  if (axios.isCancel(error)) {
    return new ApiClientError({
      kind: 'CANCELLED',
      code: 'REQUEST_CANCELLED',
      message: 'Request was cancelled.',
      isRetryable: false,
    });
  }

  if (axios.isAxiosError(error)) {
    const axiosErr = error as AxiosError<unknown>;

    if (axiosErr.code === 'ERR_CANCELED') {
      return new ApiClientError({
        kind: 'CANCELLED',
        code: 'REQUEST_CANCELLED',
        message: 'Request was cancelled.',
        isRetryable: false,
      });
    }

    if (
      axiosErr.code === 'ECONNABORTED' ||
      axiosErr.code === 'ETIMEDOUT' ||
      axiosErr.message.toLowerCase().includes('timeout')
    ) {
      return new ApiClientError({
        kind: 'TIMEOUT_ERROR',
        code: 'REQUEST_TIMEOUT',
        message: 'The request timed out. Please check your connection and try again.',
        isRetryable: true,
      });
    }

    if (!axiosErr.response) {
      return new ApiClientError({
        kind: 'NETWORK_ERROR',
        code: 'NETWORK_ERROR',
        message:
          'Unable to connect to the backend server. Please verify the server is running.',
        isRetryable: true,
      });
    }

    const { status, data } = axiosErr.response;

    if (isApiErrorEnvelope(data)) {
      const { code, message, details } = data.error;
      const kind = mapStatusAndCodeToKind(status, code);
      const fieldErrors = extractFieldErrors(details, message);

      if (kind === 'CONFLICT' && Object.keys(fieldErrors).length === 0) {
        if (message.toLowerCase().includes('email')) {
          fieldErrors.email = message;
        }
      }

      return new ApiClientError({
        kind,
        statusCode: status,
        code,
        message:
          kind === 'SERVER_ERROR'
            ? 'The server encountered an internal error. Please try again shortly.'
            : message,
        fieldErrors,
        isRetryable: kind === 'SERVER_ERROR',
      });
    }

    const kind = mapStatusAndCodeToKind(status, 'HTTP_ERROR');
    return new ApiClientError({
      kind,
      statusCode: status,
      code: `HTTP_${status}`,
      message: getFriendlyStatusMessage(status),
      isRetryable: status >= 500,
    });
  }

  return new ApiClientError({
    kind: 'UNKNOWN_ERROR',
    code: 'UNKNOWN_ERROR',
    message: 'An unexpected error occurred. Please try again.',
    isRetryable: false,
  });
}
