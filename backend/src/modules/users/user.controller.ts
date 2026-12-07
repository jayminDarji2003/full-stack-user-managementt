import { Request, Response } from 'express';
import { sendSuccess } from '../../utils/apiResponse.js';
import { CreateUserInput, ListUsersQuery, UpdateUserInput } from './user.schema.js';
import { userService } from './user.service.js';

export class UserController {
  async createUser(req: Request, res: Response): Promise<void> {
    const payload = req.body as CreateUserInput;
    const user = await userService.createUser(payload, req.user);
    sendSuccess(res, 201, 'User created successfully', user);
  }

  async getAllUsers(req: Request, res: Response): Promise<void> {
    const query = req.query as unknown as ListUsersQuery;
    const { users, meta } = await userService.getAllUsers(query);
    sendSuccess(res, 200, 'Users retrieved successfully', users, meta);
  }

  async getUserById(req: Request, res: Response): Promise<void> {
    const user = await userService.getUserById(req.params.id);
    sendSuccess(res, 200, 'User retrieved successfully', user);
  }

  async updateUser(req: Request, res: Response): Promise<void> {
    const payload = req.body as UpdateUserInput;
    const user = await userService.updateUser(req.params.id, payload, req.user);
    sendSuccess(res, 200, 'User updated successfully', user);
  }

  async deleteUser(req: Request, res: Response): Promise<void> {
    const user = await userService.deleteUser(req.params.id, req.user);
    sendSuccess(res, 200, 'User deleted successfully', user);
  }
}

export const userController = new UserController();
