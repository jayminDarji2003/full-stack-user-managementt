import { z } from 'zod';
import { apiClient } from '@/api/axios';
import { API_ENDPOINTS, getHealthEndpointUrl } from '@/api/endpoints';
import { ApiClientError, PaginationMeta } from '@/types/api';
import {
  healthStatusSchema,
  paginationMetaSchema,
  userEntitySchema,
} from '../schemas/user.schemas';
import {
  CreateUserPayload,
  GetUsersParams,
  HealthStatus,
  PaginatedUsersResponse,
  UpdateUserPayload,
  User,
} from '../types/user.types';

const baseSuccessEnvelopeSchema = z.object({
  success: z.literal(true),
  message: z.string(),
  data: z.unknown(),
  meta: paginationMetaSchema.optional(),
});

function parseApiPayload<T>(schema: z.ZodType<T>, rawResponse: unknown): {
  data: T;
  meta?: PaginationMeta;
} {
  const parsedEnvelope = baseSuccessEnvelopeSchema.safeParse(rawResponse);
  if (!parsedEnvelope.success) {
    throw new ApiClientError({
      kind: 'UNEXPECTED_RESPONSE',
      code: 'UNEXPECTED_RESPONSE',
      message: 'Received an unexpected response format from the server.',
      isRetryable: false,
    });
  }

  const parsedData = schema.safeParse(parsedEnvelope.data.data);
  if (!parsedData.success) {
    throw new ApiClientError({
      kind: 'UNEXPECTED_RESPONSE',
      code: 'UNEXPECTED_RESPONSE',
      message: 'Received unexpected data structure from the server.',
      isRetryable: false,
    });
  }

  return {
    data: parsedData.data,
    meta: parsedEnvelope.data.meta,
  };
}

function buildQueryParams(params?: GetUsersParams): Record<string, string | number> {
  if (!params) return {};

  const cleaned: Record<string, string | number> = {};
  if (params.page !== undefined) cleaned.page = params.page;
  if (params.limit !== undefined) cleaned.limit = params.limit;
  if (params.search && params.search.trim().length > 0) {
    cleaned.search = params.search.trim();
  }
  if (params.role) cleaned.role = params.role;
  if (params.status) cleaned.status = params.status;
  if (params.sortBy) cleaned.sortBy = params.sortBy;
  if (params.sortOrder) cleaned.sortOrder = params.sortOrder;

  return cleaned;
}

export async function getHealth(signal?: AbortSignal): Promise<HealthStatus> {
  const response = await apiClient.get<unknown>(getHealthEndpointUrl(), { signal });
  const { data } = parseApiPayload(healthStatusSchema, response.data);
  return data;
}

export async function getUsers(
  params?: GetUsersParams,
  signal?: AbortSignal,
): Promise<PaginatedUsersResponse> {
  const response = await apiClient.get<unknown>(API_ENDPOINTS.USERS.ROOT, {
    params: buildQueryParams(params),
    signal,
  });

  const { data, meta } = parseApiPayload(z.array(userEntitySchema), response.data);

  if (!meta) {
    throw new ApiClientError({
      kind: 'UNEXPECTED_RESPONSE',
      code: 'UNEXPECTED_RESPONSE',
      message: 'Pagination metadata was missing from the server response.',
      isRetryable: false,
    });
  }

  return { users: data, meta };
}

export async function getUserById(id: string, signal?: AbortSignal): Promise<User> {
  const response = await apiClient.get<unknown>(API_ENDPOINTS.USERS.BY_ID(id), {
    signal,
  });
  const { data } = parseApiPayload(userEntitySchema, response.data);
  return data;
}

export async function createUser(payload: CreateUserPayload): Promise<User> {
  const response = await apiClient.post<unknown>(API_ENDPOINTS.USERS.ROOT, payload);
  const { data } = parseApiPayload(userEntitySchema, response.data);
  return data;
}

export async function updateUser(
  id: string,
  payload: UpdateUserPayload,
): Promise<User> {
  const response = await apiClient.patch<unknown>(
    API_ENDPOINTS.USERS.BY_ID(id),
    payload,
  );
  const { data } = parseApiPayload(userEntitySchema, response.data);
  return data;
}

export async function replaceUser(
  id: string,
  payload: CreateUserPayload,
): Promise<User> {
  const response = await apiClient.put<unknown>(
    API_ENDPOINTS.USERS.BY_ID(id),
    payload,
  );
  const { data } = parseApiPayload(userEntitySchema, response.data);
  return data;
}

export async function deleteUser(id: string): Promise<User> {
  const response = await apiClient.delete<unknown>(API_ENDPOINTS.USERS.BY_ID(id));
  const { data } = parseApiPayload(userEntitySchema, response.data);
  return data;
}
