import { z } from 'zod';
import { passwordPolicySchema } from '../auth/auth.schema.js';
import { USER_ROLES, USER_STATUSES } from './user.model.js';

const objectIdRegex = /^[a-f\d]{24}$/i;
const phoneRegex = /^\+?[0-9\s\-()]{7,20}$/;

const optionalPhoneSchema = z
  .string()
  .trim()
  .regex(phoneRegex, 'Phone number must be 7-20 valid characters')
  .optional();

export const userIdParamSchema = z.object({
  id: z.string().regex(objectIdRegex, 'Invalid user ID format'),
});

export const createUserSchema = z.object({
  name: z
    .string({ required_error: 'Name is required' })
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name cannot exceed 100 characters'),
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .toLowerCase()
    .email('Invalid email address')
    .max(255, 'Email cannot exceed 255 characters'),
  phone: optionalPhoneSchema,
  password: passwordPolicySchema.optional(),
  role: z.enum(USER_ROLES).default('user'),
  status: z.enum(USER_STATUSES).default('active'),
});

export const updateUserSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Name must be at least 2 characters')
      .max(100, 'Name cannot exceed 100 characters')
      .optional(),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email('Invalid email address')
      .max(255, 'Email cannot exceed 255 characters')
      .optional(),
    phone: z
      .union([
        z.string().trim().regex(phoneRegex, 'Phone number must be 7-20 valid characters'),
        z.literal(''),
        z.null(),
      ])
      .optional(),
    role: z.enum(USER_ROLES).optional(),
    status: z.enum(USER_STATUSES).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export const listUsersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().max(100).optional(),
  role: z.enum(USER_ROLES).optional(),
  status: z.enum(USER_STATUSES).optional(),
  sortBy: z.enum(['createdAt', 'updatedAt', 'name', 'email']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export const replaceUserSchema = createUserSchema.omit({ password: true });

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type ListUsersQuery = z.infer<typeof listUsersQuerySchema>;
