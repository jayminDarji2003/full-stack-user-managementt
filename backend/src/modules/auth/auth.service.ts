import { createHash, randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
} from '../../errors/AppError.js';
import { IUserDocument, UserModel, UserRole } from '../users/user.model.js';
import {
  ChangePasswordInput,
  LoginInput,
  RegisterInput,
} from './auth.schema.js';
import { RefreshTokenModel } from './refreshToken.model.js';

export interface AuthSessionMeta {
  userAgent?: string;
  ipAddress?: string;
}

export interface AuthResult {
  user: IUserDocument;
  accessToken: string;
  refreshToken: string;
  refreshMaxAgeMs: number;
}

interface RefreshTokenPayload {
  sub: string;
  familyId: string;
  jti: string;
  type: 'refresh';
}

const BCRYPT_SALT_ROUNDS = 12;

function hashToken(rawToken: string): string {
  return createHash('sha256').update(rawToken).digest('hex');
}

export function parseDurationToMs(duration: string): number {
  const trimmed = duration.trim();
  const match = /^(\d+)([smhd])$/i.exec(trimmed);
  if (!match) {
    const asSeconds = Number(trimmed);
    if (Number.isFinite(asSeconds) && asSeconds > 0) {
      return asSeconds * 1000;
    }
    return 7 * 24 * 60 * 60 * 1000;
  }

  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();
  const multipliers: Record<string, number> = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };
  return amount * multipliers[unit];
}

function signAccessToken(userId: string, email: string, role: UserRole): string {
  return jwt.sign(
    { sub: userId, email, role, type: 'access' },
    env.JWT_ACCESS_SECRET,
    { expiresIn: env.JWT_ACCESS_EXPIRES_IN as jwt.SignOptions['expiresIn'] },
  );
}

function signRefreshToken(userId: string, familyId: string): string {
  return jwt.sign(
    { sub: userId, familyId, jti: randomUUID(), type: 'refresh' },
    env.JWT_REFRESH_SECRET,
    { expiresIn: env.JWT_REFRESH_EXPIRES_IN as jwt.SignOptions['expiresIn'] },
  );
}

export class AuthService {
  private async issueSession(
    user: IUserDocument,
    familyId: string,
    meta?: AuthSessionMeta,
  ): Promise<AuthResult> {
    const userId = user.id;
    const accessToken = signAccessToken(userId, user.email, user.role);
    const refreshToken = signRefreshToken(userId, familyId);
    const refreshMaxAgeMs = parseDurationToMs(env.JWT_REFRESH_EXPIRES_IN);

    await RefreshTokenModel.create({
      tokenHash: hashToken(refreshToken),
      userId: user._id,
      familyId,
      expiresAt: new Date(Date.now() + refreshMaxAgeMs),
      userAgent: meta?.userAgent?.slice(0, 512),
      ipAddress: meta?.ipAddress?.slice(0, 100),
    });

    return {
      user,
      accessToken,
      refreshToken,
      refreshMaxAgeMs,
    };
  }

  async register(input: RegisterInput, meta?: AuthSessionMeta): Promise<AuthResult> {
    const existing = await UserModel.findOne({ email: input.email }).lean();
    if (existing) {
      throw new ConflictError(`A user with email "${input.email}" already exists`);
    }

    const passwordHash = await bcrypt.hash(input.password, BCRYPT_SALT_ROUNDS);

    const user = await UserModel.create({
      name: input.name,
      email: input.email,
      ...(input.phone ? { phone: input.phone } : {}),
      passwordHash,
      role: 'user',
      status: 'active',
    });

    return this.issueSession(user, randomUUID(), meta);
  }

  async login(input: LoginInput, meta?: AuthSessionMeta): Promise<AuthResult> {
    const user = await UserModel.findOne({ email: input.email }).select('+passwordHash');

    if (!user || !user.passwordHash) {
      throw new UnauthorizedError('Invalid email or password', 'INVALID_CREDENTIALS');
    }

    const isValidPassword = await bcrypt.compare(input.password, user.passwordHash);
    if (!isValidPassword) {
      throw new UnauthorizedError('Invalid email or password', 'INVALID_CREDENTIALS');
    }

    if (user.status !== 'active') {
      throw new ForbiddenError('Your account is inactive. Please contact an administrator.');
    }

    return this.issueSession(user, randomUUID(), meta);
  }

