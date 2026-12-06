import { Router } from 'express';
import { validateRequest } from '../../middleware/validateRequest.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { userController } from './user.controller.js';
import {
  createUserSchema,
  listUsersQuerySchema,
  updateUserSchema,
  userIdParamSchema,
} from './user.schema.js';

const userRouter = Router();

userRouter
  .route('/')
  .post(
    validateRequest({ body: createUserSchema }),
    asyncHandler((req, res) => userController.createUser(req, res)),
  )
  .get(
    validateRequest({ query: listUsersQuerySchema }),
    asyncHandler((req, res) => userController.getAllUsers(req, res)),
  );

userRouter
  .route('/:id')
  .get(
    validateRequest({ params: userIdParamSchema }),
    asyncHandler((req, res) => userController.getUserById(req, res)),
  )
  .patch(
    validateRequest({ params: userIdParamSchema, body: updateUserSchema }),
    asyncHandler((req, res) => userController.updateUser(req, res)),
  )
  .put(
    validateRequest({ params: userIdParamSchema, body: createUserSchema }),
    asyncHandler((req, res) => userController.updateUser(req, res)),
  )
  .delete(
    validateRequest({ params: userIdParamSchema }),
    asyncHandler((req, res) => userController.deleteUser(req, res)),
  );

export { userRouter };
