import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { FormErrorBanner } from '@/components/common/FormErrorBanner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { useAuth } from '@/features/auth/context/AuthContext';
import { useCreateUserMutation } from '../hooks/useUserMutations';
import {
  CreateUserFormValues,
  createUserFormSchema,
} from '../schemas/user.schemas';
import { USER_ROLES, USER_STATUSES } from '../types/user.types';
import { applyApiErrorToForm } from '../utils/userFormErrors';
import { formatRoleLabel, formatStatusLabel } from '../utils/userFormatters';

interface CreateUserModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DEFAULT_VALUES: CreateUserFormValues = {
  name: '',
  email: '',
  phone: '',
  password: '',
  role: 'user',
  status: 'active',
};

export function CreateUserModal({ isOpen, onClose }: CreateUserModalProps) {
  const { user: currentUser } = useAuth();
  const createMutation = useCreateUserMutation();
  const [formError, setFormError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const isManager = currentUser?.role === 'manager';
  const availableRoles = isManager ? (['user'] as const) : USER_ROLES;

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<CreateUserFormValues>({
    resolver: zodResolver(createUserFormSchema),
    defaultValues: DEFAULT_VALUES,
  });

  useEffect(() => {
    if (isOpen) {
      reset(DEFAULT_VALUES);
      setFormError(null);
      setShowPassword(false);
      createMutation.reset();
    }
    // Reset only when modal opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, reset]);

  const onSubmit = async (values: CreateUserFormValues): Promise<void> => {
    if (createMutation.isPending) return;

    setFormError(null);
    const trimmedPhone = values.phone?.trim() ?? '';

    try {
      const created = await createMutation.mutateAsync({
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        ...(trimmedPhone.length > 0 ? { phone: trimmedPhone } : {}),
        password: values.password,
        role: isManager ? 'user' : values.role,
        status: values.status,
      });

      toast.success(`User "${created.name}" created successfully.`);
      onClose();
    } catch (error) {
      const bannerMsg = applyApiErrorToForm(error, setError, [
        'name',
        'email',
        'phone',
        'password',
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
      title="Create User"
      description="Add a new user account to the directory."
      preventClose={createMutation.isPending}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <FormErrorBanner message={formError} />
        <div>
          <label
            htmlFor="create-user-name"
            className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Full Name <span className="text-rose-500">*</span>
          </label>
          <Input
            id="create-user-name"
            placeholder="e.g. Alice Johnson"
            hasError={Boolean(errors.name)}
            disabled={createMutation.isPending}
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
            htmlFor="create-user-email"
            className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Email Address <span className="text-rose-500">*</span>
          </label>
          <Input
            id="create-user-email"
            type="email"
            placeholder="e.g. alice@company.com"
            hasError={Boolean(errors.email)}
            disabled={createMutation.isPending}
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
            htmlFor="create-user-password"
            className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Initial Password <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Input
              id="create-user-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Min 8 chars (letters & numbers)"
              hasError={Boolean(errors.password)}
              disabled={createMutation.isPending}
              className="pr-10"
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {errors.password ? (
            <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
              {errors.password.message}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="create-user-phone"
            className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Phone Number <span className="text-slate-400">(optional)</span>
          </label>
          <Input
            id="create-user-phone"
            type="tel"
            placeholder="e.g. +1 555-0100"
            hasError={Boolean(errors.phone)}
            disabled={createMutation.isPending}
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
              htmlFor="create-user-role"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Role <span className="text-rose-500">*</span>
            </label>
            <Select
              id="create-user-role"
              hasError={Boolean(errors.role)}
              disabled={createMutation.isPending || isManager}
              {...register('role')}
            >
              {availableRoles.map((role) => (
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
              htmlFor="create-user-status"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Status <span className="text-rose-500">*</span>
            </label>
            <Select
              id="create-user-status"
              hasError={Boolean(errors.status)}
              disabled={createMutation.isPending}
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
            disabled={createMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={createMutation.isPending}
          >
            Create User
          </Button>
        </div>
      </form>
    </Modal>
  );
}
