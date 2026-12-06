import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.js';
import { ConflictError, NotFoundError } from '../src/errors/AppError.js';
import { UserModel } from '../src/modules/users/user.model.js';
import { UserService, userService } from '../src/modules/users/user.service.js';

const app = createApp();

const validObjectId = '65f1a2b3c4d5e6f7a8b9c0d1';

const sampleUser = {
  id: validObjectId,
  name: 'Alice Johnson',
  email: 'alice@example.com',
  phone: '+1 555-0100',
  role: 'admin' as const,
  status: 'active' as const,
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
};

describe('Health & Fallback Routes', () => {
  it('GET /health returns 200 with service status', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
  });

  it('returns 404 JSON envelope for unknown routes', async () => {
    const res = await request(app).get('/api/v1/unknown');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});

describe('Users API Routes & Validation', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('POST /api/v1/users creates a user with valid input', async () => {
    const spy = vi
      .spyOn(userService, 'createUser')
      .mockResolvedValue(sampleUser as never);

    const res = await request(app).post('/api/v1/users').send({
      name: '  Alice Johnson  ',
      email: 'ALICE@example.com',
      phone: '+1 555-0100',
      role: 'admin',
      status: 'active',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.email).toBe('alice@example.com');
    expect(spy).toHaveBeenCalledWith({
      name: 'Alice Johnson',
      email: 'alice@example.com',
      phone: '+1 555-0100',
      role: 'admin',
      status: 'active',
    });
  });

  it('POST /api/v1/users returns 400 on invalid email and short name', async () => {
    const res = await request(app).post('/api/v1/users').send({
      name: 'A',
      email: 'not-an-email',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details.length).toBeGreaterThanOrEqual(2);
  });

  it('POST /api/v1/users returns 409 when email already exists', async () => {
    vi.spyOn(userService, 'createUser').mockRejectedValue(
      new ConflictError('A user with email "alice@example.com" already exists'),
    );

    const res = await request(app).post('/api/v1/users').send({
      name: 'Alice Johnson',
      email: 'alice@example.com',
    });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('CONFLICT');
  });

  it('GET /api/v1/users returns paginated users', async () => {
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

    const res = await request(app).get('/api/v1/users?page=1&limit=10&role=admin');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.meta.totalItems).toBe(1);
  });

  it('GET /api/v1/users/:id returns 400 for malformed ObjectId', async () => {
    const res = await request(app).get('/api/v1/users/invalid-id');

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('GET /api/v1/users/:id returns 200 when user exists', async () => {
    vi.spyOn(userService, 'getUserById').mockResolvedValue(sampleUser as never);

    const res = await request(app).get(`/api/v1/users/${validObjectId}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBe(validObjectId);
  });

  it('GET /api/v1/users/:id returns 404 when user is missing', async () => {
    vi.spyOn(userService, 'getUserById').mockRejectedValue(
      new NotFoundError(`User with ID "${validObjectId}" was not found`),
    );

    const res = await request(app).get(`/api/v1/users/${validObjectId}`);

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('PATCH /api/v1/users/:id rejects empty body', async () => {
    const res = await request(app).patch(`/api/v1/users/${validObjectId}`).send({});

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('PATCH /api/v1/users/:id updates user fields', async () => {
    const updated = { ...sampleUser, status: 'inactive' as const };
    vi.spyOn(userService, 'updateUser').mockResolvedValue(updated as never);

    const res = await request(app)
      .patch(`/api/v1/users/${validObjectId}`)
      .send({ status: 'inactive' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('inactive');
  });

  it('DELETE /api/v1/users/:id deletes user and returns 200', async () => {
    vi.spyOn(userService, 'deleteUser').mockResolvedValue(sampleUser as never);

    const res = await request(app).delete(`/api/v1/users/${validObjectId}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBe(validObjectId);
  });
});

describe('UserService Unit Tests', () => {
  const service = new UserService();

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('throws ConflictError when creating user with duplicate email', async () => {
    vi.spyOn(UserModel, 'findOne').mockReturnValue({
      lean: vi.fn().mockResolvedValue({ _id: validObjectId }),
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

  it('unsets phone when updateUser receives empty string', async () => {
    const updateSpy = vi
      .spyOn(UserModel, 'findByIdAndUpdate')
      .mockResolvedValue(sampleUser as never);

    await service.updateUser(validObjectId, { phone: '' });

    expect(updateSpy).toHaveBeenCalledWith(
      validObjectId,
      { $set: {}, $unset: { phone: '' } },
      { new: true, runValidators: true },
    );
  });
});
