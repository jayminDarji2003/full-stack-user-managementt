export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ApiSuccessResponse<T> {
  success: true;
  message: string;
  data: T;
  meta?: PaginationMeta;
}

export interface ApiErrorDetail {
  field?: string;
  message: string;
}

export interface ApiErrorEnvelope {
  success: false;
  error: {
    code: string;
    message: string;
    details?: ApiErrorDetail[] | Record<string, unknown>;
  };
}

export type NormalizedApiErrorKind =
  | 'NETWORK_ERROR'
  | 'TIMEOUT_ERROR'
  | 'CANCELLED'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'RATE_LIMITED'
  | 'VALIDATION_ERROR'
  | 'CONFLICT'
  | 'NOT_FOUND'
  | 'INVALID_ID'
  | 'SERVER_ERROR'
  | 'UNEXPECTED_RESPONSE'
  | 'UNKNOWN_ERROR';

export interface ApiClientErrorOptions {
  kind: NormalizedApiErrorKind;
  message: string;
  statusCode?: number;
  code: string;
  fieldErrors?: Record<string, string>;
  isRetryable?: boolean;
}

export class ApiClientError extends Error {
  public readonly kind: NormalizedApiErrorKind;
  public readonly statusCode?: number;
  public readonly code: string;
  public readonly fieldErrors: Record<string, string>;
  public readonly isRetryable: boolean;

  constructor(options: ApiClientErrorOptions) {
    super(options.message);
    this.name = 'ApiClientError';
    this.kind = options.kind;
    this.statusCode = options.statusCode;
    this.code = options.code;
    this.fieldErrors = options.fieldErrors ?? {};
    this.isRetryable = options.isRetryable ?? false;
  }
}
