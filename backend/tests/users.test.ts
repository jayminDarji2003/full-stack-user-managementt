import jwt from 'jsonwebtoken';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.js';
import { env } from '../src/config/env.js';
import { ConflictError, ForbiddenError, NotFoundError } from '../src/errors/AppError.js';
import { RefreshTokenModel } from '../src/modules/auth/refreshToken.model.js';
import { UserModel, UserRole } from '../src/modules/users/user.model.js';
import { UserService, userService } from '../src/modules/users/user.service.js';

const app = createApp();

const adminId = '65f1a2b3c4d5e6f7a8b9c0d1';
const managerId = '65f1a2b3c4d5e6f7a8b9c0d2';
const standardUserId = '65f1a2b3c4d5e6f7a8b9c0d3';
const otherUserId = '65f1a2b3c4d5e6f7a8b9c0d4';

const sampleUser = {
  id: otherUserId,
  name: 'Alice Johnson',
  email: 'alice@example.com',
  phone: '+1 555-0100',
  role: 'user' as const,
  status: 'active' as const,
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
};

function makeAccessToken(id: string, role: UserRole): string {
  return jwt.sign(
    { sub: id, email: `${role}@example.com`, role, type: 'access' },
    env.JWT_ACCESS_SECRET,
    { expiresIn: '15m' },
  );
}

function mockAuthenticatedActor(id: string, role: UserRole): void {
  vi.spyOn(UserModel, 'findById').mockReturnValueOnce({
    select: vi.fn().mockReturnValue({
      lean: vi.fn().mockResolvedValue({
        _id: id,
        email: `${role}@example.com`,
        role,
        status: 'active',
      }),
    }),
  } as never);
}

