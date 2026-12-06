import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  createUser,
  deleteUser,
  replaceUser,
  updateUser,
} from '../api/users.api';
import {
  CreateUserPayload,
  PaginatedUsersResponse,
  UpdateUserPayload,
} from '../types/user.types';
import { userKeys } from './userKeys';

export function useCreateUserMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateUserPayload) => createUser(payload),
    onSuccess: async (createdUser) => {
      queryClient.setQueryData(userKeys.detail(createdUser.id), createdUser);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: userKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: userKeys.stats() }),
      ]);
    },
  });
}

export function useUpdateUserMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateUserPayload }) =>
      updateUser(id, payload),
    onSuccess: async (updatedUser) => {
      queryClient.setQueryData(userKeys.detail(updatedUser.id), updatedUser);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: userKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: userKeys.stats() }),
      ]);
    },
  });
}

export function useReplaceUserMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: CreateUserPayload }) =>
      replaceUser(id, payload),
    onSuccess: async (updatedUser) => {
      queryClient.setQueryData(userKeys.detail(updatedUser.id), updatedUser);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: userKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: userKeys.stats() }),
      ]);
    },
  });
}

export function useDeleteUserMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteUser(id),
    onSuccess: async (_deletedUser, id) => {
      queryClient.removeQueries({ queryKey: userKeys.detail(id) });

      queryClient.setQueriesData<PaginatedUsersResponse>(
        { queryKey: userKeys.lists() },
        (existing) => {
          if (!existing) return existing;
          const filtered = existing.users.filter((user) => user.id !== id);
          if (filtered.length === existing.users.length) {
            return existing;
          }
          const totalItems = Math.max(0, existing.meta.totalItems - 1);
          const totalPages = Math.max(1, Math.ceil(totalItems / existing.meta.limit));
          return {
            users: filtered,
            meta: {
              ...existing.meta,
              totalItems,
              totalPages,
              hasNextPage: existing.meta.page < totalPages,
              hasPrevPage: existing.meta.page > 1,
            },
          };
        },
      );

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: userKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: userKeys.stats() }),
      ]);
    },
  });
}
