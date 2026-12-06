import { useEffect, useMemo, useRef, useState } from 'react';
import { RefreshCw, SearchX, UserPlus } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { SlowRequestNotice } from '@/components/common/SlowRequestNotice';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { CreateUserModal } from '@/features/users/components/CreateUserModal';
import { DeleteUserDialog } from '@/features/users/components/DeleteUserDialog';
import { EditUserModal } from '@/features/users/components/EditUserModal';
import { UserDetailsModal } from '@/features/users/components/UserDetailsModal';
import { UserFilters } from '@/features/users/components/UserFilters';
import { UserPagination } from '@/features/users/components/UserPagination';
import { UserTable } from '@/features/users/components/UserTable';
import { useUsersQuery } from '@/features/users/hooks/useUsersQueries';
import {
  GetUsersParams,
  SORT_ORDERS,
  SortOrder,
  USER_ROLES,
  USER_SORT_FIELDS,
  USER_STATUSES,
  User,
  UserRole,
  UserSortField,
  UserStatus,
} from '@/features/users/types/user.types';
import { useDebounce } from '@/hooks/useDebounce';

const ALLOWED_PAGE_SIZES = [5, 10, 20, 50] as const;

function parsePageParam(raw: string | null): number {
  if (!raw) return 1;
  const num = Number(raw);
  return Number.isInteger(num) && num >= 1 ? num : 1;
}

function parseLimitParam(raw: string | null): number {
  if (!raw) return 10;
  const num = Number(raw);
  return (ALLOWED_PAGE_SIZES as readonly number[]).includes(num) ? num : 10;
}

function parseEnumParam<T extends string>(
  raw: string | null,
  allowed: readonly T[],
  fallback: T,
): T {
  if (raw && (allowed as readonly string[]).includes(raw)) {
    return raw as T;
  }
  return fallback;
}