describe('Health & Fallback Routes', () => {
  it('GET /health returns 200 with service status and X-Request-Id header', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
    expect(res.headers['x-request-id']).toBeTruthy();
  });

  it('returns 404 JSON envelope for unknown routes', async () => {
    const res = await request(app).get('/api/v1/unknown');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});

describe('Users API Authentication & RBAC', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('rejects unauthenticated requests to /api/v1/users with 401', async () => {
    const res = await request(app).get('/api/v1/users');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('blocks standard user from listing all users (403)', async () => {
    mockAuthenticatedActor(standardUserId, 'user');
    const token = makeAccessToken(standardUserId, 'user');

    const res = await request(app)
      .get('/api/v1/users')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('blocks standard user from viewing another user profile (403)', async () => {
    mockAuthenticatedActor(standardUserId, 'user');
    const token = makeAccessToken(standardUserId, 'user');

    const res = await request(app)
      .get(`/api/v1/users/${otherUserId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('allows standard user to view their own profile (200)', async () => {
    mockAuthenticatedActor(standardUserId, 'user');
    const token = makeAccessToken(standardUserId, 'user');
    vi.spyOn(userService, 'getUserById').mockResolvedValue({
      ...sampleUser,
      id: standardUserId,
    } as never);

    const res = await request(app)
      .get(`/api/v1/users/${standardUserId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(standardUserId);
  });

  it('blocks manager from deleting users (403)', async () => {
    mockAuthenticatedActor(managerId, 'manager');
    const token = makeAccessToken(managerId, 'manager');

    const res = await request(app)
      .delete(`/api/v1/users/${otherUserId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('POST /api/v1/users creates a user as admin', async () => {
    mockAuthenticatedActor(adminId, 'admin');
    const token = makeAccessToken(adminId, 'admin');
    const spy = vi
      .spyOn(userService, 'createUser')
      .mockResolvedValue(sampleUser as never);

    const res = await request(app)
      .post('/api/v1/users')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: '  Alice Johnson  ',
        email: 'ALICE@example.com',
        phone: '+1 555-0100',
        role: 'user',
        status: 'active',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(spy).toHaveBeenCalled();
  });

  it('POST /api/v1/users returns 400 on invalid email and short name', async () => {
    mockAuthenticatedActor(adminId, 'admin');
    const token = makeAccessToken(adminId, 'admin');

    const res = await request(app)
      .post('/api/v1/users')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'A',
        email: 'not-an-email',
      });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('POST /api/v1/users returns 409 when email already exists', async () => {
    mockAuthenticatedActor(adminId, 'admin');
    const token = makeAccessToken(adminId, 'admin');
    vi.spyOn(userService, 'createUser').mockRejectedValue(
      new ConflictError('A user with email "alice@example.com" already exists'),
    );

    const res = await request(app)
      .post('/api/v1/users')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Alice Johnson',
        email: 'alice@example.com',
      });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('CONFLICT');
  });

  it('GET /api/v1/users returns paginated users for admin/manager', async () => {
    mockAuthenticatedActor(managerId, 'manager');
    const token = makeAccessToken(managerId, 'manager');
    vi.spyOn(userService, 'getAllUsers').mockResolvedValue({
      users: [sampleUser as never],
      meta: {
        page: 1,
        limit: 10,
        totalItems: 1,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false,
      },
    });

    const res = await request(app)
      .get('/api/v1/users?page=1&limit=10&role=user')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.meta.totalItems).toBe(1);
  });

  it('GET /api/v1/users/:id returns 400 for malformed ObjectId', async () => {
    mockAuthenticatedActor(adminId, 'admin');
    const token = makeAccessToken(adminId, 'admin');

    const res = await request(app)
      .get('/api/v1/users/invalid-id')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('GET /api/v1/users/:id returns 404 when user is missing', async () => {
    mockAuthenticatedActor(adminId, 'admin');
    const token = makeAccessToken(adminId, 'admin');
    vi.spyOn(userService, 'getUserById').mockRejectedValue(
      new NotFoundError(`User with ID "${otherUserId}" was not found`),
    );

    const res = await request(app)
      .get(`/api/v1/users/${otherUserId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('PATCH /api/v1/users/:id rejects empty body', async () => {
    mockAuthenticatedActor(adminId, 'admin');
    const token = makeAccessToken(adminId, 'admin');

    const res = await request(app)
      .patch(`/api/v1/users/${otherUserId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('DELETE /api/v1/users/:id deletes user for admin and returns 200', async () => {
    mockAuthenticatedActor(adminId, 'admin');
    const token = makeAccessToken(adminId, 'admin');
    vi.spyOn(userService, 'deleteUser').mockResolvedValue(sampleUser as never);

    const res = await request(app)
      .delete(`/api/v1/users/${otherUserId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(otherUserId);
  });
});

describe('UserService Unit & RBAC Tests', () => {
  const service = new UserService();

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('prevents manager from creating admin user', async () => {
    await expect(
      service.createUser(
        {
          name: 'Boss',
          email: 'boss@example.com',
          role: 'admin',
          status: 'active',
        },
        { id: managerId, email: 'mgr@example.com', role: 'manager' },
      ),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it('prevents admin from deleting themselves', async () => {
    await expect(
      service.deleteUser(adminId, {
        id: adminId,
        email: 'admin@example.com',
        role: 'admin',
      }),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it('prevents standard user from elevating own role', async () => {
    vi.spyOn(UserModel, 'findById').mockResolvedValue({
      ...sampleUser,
      id: standardUserId,
    } as never);

    await expect(
      service.updateUser(
        standardUserId,
        { role: 'admin' },
        { id: standardUserId, email: 'user@example.com', role: 'user' },
      ),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it('throws ConflictError when creating user with duplicate email', async () => {
    vi.spyOn(UserModel, 'findOne').mockReturnValue({
      lean: vi.fn().mockResolvedValue({ _id: otherUserId }),
    } as never);

    await expect(
      service.createUser({
        name: 'Alice',
        email: 'alice@example.com',
        role: 'user',
        status: 'active',
      }),
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it('escapes regex characters in search query and calculates pagination meta', async () => {
    const limitMock = vi.fn().mockResolvedValue([sampleUser]);
    const skipMock = vi.fn().mockReturnValue({ limit: limitMock });
    const sortMock = vi.fn().mockReturnValue({ skip: skipMock });
    const findSpy = vi.spyOn(UserModel, 'find').mockReturnValue({
      sort: sortMock,
    } as never);
    vi.spyOn(UserModel, 'countDocuments').mockResolvedValue(25);

    const result = await service.getAllUsers({
      page: 2,
      limit: 10,
      search: 'alice+1',
      sortBy: 'createdAt',
      sortOrder: 'desc',
    });

    const filterArg = findSpy.mock.calls[0]?.[0] as { $or?: Array<{ name: RegExp }> };
    expect(filterArg.$or?.[0]?.name.source).toContain('alice\\+1');
    expect(skipMock).toHaveBeenCalledWith(10);
    expect(limitMock).toHaveBeenCalledWith(10);
    expect(result.meta).toEqual({
      page: 2,
      limit: 10,
      totalItems: 25,
      totalPages: 3,
      hasNextPage: true,
      hasPrevPage: true,
    });
  });

  it('unsets phone when updateUser receives empty string and cleans up refresh tokens on delete', async () => {
    vi.spyOn(UserModel, 'findById').mockResolvedValue(sampleUser as never);
    const updateSpy = vi
      .spyOn(UserModel, 'findByIdAndUpdate')
      .mockResolvedValue(sampleUser as never);

    await service.updateUser(otherUserId, { phone: '' });

    expect(updateSpy).toHaveBeenCalledWith(
      otherUserId,
      { $set: {}, $unset: { phone: '' } },
      { new: true, runValidators: true },
    );

    vi.spyOn(UserModel, 'findByIdAndDelete').mockResolvedValue(sampleUser as never);
    const rtDeleteSpy = vi
      .spyOn(RefreshTokenModel, 'deleteMany')
      .mockResolvedValue({} as never);

    await service.deleteUser(otherUserId, {
      id: adminId,
      email: 'admin@example.com',
      role: 'admin',
    });
    expect(rtDeleteSpy).toHaveBeenCalledWith({ userId: otherUserId });
  });
});
