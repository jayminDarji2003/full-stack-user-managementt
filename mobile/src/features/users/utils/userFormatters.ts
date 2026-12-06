import { UpdateUserPayload, User, UserRole, UserStatus } from '../types/user.types';
import { UserFormValues } from '../schemas/user.schemas';

export function getUserInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function formatShortDate(isoDate: string | undefined | null): string {
  if (!isoDate) return '—';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '—';

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatDateTime(isoDate: string | undefined | null): string {
  if (!isoDate) return '—';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '—';

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

const roleLabels: Record<UserRole, string> = {
  admin: 'Admin',
  manager: 'Manager',
  user: 'User',
};

const statusLabels: Record<UserStatus, string> = {
  active: 'Active',
  inactive: 'Inactive',
};

export function formatRoleLabel(role: UserRole): string {
  return roleLabels[role];
}

export function formatStatusLabel(status: UserStatus): string {
  return statusLabels[status];
}

export function buildPatchPayload(
  existing: User,
  values: UserFormValues,
): UpdateUserPayload {
  const payload: UpdateUserPayload = {};
  const nextName = values.name.trim();
  const nextEmail = values.email.trim().toLowerCase();
  const nextPhone = values.phone?.trim() ?? '';
  const prevPhone = existing.phone?.trim() ?? '';

  if (nextName !== existing.name) payload.name = nextName;
  if (nextEmail !== existing.email) payload.email = nextEmail;
  if (nextPhone !== prevPhone) {
    payload.phone = nextPhone === '' ? '' : nextPhone;
  }
  if (values.role !== existing.role) payload.role = values.role;
  if (values.status !== existing.status) payload.status = values.status;

  return payload;
}
