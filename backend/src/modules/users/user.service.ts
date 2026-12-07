import bcrypt from 'bcryptjs';
import { FilterQuery } from 'mongoose';
import { ConflictError, ForbiddenError, NotFoundError } from '../../errors/AppError.js';
import { AuthenticatedUser } from '../../types/express.js';
import { PaginationMeta } from '../../utils/apiResponse.js';
import { RefreshTokenModel } from '../auth/refreshToken.model.js';
import { IUserDocument, UserModel } from './user.model.js';
import { CreateUserInput, ListUsersQuery, UpdateUserInput } from './user.schema.js';

export interface PaginatedUsersResult {
  users: IUserDocument[];
  meta: PaginationMeta;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export class UserService {
  /**
   * Creates a new user after ensuring email uniqueness and RBAC role constraints.
   */
  async createUser(
    input: CreateUserInput,
    actor?: AuthenticatedUser,
  ): Promise<IUserDocument> {
    if (actor?.role === 'manager' && input.role !== 'user') {
      throw new ForbiddenError('Managers can only create standard user accounts');
    }

    const existing = await UserModel.findOne({ email: input.email }).lean();
    if (existing) {
      throw new ConflictError(`A user with email "${input.email}" already exists`);
    }

    const { password, ...rest } = input;
    const passwordHash = password ? await bcrypt.hash(password, 12) : undefined;

    const user = await UserModel.create({
      ...rest,
      ...(passwordHash ? { passwordHash } : {}),
    });

    return user;
  }

  /**
   * Retrieves a paginated, filtered, and sorted list of users.
   */
  async getAllUsers(query: ListUsersQuery): Promise<PaginatedUsersResult> {
    const { page, limit, search, role, status, sortBy, sortOrder } = query;

    const filter: FilterQuery<IUserDocument> = {};

    if (role) {
      filter.role = role;
    }

    if (status) {
      filter.status = status;
    }

    if (search) {
      const pattern = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ name: pattern }, { email: pattern }];
    }

    const skip = (page - 1) * limit;
    const sortDirection = sortOrder === 'asc' ? 1 : -1;

    const [users, totalItems] = await Promise.all([
      UserModel.find(filter)
        .sort({ [sortBy]: sortDirection })
        .skip(skip)
        .limit(limit),
      UserModel.countDocuments(filter),
    ]);

    const totalPages = Math.max(1, Math.ceil(totalItems / limit));

    return {
      users,
      meta: {
        page,
        limit,
        totalItems,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  /**
   * Retrieves a single user by ID, or throws NotFoundError if absent.
   */
  async getUserById(id: string): Promise<IUserDocument> {
    const user = await UserModel.findById(id);
    if (!user) {
      throw new NotFoundError(`User with ID "${id}" was not found`);
    }
    return user;
  }

  /**
   * Updates an existing user by ID while enforcing RBAC permissions.
   */
  async updateUser(
    id: string,
    input: UpdateUserInput,
    actor?: AuthenticatedUser,
  ): Promise<IUserDocument> {
    const targetUser = await UserModel.findById(id);
    if (!targetUser) {
      throw new NotFoundError(`User with ID "${id}" was not found`);
    }

    if (actor) {
      const isSelf = actor.id === id;

      if (actor.role === 'user') {
        if (!isSelf) {
          throw new ForbiddenError('You can only update your own profile');
        }
        if (input.role !== undefined || input.status !== undefined) {
          throw new ForbiddenError('You cannot change your role or account status');
        }
      } else if (actor.role === 'manager') {
        if (!isSelf && targetUser.role !== 'user') {
          throw new ForbiddenError('Managers can only edit standard user accounts');
        }
        if (input.role !== undefined && input.role !== targetUser.role) {
          throw new ForbiddenError('Managers cannot change user roles');
        }
        if (isSelf && input.status !== undefined && input.status !== targetUser.status) {
          throw new ForbiddenError('You cannot change your own account status');
        }
      } else if (actor.role === 'admin' && isSelf) {
        if (input.role && input.role !== 'admin') {
          throw new ForbiddenError('You cannot demote your own admin account');
        }
        if (input.status === 'inactive') {
          throw new ForbiddenError('You cannot deactivate your own admin account');
        }
      }
    }

    if (input.email) {
      const duplicate = await UserModel.findOne({
        email: input.email,
        _id: { $ne: id },
      }).lean();

      if (duplicate) {
        throw new ConflictError(`A user with email "${input.email}" already exists`);
      }
    }

    const { phone, ...rest } = input;
    const updateOps: Record<string, unknown> = { $set: rest };

    if (phone === null || phone === '') {
      updateOps.$unset = { phone: '' };
    } else if (phone !== undefined) {
      (updateOps.$set as Record<string, unknown>).phone = phone;
    }

    const updatedUser = await UserModel.findByIdAndUpdate(id, updateOps, {
      new: true,
      runValidators: true,
    });

    if (!updatedUser) {
      throw new NotFoundError(`User with ID "${id}" was not found`);
    }

    if (input.status === 'inactive') {
      await RefreshTokenModel.updateMany(
        { userId: id, revokedAt: null },
        { $set: { revokedAt: new Date() } },
      );
    }

    return updatedUser;
  }

  /**
   * Deletes a user by ID and revokes any active refresh sessions.
   */
  async deleteUser(
    id: string,
    actor?: AuthenticatedUser,
  ): Promise<IUserDocument> {
    if (actor && actor.id === id) {
      throw new ForbiddenError('You cannot delete your own account');
    }

    const deletedUser = await UserModel.findByIdAndDelete(id);
    if (!deletedUser) {
      throw new NotFoundError(`User with ID "${id}" was not found`);
    }

    await RefreshTokenModel.deleteMany({ userId: id });
    return deletedUser;
  }
}

export const userService = new UserService();
