import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { authRateLimiter } from '../../middleware/rateLimiter.js';
import { validateRequest } from '../../middleware/validateRequest.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { authController } from './auth.controller.js';
import {
  changePasswordSchema,
  loginSchema,
  refreshBodySchema,
  registerSchema,
} from './auth.schema.js';

const authRouter = Router();

authRouter.post(
  '/register',
  authRateLimiter,
  validateRequest({ body: registerSchema }),
  asyncHandler((req, res) => authController.register(req, res)),
);

authRouter.post(
  '/login',
  authRateLimiter,
  validateRequest({ body: loginSchema }),
  asyncHandler((req, res) => authController.login(req, res)),
);

authRouter.post(
  '/refresh',
  validateRequest({ body: refreshBodySchema }),
  asyncHandler((req, res) => authController.refresh(req, res)),
);

authRouter.post(
  '/logout',
  asyncHandler((req, res) => authController.logout(req, res)),
);

authRouter.get(
  '/me',
  authenticate,
  asyncHandler((req, res) => authController.me(req, res)),
);

authRouter.patch(
  '/change-password',
  authenticate,
  validateRequest({ body: changePasswordSchema }),
  asyncHandler((req, res) => authController.changePassword(req, res)),
);

export { authRouter };
