import { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Hash,
  Mail,
  Pencil,
  Phone,
  Trash2,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { ErrorState } from '@/components/common/ErrorState';
import { RoleBadge, UserStatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { UserAvatar } from '@/components/users/UserAvatar';
import { useAuth } from '@/features/auth/context/AuthContext';
import { DeleteUserDialog } from '@/features/users/components/DeleteUserDialog';
import { EditUserModal } from '@/features/users/components/EditUserModal';
import { useUserQuery } from '@/features/users/hooks/useUsersQueries';
import { isValidObjectId } from '@/features/users/schemas/user.schemas';
import { formatDateTime } from '@/features/users/utils/userFormatters';
import {
  canAccessDirectory,
  canDeleteUser,
  canEditUser,
} from '@/features/users/utils/userPermissions';
import { ApiClientError } from '@/types/api';

export function UserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const validId = Boolean(id && isValidObjectId(id));
  const userQuery = useUserQuery(id, validId);
  const user = userQuery.data;

  const backPath = canAccessDirectory(currentUser) ? '/users' : '/profile';
  const backLabel = canAccessDirectory(currentUser)
    ? 'Back to Users'
    : 'Back to Profile';

  const isNotFound =
    userQuery.error instanceof ApiClientError &&
    userQuery.error.kind === 'NOT_FOUND';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate(backPath)}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {backLabel}
        </Button>

        {user ? (
          <div className="flex items-center gap-2">
            {canEditUser(currentUser, user) ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditOpen(true)}
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                Edit User
              </Button>
            ) : null}
            {canDeleteUser(currentUser, user) ? (
              <Button
                variant="danger"
                size="sm"
                onClick={() => setIsDeleteOpen(true)}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Delete User
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>

      {!validId ? (
        <ErrorState
          title="Invalid User ID"
          error={
            new ApiClientError({
              kind: 'INVALID_ID',
              code: 'INVALID_ID',
              message: `The identifier "${id ?? ''}" is not a valid 24-character user ID.`,
            })
          }
        />
      ) : userQuery.isLoading ? (
        <Card>
          <CardContent className="space-y-6 p-6">
            <div className="flex items-center gap-4">
              <Skeleton className="h-12 w-12 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-5 w-44" />
                <Skeleton className="h-3.5 w-56" />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Skeleton className="h-20 rounded-lg" />
              <Skeleton className="h-20 rounded-lg" />
              <Skeleton className="h-20 rounded-lg" />
              <Skeleton className="h-20 rounded-lg" />
            </div>
          </CardContent>
        </Card>
      ) : userQuery.isError || !user ? (
        <ErrorState
          title={isNotFound ? 'User not found' : 'Unable to load user details'}
          error={userQuery.error}
          onRetry={isNotFound ? undefined : () => void userQuery.refetch()}
          isRetrying={userQuery.isFetching}
        />
      ) : (
        <Card>
          <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <UserAvatar name={user.name} size="lg" />
              <div>
                <CardTitle className="text-lg">{user.name}</CardTitle>
                <CardDescription className="text-sm">{user.email}</CardDescription>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <RoleBadge role={user.role} />
              <UserStatusBadge status={user.status} />
            </div>
          </CardHeader>

          <CardContent className="p-6">
            <dl className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200/80 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-950/40">
                <dt className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <Hash className="h-3.5 w-3.5" aria-hidden="true" />
                  User ID
                </dt>
                <dd className="mt-1.5 font-mono text-xs text-slate-900 dark:text-slate-100">
                  {user.id}
                </dd>
              </div>

              <div className="rounded-lg border border-slate-200/80 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-950/40">
                <dt className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  Email Address
                </dt>
                <dd className="mt-1.5 text-sm font-medium text-slate-900 dark:text-slate-100">
                  {user.email}
                </dd>
              </div>

              <div className="rounded-lg border border-slate-200/80 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-950/40">
                <dt className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  Phone Number
                </dt>
                <dd className="mt-1.5 text-sm text-slate-900 dark:text-slate-100">
                  {user.phone && user.phone.trim().length > 0
                    ? user.phone
                    : 'Not provided'}
                </dd>
              </div>

              <div className="rounded-lg border border-slate-200/80 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-950/40">
                <dt className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  Account Timestamps
                </dt>
                <dd className="mt-1.5 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                  <p>
                    <span className="text-slate-500 dark:text-slate-400">Created:</span>{' '}
                    {formatDateTime(user.createdAt)}
                  </p>
                  <p>
                    <span className="text-slate-500 dark:text-slate-400">Updated:</span>{' '}
                    {formatDateTime(user.updatedAt)}
                  </p>
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      )}

      <EditUserModal
        userId={user?.id ?? null}
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
      />

      <DeleteUserDialog
        user={user ?? null}
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onDeleted={() => navigate('/users', { replace: true })}
      />
    </div>
  );
}
