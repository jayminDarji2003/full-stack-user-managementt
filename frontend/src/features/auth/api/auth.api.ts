import { z } from 'zod';
import { apiClient } from '@/api/axios';
import { API_ENDPOINTS } from '@/api/endpoints';
import { userEntitySchema } from '@/features/users/schemas/user.schemas';
import { User } from '@/features/users/types/user.types';
import { ApiClientError } from '@/types/api';
import { authSessionSchema } from '../schemas/auth.schemas';
import {
  AuthSession,
  ChangePasswordPayload,
  LoginPayload,
  RegisterPayload,
} from '../types/auth.types';

const baseEnvelopeSchema = z.object({
  success: z.literal(true),
  message: z.string(),
  data: z.unknown(),
});

function parseAuthPayload<T>(schema: z.ZodType<T>, rawResponse: unknown): T {
  const parsedEnvelope = baseEnvelopeSchema.safeParse(rawResponse);
  if (!parsedEnvelope.success) {
    throw new ApiClientError({
      kind: 'UNEXPECTED_RESPONSE',
      code: 'UNEXPECTED_RESPONSE',
      message: 'Received an unexpected response format from the server.',
    });
  }

  const parsedData = schema.safeParse(parsedEnvelope.data.data);
  if (!parsedData.success) {
    throw new ApiClientError({
      kind: 'UNEXPECTED_RESPONSE',
      code: 'UNEXPECTED_RESPONSE',
      message: 'Received unexpected authentication data from the server.',
    });
  }

  return parsedData.data;
}

export async function loginRequest(payload: LoginPayload): Promise<AuthSession> {
  const response = await apiClient.post<unknown>(API_ENDPOINTS.AUTH.LOGIN, payload);
  return parseAuthPayload(authSessionSchema, response.data);
}

export async function registerRequest(payload: RegisterPayload): Promise<AuthSession> {
  const response = await apiClient.post<unknown>(API_ENDPOINTS.AUTH.REGISTER, payload);
  return parseAuthPayload(authSessionSchema, response.data);
}

export async function refreshSessionRequest(): Promise<AuthSession> {
  const response = await apiClient.post<unknown>(API_ENDPOINTS.AUTH.REFRESH, {});
  return parseAuthPayload(authSessionSchema, response.data);
}

export async function logoutRequest(): Promise<void> {
  await apiClient.post(API_ENDPOINTS.AUTH.LOGOUT, {});
}

export async function getMeRequest(): Promise<User> {
  const response = await apiClient.get<unknown>(API_ENDPOINTS.AUTH.ME);
  return parseAuthPayload(userEntitySchema, response.data);
}

export async function changePasswordRequest(
  payload: ChangePasswordPayload,
): Promise<void> {
  await apiClient.patch(API_ENDPOINTS.AUTH.CHANGE_PASSWORD, payload);
}
