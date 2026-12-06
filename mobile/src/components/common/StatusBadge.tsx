import { useAppTheme } from '@/components/common/ThemeProvider';
import { Badge } from '@/components/ui/Badge';
import { UserRole, UserStatus } from '@/features/users/types/user.types';
import {
  formatRoleLabel,
  formatStatusLabel,
} from '@/features/users/utils/userFormatters';

export function RoleBadge({ role }: { role: UserRole }) {
  const variant =
    role === 'admin' ? 'info' : role === 'manager' ? 'warning' : 'neutral';

  return <Badge label={formatRoleLabel(role)} variant={variant} />;
}

export function UserStatusBadge({ status }: { status: UserStatus }) {
  const { colors } = useAppTheme();
  const isActive = status === 'active';

  return (
    <Badge
      label={formatStatusLabel(status)}
      variant={isActive ? 'success' : 'neutral'}
      dotColor={isActive ? colors.success : colors.textMuted}
    />
  );
}
