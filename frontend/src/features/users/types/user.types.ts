import { PaginationMeta } from '@/types/api';

export const USER_ROLES = ['admin', 'manager', 'user'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const USER_STATUSES = ['active', 'inactive'] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

export const USER_SORT_FIELDS = ['createdAt', 'updatedAt', 'name', 'email'] as const;
export type UserSortField = (typeof USER_SORT_FIELDS)[number];

export const SORT_ORDERS = ['asc', 'desc'] as const;
export type SortOrder = (typeof SORT_ORDERS)[number];

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  updatedAt: string;
}

export interface GetUsersParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: UserRole;
  status?: UserStatus;
  sortBy?: UserSortField;
  sortOrder?: SortOrder;
}

export interface PaginatedUsersResponse {
  users: User[];
  meta: PaginationMeta;
}

export interface CreateUserPayload {
  name: string;
  email: string;
  phone?: string;
  password?: string;
  role: UserRole;
  status: UserStatus;
}

export interface UpdateUserPayload {
  name?: string;
  email?: string;
  phone?: string | null;
  role?: UserRole;
  status?: UserStatus;
}

export type DatabaseConnectionState =
  | 'connected'
  | 'disconnected'
  | 'connecting'
  | 'disconnecting'
  | 'unknown';

export interface HealthStatus {
  status: string;
  environment: string;
  database: DatabaseConnectionState;
  uptimeSeconds: number;
}

export interface UserStats {
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  adminUsers: number;
}
