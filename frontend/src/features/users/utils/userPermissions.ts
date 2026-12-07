import { User } from '../types/user.types';

export function canAccessDirectory(actor: User | null): boolean {
  return actor?.role === 'admin' || actor?.role === 'manager';
}

export function canCreateUsers(actor: User | null): boolean {
  return actor?.role === 'admin' || actor?.role === 'manager';
}

export function canEditUser(actor: User | null, target: User): boolean {
  if (!actor) return false;
  if (actor.role === 'admin') return true;
  if (actor.role === 'manager') {
    return target.role === 'user' || target.id === actor.id;
  }
  return target.id === actor.id;
}

export function canDeleteUser(actor: User | null, target: User): boolean {
  if (!actor) return false;
  return actor.role === 'admin' && target.id !== actor.id;
}
