import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.js';
import { env } from '../src/config/env.js';
import { RefreshTokenModel } from '../src/modules/auth/refreshToken.model.js';
import { UserModel } from '../src/modules/users/user.model.js';

const app = createApp();
const validUserId = '65f1a2b3c4d5e6f7a8b9c0d1';

function createAccessToken(id = validUserId, role: 'admin' | 'manager' | 'user' = 'user') {
  return jwt.sign(
    { sub: id, email: 'user@example.com', role, type: 'access' },
    env.JWT_ACCESS_SECRET,
    { expiresIn: '15m' },
  );
}

describe('Auth Routes & Lifecycle', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('POST /api/v1/auth/register creates a standard user and sets refresh cookie', async () => {
    vi.spyOn(UserModel, 'findOne').mockReturnValue({
      lean: vi.fn().mockResolvedValue(null),
    } as never);

    const createdUser = {
      id: validUserId,
      _id: validUserId,
      name: 'New User',
      email: 'new@example.com',
      role: 'user',
      status: 'active',
    };

    vi.spyOn(UserModel, 'create').mockResolvedValue(createdUser as never);
    vi.spyOn(RefreshTokenModel, 'create').mockResolvedValue({} as never);

    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'New User',
      email: 'new@example.com',
      password: 'Password123',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.accessToken).toBeTruthy();
    expect(res.body.data.user.role).toBe('user');
    expect(res.headers['set-cookie']?.[0]).toContain('refreshToken=');
  });

  it('POST /api/v1/auth/login rejects passwordless legacy user cleanly with 401', async () => {
    vi.spyOn(UserModel, 'findOne').mockReturnValue({
      select: vi.fn().mockResolvedValue({
        _id: validUserId,
        email: 'legacy@example.com',
        status: 'active',
        passwordHash: undefined,
      }),
    } as never);

    const res = await request(app).post('/api/v1/auth/login').send({
      email: 'legacy@example.com',
      password: 'Password123',
    });

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
  });

  it('POST /api/v1/auth/login rejects inactive accounts with 403', async () => {
    const hash = await bcrypt.hash('Password123', 4);
    vi.spyOn(UserModel, 'findOne').mockReturnValue({
      select: vi.fn().mockResolvedValue({
        _id: validUserId,
        email: 'inactive@example.com',
        status: 'inactive',
        passwordHash: hash,
      }),
    } as never);

    const res = await request(app).post('/api/v1/auth/login').send({
      email: 'inactive@example.com',
      password: 'Password123',
    });

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('POST /api/v1/auth/login succeeds for valid active user', async () => {
    const hash = await bcrypt.hash('Password123', 4);
    vi.spyOn(UserModel, 'findOne').mockReturnValue({
      select: vi.fn().mockResolvedValue({
        id: validUserId,
        _id: validUserId,
        name: 'Alice',
        email: 'alice@example.com',
        role: 'admin',
        status: 'active',
        passwordHash: hash,
      }),
    } as never);
    vi.spyOn(RefreshTokenModel, 'create').mockResolvedValue({} as never);

    const res = await request(app).post('/api/v1/auth/login').send({
      email: 'alice@example.com',
      password: 'Password123',
    });

    expect(res.status).toBe(200);
    expect(res.body.data.accessToken).toBeTruthy();
    expect(res.body.data.user.role).toBe('admin');
  });

  it('POST /api/v1/auth/refresh revokes token family on token reuse', async () => {
    const refreshJwt = jwt.sign(
      { sub: validUserId, familyId: 'fam-1', jti: 'jti-1', type: 'refresh' },
      env.JWT_REFRESH_SECRET,
      { expiresIn: '7d' },
    );

    vi.spyOn(RefreshTokenModel, 'findOne').mockResolvedValue({
      _id: 'rt-1',
      familyId: 'fam-1',
      revokedAt: new Date(),
      expiresAt: new Date(Date.now() + 60_000),
    } as never);

    const revokeManySpy = vi
      .spyOn(RefreshTokenModel, 'updateMany')
      .mockResolvedValue({} as never);

    const res = await request(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: refreshJwt });

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('TOKEN_REVOKED');
    expect(revokeManySpy).toHaveBeenCalledWith(
      { familyId: 'fam-1', revokedAt: null },
      expect.any(Object),
    );
  });

  it('GET /api/v1/auth/me requires Bearer token and returns current user', async () => {
    const unauthRes = await request(app).get('/api/v1/auth/me');
    expect(unauthRes.status).toBe(401);

    const token = createAccessToken(validUserId, 'admin');
    vi.spyOn(UserModel, 'findById')
      .mockReturnValueOnce({
        select: vi.fn().mockReturnValue({
          lean: vi.fn().mockResolvedValue({
            _id: validUserId,
            email: 'admin@example.com',
            role: 'admin',
            status: 'active',
          }),
        }),
      } as never)
      .mockResolvedValueOnce({
        id: validUserId,
        name: 'System Admin',
        email: 'admin@example.com',
        role: 'admin',
        status: 'active',
      } as never);

    const authRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(authRes.status).toBe(200);
    expect(authRes.body.data.email).toBe('admin@example.com');
  });
});
