import { CookieOptions, Request, Response } from 'express';
import { env } from '../../config/env.js';
import { UnauthorizedError } from '../../errors/AppError.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import {
  ChangePasswordInput,
  LoginInput,
  RegisterInput,
} from './auth.schema.js';
import { authService } from './auth.service.js';

export const REFRESH_COOKIE_NAME = 'refreshToken';

function getRefreshCookieOptions(maxAgeMs: number): CookieOptions {
  return {
    httpOnly: true,
    secure: env.COOKIE_SECURE || env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/api/v1/auth',
    maxAge: maxAgeMs,
  };
}

function getSessionMeta(req: Request) {
  return {
    userAgent: req.header('user-agent'),
    ipAddress: req.ip,
  };
}

export class AuthController {
  async register(req: Request, res: Response): Promise<void> {
    const payload = req.body as RegisterInput;
    const result = await authService.register(payload, getSessionMeta(req));

    res.cookie(
      REFRESH_COOKIE_NAME,
      result.refreshToken,
      getRefreshCookieOptions(result.refreshMaxAgeMs),
    );

    sendSuccess(res, 201, 'Account registered successfully', {
      user: result.user,
      accessToken: result.accessToken,
    });
  }

  async login(req: Request, res: Response): Promise<void> {
    const payload = req.body as LoginInput;
    const result = await authService.login(payload, getSessionMeta(req));

    res.cookie(
      REFRESH_COOKIE_NAME,
      result.refreshToken,
      getRefreshCookieOptions(result.refreshMaxAgeMs),
    );

    sendSuccess(res, 200, 'Signed in successfully', {
      user: result.user,
      accessToken: result.accessToken,
    });
  }

  async refresh(req: Request, res: Response): Promise<void> {
    const cookieToken = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
    const bodyToken = (req.body as { refreshToken?: string } | undefined)?.refreshToken;
    const rawToken = cookieToken ?? bodyToken ?? '';

    const result = await authService.refresh(rawToken, getSessionMeta(req));

    res.cookie(
      REFRESH_COOKIE_NAME,
      result.refreshToken,
      getRefreshCookieOptions(result.refreshMaxAgeMs),
    );

    sendSuccess(res, 200, 'Session refreshed successfully', {
      user: result.user,
      accessToken: result.accessToken,
    });
  }

  async logout(req: Request, res: Response): Promise<void> {
    const cookieToken = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
    const bodyToken = (req.body as { refreshToken?: string } | undefined)?.refreshToken;

    await authService.logout(cookieToken ?? bodyToken);

    res.clearCookie(REFRESH_COOKIE_NAME, {
      httpOnly: true,
      secure: env.COOKIE_SECURE || env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/api/v1/auth',
    });

    sendSuccess(res, 200, 'Signed out successfully', null);
  }

  async me(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      throw new UnauthorizedError('Authentication is required');
    }
    const user = await authService.getMe(req.user.id);
    sendSuccess(res, 200, 'Current user retrieved successfully', user);
  }

  async changePassword(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      throw new UnauthorizedError('Authentication is required');
    }
    const payload = req.body as ChangePasswordInput;
    await authService.changePassword(req.user.id, payload);

    res.clearCookie(REFRESH_COOKIE_NAME, {
      httpOnly: true,
      secure: env.COOKIE_SECURE || env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/api/v1/auth',
    });

    sendSuccess(res, 200, 'Password updated successfully. Please sign in again.', null);
  }
}

export const authController = new AuthController();
