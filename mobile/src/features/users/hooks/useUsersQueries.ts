import { useEffect } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiClientError } from '@/types/api';
import { getHealth, getUserById, getUsers } from '../api/users.api';
import { isValidObjectId } from '../schemas/user.schemas';
import { GetUsersParams, UserStats } from '../types/user.types';
import { userKeys } from './userKeys';

export function useHealthQuery() {
  return useQuery({
    queryKey: userKeys.health,
    queryFn: ({ signal }) => getHealth(signal),
    refetchInterval: 30_000,
    staleTime: 15_000,
    retry: 1,
  });
}

export function useUsersQuery(params: GetUsersParams) {
  return useQuery({
    queryKey: userKeys.list(params),
    queryFn: ({ signal }) => getUsers(params, signal),
    placeholderData: keepPreviousData,
  });
}

export function useUserQuery(id: string | undefined, enabled = true) {
  const queryClient = useQueryClient();
  const validId = typeof id === 'string' && isValidObjectId(id);

  const query = useQuery({
    queryKey: userKeys.detail(id ?? ''),
    queryFn: ({ signal }) => getUserById(id ?? '', signal),
    enabled: enabled && validId,
  });

  useEffect(() => {
    if (
      query.error instanceof ApiClientError &&
      query.error.kind === 'NOT_FOUND'
    ) {
      void Promise.all([
        queryClient.invalidateQueries({ queryKey: userKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: userKeys.stats() }),
      ]);
    }
  }, [query.error, queryClient]);

  return query;
}

export function useUserStatsQuery() {
  return useQuery({
    queryKey: userKeys.stats(),
    queryFn: async ({ signal }): Promise<UserStats> => {
      const [allRes, activeRes, inactiveRes, adminRes] = await Promise.all([
        getUsers({ page: 1, limit: 1 }, signal),
        getUsers({ page: 1, limit: 1, status: 'active' }, signal),
        getUsers({ page: 1, limit: 1, status: 'inactive' }, signal),
        getUsers({ page: 1, limit: 1, role: 'admin' }, signal),
      ]);

      return {
        totalUsers: allRes.meta.totalItems,
        activeUsers: activeRes.meta.totalItems,
        inactiveUsers: inactiveRes.meta.totalItems,
        adminUsers: adminRes.meta.totalItems,
      };
    },
  });
}
