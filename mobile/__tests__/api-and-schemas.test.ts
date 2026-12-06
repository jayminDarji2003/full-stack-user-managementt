/// <reference types="jest" />

import { AxiosError, AxiosHeaders } from 'axios';
import { apiClient } from '@/api/axios';
import { normalizeApiError } from '@/api/error-handler';
import { getUsers } from '@/features/users/api/users.api';
import { isValidObjectId, userFormSchema } from '@/features/users/schemas/user.schemas';
import { User } from '@/features/users/types/user.types';
import { buildPatchPayload, getUserInitials } from '@/features/users/utils/userFormatters';
import { ApiClientError } from '@/types/api';

function makeAxiosResponseError(status: number, data: unknown): AxiosError {
  const headers = new AxiosHeaders();
  return new AxiosError(
    'Request failed',
    'ERR_BAD_RESPONSE',
    undefined,
    undefined,
    {
      status,
      statusText: 'Error',
      headers,
      config: { headers },
      data,
    },
  );
}

describe('normalizeApiError', () => {
  it('normalizes network error without response', () => {
    const err = new AxiosError('Network Error', 'ERR_NETWORK', undefined, {});
    const normalized = normalizeApiError(err);

    expect(normalized).toBeInstanceOf(ApiClientError);
    expect(normalized.kind).toBe('NETWORK_ERROR');
    expect(normalized.isRetryable).toBe(true);
  });

  it('normalizes timeout error', () => {
    const err = new AxiosError('timeout of 10000ms exceeded', 'ECONNABORTED');
    const normalized = normalizeApiError(err);

    expect(normalized.kind).toBe('TIMEOUT_ERROR');
    expect(normalized.isRetryable).toBe(true);
  });

  it('maps 400 VALIDATION_ERROR details onto fieldErrors', () => {
    const err = makeAxiosResponseError(400, {
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Request validation failed',
        details: [
          { field: 'name', message: 'Name must be at least 2 characters' },
          { field: 'email', message: 'Invalid email address' },
        ],
      },
    });

    const normalized = normalizeApiError(err);
    expect(normalized.kind).toBe('VALIDATION_ERROR');
    expect(normalized.fieldErrors).toEqual({
      name: 'Name must be at least 2 characters',
      email: 'Invalid email address',
    });
  });

  it('maps 409 CONFLICT email error onto fieldErrors.email', () => {
    const err = makeAxiosResponseError(409, {
      success: false,
      error: {
        code: 'CONFLICT',
        message: 'A user with email "alice@example.com" already exists',
      },
    });

    const normalized = normalizeApiError(err);
    expect(normalized.kind).toBe('CONFLICT');
    expect(normalized.fieldErrors.email).toContain('already exists');
  });

  it('sanitizes 500 server error messages', () => {
    const err = makeAxiosResponseError(500, {
      success: false,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'MongoTopologyClosedError: sensitive internal trace',
      },
    });

    const normalized = normalizeApiError(err);
    expect(normalized.kind).toBe('SERVER_ERROR');
    expect(normalized.message).not.toContain('MongoTopologyClosedError');
    expect(normalized.isRetryable).toBe(true);
  });
});

describe('User schemas, formatters & API payload validation', () => {
  it('validates 24-hex ObjectIds', () => {
    expect(isValidObjectId('65f1a2b3c4d5e6f7a8b9c0d1')).toBe(true);
    expect(isValidObjectId('invalid-id-123')).toBe(false);
  });

  it('validates user form input with Zod', () => {
    const valid = userFormSchema.safeParse({
      name: '  Alice Johnson  ',
      email: 'ALICE@Example.com',
      phone: '+1 555-0100',
      role: 'admin',
      status: 'active',
    });

    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.name).toBe('Alice Johnson');
      expect(valid.data.email).toBe('alice@example.com');
    }

    const invalid = userFormSchema.safeParse({
      name: 'A',
      email: 'bad-email',
      phone: '12',
      role: 'user',
      status: 'active',
    });
    expect(invalid.success).toBe(false);
  });

  it('builds minimal PATCH diff and sends empty string when phone is cleared', () => {
    const existing: User = {
      id: '65f1a2b3c4d5e6f7a8b9c0d1',
      name: 'Alice Johnson',
      email: 'alice@example.com',
      phone: '+1 555-0100',
      role: 'manager',
      status: 'active',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    };

    expect(
      buildPatchPayload(existing, {
        name: 'Alice Johnson',
        email: 'alice@example.com',
        phone: '+1 555-0100',
        role: 'manager',
        status: 'active',
      }),
    ).toEqual({});

    expect(
      buildPatchPayload(existing, {
        name: 'Alice Updated',
        email: 'alice@example.com',
        phone: '',
        role: 'admin',
        status: 'active',
      }),
    ).toEqual({
      name: 'Alice Updated',
      phone: '',
      role: 'admin',
    });
  });

  it('computes initials safely even for blank input', () => {
    expect(getUserInitials('Alice Johnson')).toBe('AJ');
    expect(getUserInitials('Madonna')).toBe('MA');
    expect(getUserInitials('   ')).toBe('U');
  });

  it('rejects unexpected backend response formats cleanly', async () => {
    const spy = jest.spyOn(apiClient, 'get').mockResolvedValueOnce({
      data: { unexpected: true },
    } as never);

    await expect(getUsers()).rejects.toMatchObject({
      kind: 'UNEXPECTED_RESPONSE',
    });

    spy.mockRestore();
  });
});
