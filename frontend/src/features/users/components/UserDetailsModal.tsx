import { Calendar, ExternalLink, Mail, Pencil, Phone, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ErrorState } from '@/components/common/ErrorState';
import { RoleBadge, UserStatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { UserAvatar } from '@/components/users/UserAvatar';
import { useAuth } from '@/features/auth/context/AuthContext';
import { useUserQuery } from '../hooks/useUsersQueries';
import { isValidObjectId } from '../schemas/user.schemas';
import { User } from '../types/user.types';
import { formatDateTime } from '../utils/userFormatters';
import { canDeleteUser, canEditUser } from '../utils/userPermissions';

interface UserDetailsModalProps {
  userId: string | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
}

export function UserDetailsModal({
  userId,
  isOpen,
  onClose,
  onEdit,
  onDelete,
}: UserDetailsModalProps) {
  const { user: currentUser } = useAuth();
  const validId = Boolean(userId && isValidObjectId(userId));
  const userQuery = useUserQuery(userId ?? undefined, isOpen);
  const user = userQuery.data;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="User Details"
      description="Complete account profile retrieved from the backend."
    >
      {!validId ? (
        <ErrorState title="Invalid user ID" />
      ) : userQuery.isLoading ? (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Skeleton className="h-12 w-12 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-3 w-48" />
            </div>
          </div>
          <Skeleton className="h-24 w-full rounded-lg" />
        </div>
      ) : userQuery.isError || !user ? (
        <ErrorState
          title="Unable to load user"
          error={userQuery.error}
          onRetry={() => void userQuery.refetch()}
          isRetrying={userQuery.isFetching}
        />
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <UserAvatar name={user.name} size="lg" />
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {user.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  ID: <code className="font-mono">{user.id}</code>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <RoleBadge role={user.role} />
              <UserStatusBadge status={user.status} />
            </div>
          </div>

          <dl className="divide-y divide-slate-100 rounded-lg border border-slate-200/80 bg-slate-50/50 text-sm dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-950/40">
            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <dt className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                Email
              </dt>
              <dd className="font-medium text-slate-900 dark:text-slate-100">
                {user.email}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <dt className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                Phone
              </dt>
              <dd className="text-slate-700 dark:text-slate-300">
                {user.phone && user.phone.trim().length > 0 ? user.phone : 'Not provided'}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <dt className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                Created
              </dt>
              <dd className="text-xs text-slate-700 dark:text-slate-300">
                {formatDateTime(user.createdAt)}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <dt className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                Last Updated
              </dt>
              <dd className="text-xs text-slate-700 dark:text-slate-300">
                {formatDateTime(user.updatedAt)}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
            <Link
              to={`/users/${user.id}`}
              onClick={onClose}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              Open dedicated page
            </Link>

            <div className="flex items-center gap-2">
              {canEditUser(currentUser, user) ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    onClose();
                    onEdit(user);
                  }}
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  Edit
                </Button>
              ) : null}
              {canDeleteUser(currentUser, user) ? (
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    onClose();
                    onDelete(user);
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Delete
                </Button>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
