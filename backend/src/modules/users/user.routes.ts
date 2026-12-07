import { Router } from 'express';
import {
  authenticate,
  requireRole,
  requireSelfOrRoles,
} from '../../middleware/auth.middleware.js';
import { validateRequest } from '../../middleware/validateRequest.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { userController } from './user.controller.js';
import {
  createUserSchema,
  listUsersQuerySchema,
  replaceUserSchema,
  updateUserSchema,
  userIdParamSchema,
} from './user.schema.js';

const userRouter = Router();

userRouter.use(authenticate);

userRouter
  .route('/')
  .post(
    requireRole('admin', 'manager'),
    validateRequest({ body: createUserSchema }),
    asyncHandler((req, res) => userController.createUser(req, res)),
  )
  .get(
    requireRole('admin', 'manager'),
    validateRequest({ query: listUsersQuerySchema }),
    asyncHandler((req, res) => userController.getAllUsers(req, res)),
  );

userRouter
  .route('/:id')
  .get(
    validateRequest({ params: userIdParamSchema }),
    requireSelfOrRoles('admin', 'manager'),
    asyncHandler((req, res) => userController.getUserById(req, res)),
  )
  .patch(
    validateRequest({ params: userIdParamSchema, body: updateUserSchema }),
    requireSelfOrRoles('admin', 'manager'),
    asyncHandler((req, res) => userController.updateUser(req, res)),
  )
  .put(
    validateRequest({ params: userIdParamSchema, body: replaceUserSchema }),
    requireSelfOrRoles('admin', 'manager'),
    asyncHandler((req, res) => userController.updateUser(req, res)),
  )
  .delete(
    requireRole('admin'),
    validateRequest({ params: userIdParamSchema }),
    asyncHandler((req, res) => userController.deleteUser(req, res)),
  );

export { userRouter };
