import { ArrowDown, ArrowUp, ArrowUpDown, Eye, Pencil, Trash2 } from 'lucide-react';
import { RoleBadge, UserStatusBadge } from '@/components/common/StatusBadge';
import { Skeleton } from '@/components/ui/Skeleton';
import { UserAvatar } from '@/components/users/UserAvatar';
import { useAuth } from '@/features/auth/context/AuthContext';
import { cn } from '@/lib/utils';
import { SortOrder, User, UserSortField } from '../types/user.types';
import { formatShortDate } from '../utils/userFormatters';
import { canDeleteUser, canEditUser } from '../utils/userPermissions';

interface UserTableProps {
  users: User[];
  isLoading: boolean;
  isFetching: boolean;
  sortBy: UserSortField;
  sortOrder: SortOrder;
  onSortChange: (field: UserSortField) => void;
  onViewUser: (user: User) => void;
  onEditUser: (user: User) => void;
  onDeleteUser: (user: User) => void;
}

interface SortHeaderProps {
  label: string;
  field: UserSortField;
  activeField: UserSortField;
  sortOrder: SortOrder;
  onSortChange: (field: UserSortField) => void;
}

function SortableHeader({
  label,
  field,
  activeField,
  sortOrder,
  onSortChange,
}: SortHeaderProps) {
  const isActive = activeField === field;

  return (
    <button
      type="button"
      onClick={() => onSortChange(field)}
      className="inline-flex items-center gap-1 font-medium text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100"
    >
      <span>{label}</span>
      {isActive ? (
        sortOrder === 'asc' ? (
          <ArrowUp className="h-3.5 w-3.5 text-slate-900 dark:text-slate-100" aria-hidden="true" />
        ) : (
          <ArrowDown className="h-3.5 w-3.5 text-slate-900 dark:text-slate-100" aria-hidden="true" />
        )
      ) : (
        <ArrowUpDown className="h-3.5 w-3.5 opacity-45" aria-hidden="true" />
      )}
    </button>
  );
}

export function UserTable({
  users,
  isLoading,
  isFetching,
  sortBy,
  sortOrder,
  onSortChange,
  onViewUser,
  onEditUser,
  onDeleteUser,
}: UserTableProps) {
  const { user: currentUser } = useAuth();

  if (isLoading) {
    return (
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200/80 bg-slate-50/70 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
              <th className="px-5 py-3 font-medium">User</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Created</th>
              <th className="px-5 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {Array.from({ length: 6 }).map((_, idx) => (
              <tr key={idx}>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-9 w-9 rounded-full" />
                    <div className="space-y-1.5">
                      <Skeleton className="h-3.5 w-28" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <Skeleton className="h-3.5 w-40" />
                </td>
                <td className="px-4 py-3.5">
                  <Skeleton className="h-5 w-16 rounded-md" />
                </td>
                <td className="px-4 py-3.5">
                  <Skeleton className="h-5 w-16 rounded-md" />
                </td>
                <td className="px-4 py-3.5">
                  <Skeleton className="h-3.5 w-24" />
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex justify-end gap-1.5">
                    <Skeleton className="h-7 w-7 rounded-md" />
                    <Skeleton className="h-7 w-7 rounded-md" />
                    <Skeleton className="h-7 w-7 rounded-md" />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="relative overflow-x-auto">
      <table
        className={cn(
          'w-full border-collapse text-left text-sm transition-opacity duration-150',
          isFetching ? 'opacity-70' : 'opacity-100',
        )}
      >
        <thead>
          <tr className="border-b border-slate-200/80 bg-slate-50/70 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
            <th className="px-5 py-3 font-medium">
              <SortableHeader
                label="User"
                field="name"
                activeField={sortBy}
                sortOrder={sortOrder}
                onSortChange={onSortChange}
              />
            </th>
            <th className="px-4 py-3 font-medium">
              <SortableHeader
                label="Email"
                field="email"
                activeField={sortBy}
                sortOrder={sortOrder}
                onSortChange={onSortChange}
              />
            </th>
            <th className="px-4 py-3 font-medium">Role</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">
              <SortableHeader
                label="Created"
                field="createdAt"
                activeField={sortBy}
                sortOrder={sortOrder}
                onSortChange={onSortChange}
              />
            </th>
            <th className="px-5 py-3 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {users.map((user) => (
            <tr
              key={user.id}
              className="group transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
            >
              <td className="px-5 py-3.5">
                <div className="flex items-center gap-3">
                  <UserAvatar name={user.name} size="sm" />
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onViewUser(user)}
                      className="truncate text-left font-medium text-slate-900 hover:underline dark:text-slate-100"
                    >
                      {user.name}
                    </button>
                    {user.phone ? (
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {user.phone}
                      </p>
                    ) : null}
                  </div>
                </div>
              </td>
              <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                <span className="truncate">{user.email}</span>
              </td>
              <td className="px-4 py-3.5">
                <RoleBadge role={user.role} />
              </td>
              <td className="px-4 py-3.5">
                <UserStatusBadge status={user.status} />
              </td>
              <td className="px-4 py-3.5 whitespace-nowrap text-xs text-slate-500 dark:text-slate-400">
                {formatShortDate(user.createdAt)}
              </td>
              <td className="px-5 py-3.5">
                <div className="flex items-center justify-end gap-1">
                  <button
                    type="button"
                    onClick={() => onViewUser(user)}
                    title={`View ${user.name}`}
                    aria-label={`View ${user.name}`}
                    className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                  >
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  </button>
                  {canEditUser(currentUser, user) ? (
                    <button
                      type="button"
                      onClick={() => onEditUser(user)}
                      title={`Edit ${user.name}`}
                      aria-label={`Edit ${user.name}`}
                      className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ) : null}
                  {canDeleteUser(currentUser, user) ? (
                    <button
                      type="button"
                      onClick={() => onDeleteUser(user)}
                      title={`Delete ${user.name}`}
                      aria-label={`Delete ${user.name}`}
                      className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
