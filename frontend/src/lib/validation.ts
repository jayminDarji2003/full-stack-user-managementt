import { z } from 'zod';

export const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;
export const PHONE_REGEX = /^\+?[0-9\s\-()]{7,20}$/;

export const passwordPolicySchema = z
  .string({ required_error: 'Password is required' })
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password cannot exceed 72 characters')
  .regex(/[A-Za-z]/, 'Password must include at least one letter')
  .regex(/[0-9]/, 'Password must include at least one number');
