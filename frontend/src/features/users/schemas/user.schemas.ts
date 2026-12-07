import { z } from 'zod';
import {
  OBJECT_ID_REGEX,
  PHONE_REGEX,
  passwordPolicySchema,
} from '@/lib/validation';
import { USER_ROLES, USER_STATUSES } from '../types/user.types';

export { OBJECT_ID_REGEX, PHONE_REGEX };

export function isValidObjectId(value: string): boolean {
  return OBJECT_ID_REGEX.test(value);
}

const formPhoneSchema = z
  .string()
  .trim()
  .refine(
    (value) => value === '' || PHONE_REGEX.test(value),
    'Phone number must be 7-20 valid characters (digits, spaces, +, -, parentheses)',
  );

export const createUserFormSchema = z.object({
  name: z
    .string({ required_error: 'Name is required' })
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name cannot exceed 100 characters'),
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address')
    .max(255, 'Email cannot exceed 255 characters'),
  phone: formPhoneSchema,
  password: passwordPolicySchema,
  role: z.enum(USER_ROLES, {
    required_error: 'Role is required',
  }),
  status: z.enum(USER_STATUSES, {
    required_error: 'Status is required',
  }),
});

export const editUserFormSchema = z.object({
  name: z
    .string({ required_error: 'Name is required' })
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name cannot exceed 100 characters'),
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address')
    .max(255, 'Email cannot exceed 255 characters'),
  phone: formPhoneSchema,
  role: z.enum(USER_ROLES),
  status: z.enum(USER_STATUSES),
});

export type CreateUserFormValues = z.infer<typeof createUserFormSchema>;
export type EditUserFormValues = z.infer<typeof editUserFormSchema>;

export const userEntitySchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  email: z.string(),
  phone: z.string().nullable().optional(),
  role: z.enum(USER_ROLES),
  status: z.enum(USER_STATUSES),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const paginationMetaSchema = z.object({
  page: z.number().int().min(1),
  limit: z.number().int().min(1),
  totalItems: z.number().int().min(0),
  totalPages: z.number().int().min(1),
  hasNextPage: z.boolean(),
  hasPrevPage: z.boolean(),
});

export const healthStatusSchema = z.object({
  status: z.string(),
  environment: z.string(),
  database: z.enum([
    'connected',
    'disconnected',
    'connecting',
    'disconnecting',
    'unknown',
  ]),
  uptimeSeconds: z.number(),
});
