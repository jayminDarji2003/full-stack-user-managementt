import {
  ArrowRight,
  Shield,
  UserCheck,
  UserPlus,
  Users,
  UserX,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { SlowRequestNotice } from '@/components/common/SlowRequestNotice';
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
import {
  useUsersQuery,
  useUserStatsQuery,
} from '@/features/users/hooks/useUsersQueries';
import { formatShortDate } from '@/features/users/utils/userFormatters';

export function DashboardPage() {
  const navigate = useNavigate();

  const statsQuery = useUserStatsQuery();
  const recentUsersQuery = useUsersQuery({
    page: 1,
    limit: 5,
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });

  const statCards = [
    {
      label: 'Total Users',
      value: statsQuery.data?.totalUsers,
      description: 'All registered accounts',
      icon: Users,
    },
    {
      label: 'Active Users',
      value: statsQuery.data?.activeUsers,
      description: 'Currently active accounts',
      icon: UserCheck,
    },
    {
      label: 'Inactive Users',
      value: statsQuery.data?.inactiveUsers,
      description: 'Deactivated accounts',
      icon: UserX,
    },
    {
      label: 'Admin Users',
      value: statsQuery.data?.adminUsers,
      description: 'Users with admin role',
      icon: Shield,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Overview
          </h2>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Live user directory metrics computed from backend query totals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            onClick={() => navigate('/users')}
          >
            View All Users
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button
            variant="primary"
            onClick={() => navigate('/users?create=true')}
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            Create User
          </Button>
        </div>
      </div>

      <SlowRequestNotice
        isLoading={statsQuery.isLoading || recentUsersQuery.isLoading}
      />

      {statsQuery.isError ? (
        <ErrorState
          title="Unable to load user metrics"
          error={statsQuery.error}
          onRetry={() => void statsQuery.refetch()}
          isRetrying={statsQuery.isFetching}
        />
      ) : (
        <section aria-label="User summary metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <Card key={card.label}>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {card.label}
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200/80 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>

                  {statsQuery.isLoading ? (
                    <Skeleton className="mt-3 h-8 w-16" />
                  ) : (
                    <p className="mt-2.5 text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                      {card.value ?? 0}
                    </p>
                  )}

                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {card.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </section>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div>
            <CardTitle>Recently Created Users</CardTitle>
            <CardDescription>
              Latest 5 users sorted by creation date descending.
            </CardDescription>
          </div>
          <Link
            to="/users"
            className="text-xs font-medium text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
          >
            View all →
          </Link>
        </CardHeader>

        <CardContent className="p-0">
          {recentUsersQuery.isLoading ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="flex items-center justify-between px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-9 w-9 rounded-full" />
                    <div className="space-y-1.5">
                      <Skeleton className="h-3.5 w-32" />
                      <Skeleton className="h-3 w-44" />
                    </div>
                  </div>
                  <Skeleton className="h-5 w-16 rounded-md" />
                </div>
              ))}
            </div>
          ) : recentUsersQuery.isError ? (
            <div className="p-5">
              <ErrorState
                title="Unable to load recent users"
                error={recentUsersQuery.error}
                onRetry={() => void recentUsersQuery.refetch()}
                isRetrying={recentUsersQuery.isFetching}
              />
            </div>
          ) : !recentUsersQuery.data || recentUsersQuery.data.users.length === 0 ? (
            <div className="p-5">
              <EmptyState
                title="No users created yet"
                description="Create your first user to populate the directory and view activity here."
                action={
                  <Button
                    size="sm"
                    onClick={() => navigate('/users?create=true')}
                  >
                    <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                    Create User
                  </Button>
                }
              />
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {recentUsersQuery.data.users.map((user) => (
                <Link
                  key={user.id}
                  to={`/users/${user.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <UserAvatar name={user.name} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <RoleBadge role={user.role} />
                    <UserStatusBadge status={user.status} />
                    <span className="hidden text-xs text-slate-500 dark:text-slate-400 sm:inline">
                      {formatShortDate(user.createdAt)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
