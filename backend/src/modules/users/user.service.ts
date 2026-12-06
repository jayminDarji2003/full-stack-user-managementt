import { FilterQuery } from 'mongoose';
import { ConflictError, NotFoundError } from '../../errors/AppError.js';
import { PaginationMeta } from '../../utils/apiResponse.js';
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
   * Creates a new user after ensuring email uniqueness.
   */
  async createUser(input: CreateUserInput): Promise<IUserDocument> {
    const existing = await UserModel.findOne({ email: input.email }).lean();
    if (existing) {
      throw new ConflictError(`A user with email "${input.email}" already exists`);
    }

    const user = await UserModel.create(input);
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
   * Updates an existing user by ID and returns the updated document.
   */
  async updateUser(id: string, input: UpdateUserInput): Promise<IUserDocument> {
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

    return updatedUser;
  }

  /**
   * Deletes a user by ID and returns the deleted document.
   */
  async deleteUser(id: string): Promise<IUserDocument> {
    const deletedUser = await UserModel.findByIdAndDelete(id);
    if (!deletedUser) {
      throw new NotFoundError(`User with ID "${id}" was not found`);
    }
    return deletedUser;
  }
}

export const userService = new UserService();
