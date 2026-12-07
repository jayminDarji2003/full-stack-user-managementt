import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { ErrorState } from '@/components/common/ErrorState';
import { FormErrorBanner } from '@/components/common/FormErrorBanner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuth } from '@/features/auth/context/AuthContext';
import { useUpdateUserMutation } from '../hooks/useUserMutations';
import { useUserQuery } from '../hooks/useUsersQueries';
import {
  EditUserFormValues,
  editUserFormSchema,
  isValidObjectId,
} from '../schemas/user.schemas';
import {
  UpdateUserPayload,
  USER_ROLES,
  USER_STATUSES,
  User,
} from '../types/user.types';
import { applyApiErrorToForm } from '../utils/userFormErrors';
import { formatRoleLabel, formatStatusLabel } from '../utils/userFormatters';

interface EditUserModalProps {
  userId: string | null;
  isOpen: boolean;
  onClose: () => void;
}

function buildPatchPayload(
  existing: User,
  values: EditUserFormValues,
): UpdateUserPayload {
  const payload: UpdateUserPayload = {};
  const nextName = values.name.trim();
  const nextEmail = values.email.trim().toLowerCase();
  const nextPhone = values.phone?.trim() ?? '';
  const prevPhone = existing.phone?.trim() ?? '';

  if (nextName !== existing.name) payload.name = nextName;
  if (nextEmail !== existing.email) payload.email = nextEmail;
  if (nextPhone !== prevPhone) {
    payload.phone = nextPhone === '' ? '' : nextPhone;
  }
  if (values.role !== existing.role) payload.role = values.role;
  if (values.status !== existing.status) payload.status = values.status;

  return payload;
}

export function EditUserModal({ userId, isOpen, onClose }: EditUserModalProps) {
  const { user: currentUser, updateCurrentUser } = useAuth();
  const validId = Boolean(userId && isValidObjectId(userId));
  const userQuery = useUserQuery(userId ?? undefined, isOpen);
  const updateMutation = useUpdateUserMutation();
  const [formError, setFormError] = useState<string | null>(null);

  const isEditingSelf = Boolean(currentUser && userId === currentUser.id);
  const canEditRole = currentUser?.role === 'admin' && !isEditingSelf;
  const canEditStatus =
    (currentUser?.role === 'admin' && !isEditingSelf) ||
    (currentUser?.role === 'manager' && !isEditingSelf);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty },
  } = useForm<EditUserFormValues>({
    resolver: zodResolver(editUserFormSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      role: 'user',
      status: 'active',
    },
  });

  useEffect(() => {
    if (isOpen && userQuery.data) {
      reset({
        name: userQuery.data.name,
        email: userQuery.data.email,
        phone: userQuery.data.phone ?? '',
        role: userQuery.data.role,
        status: userQuery.data.status,
      });
      setFormError(null);
      updateMutation.reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, userQuery.data, reset]);

  const onSubmit = async (values: EditUserFormValues): Promise<void> => {
    if (!userId || !userQuery.data || updateMutation.isPending) return;

    setFormError(null);
    const patchPayload = buildPatchPayload(userQuery.data, values);
    if (Object.keys(patchPayload).length === 0) {
      toast.info('No changes to save.');
      onClose();
      return;
    }

    try {
      const updated = await updateMutation.mutateAsync({
        id: userId,
        payload: patchPayload,
      });
      if (isEditingSelf) {
        updateCurrentUser(updated);
      }
      toast.success(`User "${updated.name}" updated successfully.`);
      onClose();
    } catch (error) {
      const bannerMsg = applyApiErrorToForm(error, setError, [
        'name',
        'email',
        'phone',
        'role',
        'status',
      ]);
      setFormError(bannerMsg);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit User"
      description="Update user profile details, role, or account status."
      preventClose={updateMutation.isPending}
    >
      {!validId ? (
        <ErrorState
          title="Invalid user ID"
          error={new Error('The selected user ID is not a valid identifier.')}
        />
      ) : userQuery.isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
          </div>
        </div>
      ) : userQuery.isError ? (
        <ErrorState
          title="Unable to load user details"
          error={userQuery.error}
          onRetry={() => void userQuery.refetch()}
          isRetrying={userQuery.isFetching}
        />
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <FormErrorBanner message={formError} />
          <div>
            <label
              htmlFor="edit-user-name"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Full Name <span className="text-rose-500">*</span>
            </label>
            <Input
              id="edit-user-name"
              hasError={Boolean(errors.name)}
              disabled={updateMutation.isPending}
              {...register('name')}
            />
            {errors.name ? (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.name.message}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="edit-user-email"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Email Address <span className="text-rose-500">*</span>
            </label>
            <Input
              id="edit-user-email"
              type="email"
              hasError={Boolean(errors.email)}
              disabled={updateMutation.isPending}
              {...register('email')}
            />
            {errors.email ? (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.email.message}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="edit-user-phone"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Phone Number <span className="text-slate-400">(optional)</span>
            </label>
            <Input
              id="edit-user-phone"
              type="tel"
              placeholder="Leave blank to clear phone number"
              hasError={Boolean(errors.phone)}
              disabled={updateMutation.isPending}
              {...register('phone')}
            />
            {errors.phone ? (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.phone.message}
              </p>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="edit-user-role"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Role <span className="text-rose-500">*</span>
              </label>
              <Select
                id="edit-user-role"
                hasError={Boolean(errors.role)}
                disabled={updateMutation.isPending || !canEditRole}
                {...register('role')}
              >
                {USER_ROLES.map((role) => (
                  <option key={role} value={role}>
                    {formatRoleLabel(role)}
                  </option>
                ))}
              </Select>
              {errors.role ? (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {errors.role.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="edit-user-status"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Status <span className="text-rose-500">*</span>
              </label>
              <Select
                id="edit-user-status"
                hasError={Boolean(errors.status)}
                disabled={updateMutation.isPending || !canEditStatus}
                {...register('status')}
              >
                {USER_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {formatStatusLabel(status)}
                  </option>
                ))}
              </Select>
              {errors.status ? (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {errors.status.message}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={updateMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={!isDirty || updateMutation.isPending}
              isLoading={updateMutation.isPending}
            >
              Save Changes
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