export function UsersPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [page, setPage] = useState<number>(() =>
    parsePageParam(searchParams.get('page')),
  );
  const [limit, setLimit] = useState<number>(() =>
    parseLimitParam(searchParams.get('limit')),
  );
  const [searchInput, setSearchInput] = useState<string>(
    () => searchParams.get('search') ?? '',
  );
  const [roleFilter, setRoleFilter] = useState<UserRole | ''>(() =>
    parseEnumParam(searchParams.get('role'), USER_ROLES, '' as UserRole | ''),
  );
  const [statusFilter, setStatusFilter] = useState<UserStatus | ''>(() =>
    parseEnumParam(
      searchParams.get('status'),
      USER_STATUSES,
      '' as UserStatus | '',
    ),
  );
  const [sortBy, setSortBy] = useState<UserSortField>(() =>
    parseEnumParam(searchParams.get('sortBy'), USER_SORT_FIELDS, 'createdAt'),
  );
  const [sortOrder, setSortOrder] = useState<SortOrder>(() =>
    parseEnumParam(searchParams.get('sortOrder'), SORT_ORDERS, 'desc'),
  );

  const debouncedSearch = useDebounce(searchInput, 400);
  const prevDebouncedSearchRef = useRef(debouncedSearch);

  const [isCreateOpen, setIsCreateOpen] = useState(
    () => searchParams.get('create') === 'true',
  );
  const [viewUserId, setViewUserId] = useState<string | null>(null);
  const [editUserId, setEditUserId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);

  useEffect(() => {
    if (searchParams.get('create') === 'true') {
      setIsCreateOpen(true);
    }
  }, [searchParams]);

  useEffect(() => {
    if (prevDebouncedSearchRef.current !== debouncedSearch) {
      prevDebouncedSearchRef.current = debouncedSearch;
      setPage(1);
    }
  }, [debouncedSearch]);

  useEffect(() => {
    const next = new URLSearchParams();
    if (page > 1) next.set('page', String(page));
    if (limit !== 10) next.set('limit', String(limit));
    if (debouncedSearch.trim().length > 0) next.set('search', debouncedSearch.trim());
    if (roleFilter) next.set('role', roleFilter);
    if (statusFilter) next.set('status', statusFilter);
    if (sortBy !== 'createdAt') next.set('sortBy', sortBy);
    if (sortOrder !== 'desc') next.set('sortOrder', sortOrder);

    if (next.toString() !== searchParams.toString()) {
      setSearchParams(next, { replace: true });
    }
  }, [
    page,
    limit,
    debouncedSearch,
    roleFilter,
    statusFilter,
    sortBy,
    sortOrder,
    searchParams,
    setSearchParams,
  ]);

  const queryParams = useMemo<GetUsersParams>(
    () => ({
      page,
      limit,
      search: debouncedSearch.trim() || undefined,
      role: roleFilter || undefined,
      status: statusFilter || undefined,
      sortBy,
      sortOrder,
    }),
    [page, limit, debouncedSearch, roleFilter, statusFilter, sortBy, sortOrder],
  );

  const usersQuery = useUsersQuery(queryParams);
  const users = usersQuery.data?.users ?? [];
  const meta = usersQuery.data?.meta;

  useEffect(() => {
    if (meta && meta.page > meta.totalPages) {
      setPage(meta.totalPages);
    }
  }, [meta]);

  const hasActiveFilters =
    searchInput.trim().length > 0 || roleFilter !== '' || statusFilter !== '';

  const handleClearFilters = (): void => {
    setSearchInput('');
    setRoleFilter('');
    setStatusFilter('');
    setPage(1);
  };

  const handleSortChange = (field: UserSortField): void => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder(field === 'name' || field === 'email' ? 'asc' : 'desc');
    }
    setPage(1);
  };

  const handleDeletedUser = (): void => {
    if (users.length <= 1 && page > 1) {
      setPage((prev) => Math.max(1, prev - 1));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            User Directory
          </h2>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Search, filter, sort, and manage user accounts across your organization.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="md"
            onClick={() => void usersQuery.refetch()}
            isLoading={usersQuery.isFetching && !usersQuery.isLoading}
            aria-label="Refresh users list"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Refresh</span>
          </Button>

          <Button
            variant="primary"
            size="md"
            onClick={() => setIsCreateOpen(true)}
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            Create User
          </Button>
        </div>
      </div>

      <SlowRequestNotice isLoading={usersQuery.isLoading || usersQuery.isFetching} />

      <Card className="overflow-hidden">
        <div className="border-b border-slate-100 p-4 dark:border-slate-800/80 sm:px-5">
          <UserFilters
            search={searchInput}
            onSearchChange={setSearchInput}
            role={roleFilter}
            onRoleChange={(nextRole) => {
              setRoleFilter(nextRole);
              setPage(1);
            }}
            status={statusFilter}
            onStatusChange={(nextStatus) => {
              setStatusFilter(nextStatus);
              setPage(1);
            }}
            sortBy={sortBy}
            onSortByChange={(field) => {
              setSortBy(field);
              setPage(1);
            }}
            sortOrder={sortOrder}
            onToggleSortOrder={() => {
              setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
              setPage(1);
            }}
            onClearAll={handleClearFilters}
            hasActiveFilters={hasActiveFilters}
          />
        </div>

        {usersQuery.isError ? (
          <div className="p-5">
            <ErrorState
              title="Failed to load users"
              error={usersQuery.error}
              onRetry={() => void usersQuery.refetch()}
              isRetrying={usersQuery.isFetching}
            />
          </div>
        ) : !usersQuery.isLoading && users.length === 0 ? (
          <div className="p-5">
            {hasActiveFilters ? (
              <EmptyState
                icon={<SearchX className="h-5 w-5" aria-hidden="true" />}
                title="No matching users found"
                description="Try adjusting your search query or clearing your active role and status filters."
                action={
                  <Button variant="outline" size="sm" onClick={handleClearFilters}>
                    Clear all filters
                  </Button>
                }
              />
            ) : (
              <EmptyState
                title="No users in directory"
                description="Get started by creating the first user account."
                action={
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setIsCreateOpen(true)}
                  >
                    <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                    Create User
                  </Button>
                }
              />
            )}
          </div>
        ) : (
          <>
            <UserTable
              users={users}
              isLoading={usersQuery.isLoading}
              isFetching={usersQuery.isFetching}
              sortBy={sortBy}
              sortOrder={sortOrder}
              onSortChange={handleSortChange}
              onViewUser={(user) => setViewUserId(user.id)}
              onEditUser={(user) => setEditUserId(user.id)}
              onDeleteUser={(user) => setDeleteTarget(user)}
            />

            {meta ? (
              <UserPagination
                meta={meta}
                pageSize={limit}
                onPageChange={setPage}
                onPageSizeChange={(nextLimit) => {
                  setLimit(nextLimit);
                  setPage(1);
                }}
                isFetching={usersQuery.isFetching}
              />
            ) : null}
          </>
        )}
      </Card>

      <CreateUserModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
      />

      <UserDetailsModal
        userId={viewUserId}
        isOpen={Boolean(viewUserId)}
        onClose={() => setViewUserId(null)}
        onEdit={(user) => setEditUserId(user.id)}
        onDelete={(user) => setDeleteTarget(user)}
      />

      <EditUserModal
        userId={editUserId}
        isOpen={Boolean(editUserId)}
        onClose={() => setEditUserId(null)}
      />

      <DeleteUserDialog
        user={deleteTarget}
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onDeleted={handleDeletedUser}
      />
    </div>
  );
}