  async refresh(rawRefreshToken: string, meta?: AuthSessionMeta): Promise<AuthResult> {
    if (!rawRefreshToken) {
      throw new UnauthorizedError('Refresh token is required', 'TOKEN_MISSING');
    }

    let decoded: RefreshTokenPayload;
    try {
      decoded = jwt.verify(rawRefreshToken, env.JWT_REFRESH_SECRET) as RefreshTokenPayload;
    } catch {
      throw new UnauthorizedError('Invalid or expired refresh token', 'TOKEN_INVALID');
    }

    if (decoded.type !== 'refresh' || !decoded.sub || !decoded.familyId) {
      throw new UnauthorizedError('Invalid refresh token', 'TOKEN_INVALID');
    }

    const tokenHash = hashToken(rawRefreshToken);
    const existingRecord = await RefreshTokenModel.findOne({ tokenHash });

    if (!existingRecord) {
      throw new UnauthorizedError('Refresh session was not found', 'TOKEN_INVALID');
    }

    if (existingRecord.revokedAt) {
      // Reuse detection: revoke all tokens in this session family
      await RefreshTokenModel.updateMany(
        { familyId: existingRecord.familyId, revokedAt: null },
        { $set: { revokedAt: new Date() } },
      );
      throw new UnauthorizedError(
        'Session expired due to security rotation. Please sign in again.',
        'TOKEN_REVOKED',
      );
    }

    if (existingRecord.expiresAt <= new Date()) {
      throw new UnauthorizedError('Refresh session has expired', 'TOKEN_EXPIRED');
    }

    const user = await UserModel.findById(existingRecord.userId);
    if (!user) {
      await RefreshTokenModel.updateOne(
        { _id: existingRecord._id },
        { $set: { revokedAt: new Date() } },
      );
      throw new UnauthorizedError('User account no longer exists', 'UNAUTHORIZED');
    }

    if (user.status !== 'active') {
      await RefreshTokenModel.updateOne(
        { _id: existingRecord._id },
        { $set: { revokedAt: new Date() } },
      );
      throw new ForbiddenError('Your account is inactive. Please contact an administrator.');
    }

    const result = await this.issueSession(user, existingRecord.familyId, meta);

    await RefreshTokenModel.updateOne(
      { _id: existingRecord._id },
      {
        $set: {
          revokedAt: new Date(),
          replacedByTokenHash: hashToken(result.refreshToken),
        },
      },
    );

    return result;
  }

  async logout(rawRefreshToken: string | undefined): Promise<void> {
    if (!rawRefreshToken) return;

    const tokenHash = hashToken(rawRefreshToken);
    await RefreshTokenModel.updateOne(
      { tokenHash, revokedAt: null },
      { $set: { revokedAt: new Date() } },
    );
  }

  async getMe(userId: string): Promise<IUserDocument> {
    const user = await UserModel.findById(userId);
    if (!user) {
      throw new NotFoundError('User account was not found');
    }
    return user;
  }

  async changePassword(userId: string, input: ChangePasswordInput): Promise<void> {
    const user = await UserModel.findById(userId).select('+passwordHash');
    if (!user) {
      throw new NotFoundError('User account was not found');
    }

    if (!user.passwordHash) {
      throw new UnauthorizedError('Password login is not enabled for this account');
    }

    const matches = await bcrypt.compare(input.currentPassword, user.passwordHash);
    if (!matches) {
      throw new UnauthorizedError(
        'Current password is incorrect',
        'INVALID_CURRENT_PASSWORD',
      );
    }

    user.passwordHash = await bcrypt.hash(input.newPassword, BCRYPT_SALT_ROUNDS);
    await user.save();

    // Revoke existing refresh sessions after password change
    await RefreshTokenModel.updateMany(
      { userId: user._id, revokedAt: null },
      { $set: { revokedAt: new Date() } },
    );
  }
}

export const authService = new AuthService();
