import { NextFunction, Request, Response } from 'express';
import { NotFoundError } from '../errors/AppError.js';

/**
 * Handles requests to undefined API routes.
 */
export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new NotFoundError(`Route not found: ${req.method} ${req.originalUrl}`));
}
