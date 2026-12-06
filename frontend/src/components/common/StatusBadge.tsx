import { Badge } from '@/components/ui/Badge';
import { UserRole, UserStatus } from '@/features/users/types/user.types';
import {
  formatRoleLabel,
  formatStatusLabel,
} from '@/features/users/utils/userFormatters';

export function RoleBadge({ role }: { role: UserRole }) {
  const variant =
    role === 'admin' ? 'info' : role === 'manager' ? 'warning' : 'neutral';

  return <Badge variant={variant}>{formatRoleLabel(role)}</Badge>;
}

export function UserStatusBadge({ status }: { status: UserStatus }) {
  const isActive = status === 'active';

  return (
    <Badge variant={isActive ? 'success' : 'neutral'}>
      <span
        className={
          isActive
            ? 'h-1.5 w-1.5 rounded-full bg-emerald-500'
            : 'h-1.5 w-1.5 rounded-full bg-slate-400'
        }
        aria-hidden="true"
      />
      {formatStatusLabel(status)}
    </Badge>
  );
}
