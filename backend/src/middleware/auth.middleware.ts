import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { ForbiddenError, UnauthorizedError } from '../errors/AppError.js';
import { UserModel, UserRole } from '../modules/users/user.model.js';

interface AccessTokenPayload {
  sub: string;
  email: string;
  role: UserRole;
  type: 'access';
}

function extractBearerToken(req: Request): string | null {
  const authHeader = req.header('authorization');
  if (!authHeader) return null;

  const [scheme, token] = authHeader.split(' ');
  if (scheme?.toLowerCase() !== 'bearer' || !token) {
    return null;
  }
  return token.trim();
}

/**
 * Verifies the Bearer access token and ensures the user exists and is active.
 */
export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      throw new UnauthorizedError('Authentication token is required');
    }

    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessTokenPayload;
    if (decoded.type !== 'access' || !decoded.sub) {
      throw new UnauthorizedError('Invalid access token', 'TOKEN_INVALID');
    }

    const user = await UserModel.findById(decoded.sub).select('email role status').lean();
    if (!user) {
      throw new UnauthorizedError('User account no longer exists', 'UNAUTHORIZED');
    }

    if (user.status !== 'active') {
      throw new ForbiddenError('Your account is inactive. Please contact an administrator.');
    }

    req.user = {
      id: String(user._id),
      email: user.email,
      role: user.role,
    };

    next();
  } catch (error) {
    next(error);
  }
}

/**
 * Restricts access to users holding one of the specified roles.
 */
export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new UnauthorizedError('Authentication is required'));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(new ForbiddenError('You do not have permission to perform this action'));
      return;
    }

    next();
  };
}

/**
 * Allows access if the authenticated user is acting on their own record (`:id`)
 * OR holds one of the specified privileged roles.
 */
export function requireSelfOrRoles(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new UnauthorizedError('Authentication is required'));
      return;
    }

    const isSelf = req.params.id === req.user.id;
    const hasRole = allowedRoles.includes(req.user.role);

    if (!isSelf && !hasRole) {
      next(new ForbiddenError('You do not have permission to access this user'));
      return;
    }

    next();
  };
}
