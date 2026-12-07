import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { KeyRound, Save, User as UserIcon } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import { FormErrorBanner } from '@/components/common/FormErrorBanner';
import { RoleBadge, UserStatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { UserAvatar } from '@/components/users/UserAvatar';
import { changePasswordRequest } from '@/features/auth/api/auth.api';
import { useAuth } from '@/features/auth/context/AuthContext';
import {
  ChangePasswordFormValues,
  changePasswordFormSchema,
} from '@/features/auth/schemas/auth.schemas';
import { useUpdateUserMutation } from '@/features/users/hooks/useUserMutations';
import { PHONE_REGEX } from '@/features/users/schemas/user.schemas';
import { applyApiErrorToForm } from '@/features/users/utils/userFormErrors';
import { formatDateTime } from '@/features/users/utils/userFormatters';

const profileSchema = z.object({
  name: z
    .string({ required_error: 'Name is required' })
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name cannot exceed 100 characters'),
  phone: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || PHONE_REGEX.test(value),
      'Phone number must be 7-20 valid characters',
    ),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export function ProfilePage() {
  const { user, updateCurrentUser, logout } = useAuth();
  const navigate = useNavigate();
  const updateMutation = useUpdateUserMutation();

  const [profileError, setProfileError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name ?? '',
      phone: user?.phone ?? '',
    },
  });

  const passwordForm = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordFormSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmNewPassword: '',
    },
  });

  useEffect(() => {
    if (user) {
      profileForm.reset({
        name: user.name,
        phone: user.phone ?? '',
      });
    }
  }, [user, profileForm]);

  if (!user) return null;

  const onSaveProfile = async (values: ProfileFormValues): Promise<void> => {
    if (updateMutation.isPending) return;
    setProfileError(null);

    const payload: { name?: string; phone?: string } = {};
    const nextName = values.name.trim();
    const nextPhone = values.phone.trim();
    const prevPhone = user.phone?.trim() ?? '';

    if (nextName !== user.name) payload.name = nextName;
    if (nextPhone !== prevPhone) payload.phone = nextPhone;

    if (Object.keys(payload).length === 0) {
      toast.info('No profile changes to save.');
      return;
    }

    try {
      const updated = await updateMutation.mutateAsync({
        id: user.id,
        payload,
      });
      updateCurrentUser(updated);
      toast.success('Profile updated successfully.');
    } catch (error) {
      const msg = applyApiErrorToForm(error, profileForm.setError, ['name', 'phone']);
      setProfileError(msg);
    }
  };

  const onChangePassword = async (
    values: ChangePasswordFormValues,
  ): Promise<void> => {
    setPasswordError(null);

    try {
      await changePasswordRequest({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      toast.success('Password updated. Please sign in with your new password.');
      await logout();
      navigate('/login', { replace: true });
    } catch (error) {
      const msg = applyApiErrorToForm(error, passwordForm.setError, [
        'currentPassword',
        'newPassword',
      ]);
      setPasswordError(msg);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="flex items-center gap-4">
            <UserAvatar name={user.name} size="lg" />
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {user.name}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {user.email}
              </p>
              <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
                Member since {formatDateTime(user.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <RoleBadge role={user.role} />
            <UserStatusBadge status={user.status} />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserIcon className="h-4 w-4 text-slate-500" aria-hidden="true" />
              Profile Information
            </CardTitle>
            <CardDescription>
              Update your display name and contact phone number.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form
              onSubmit={profileForm.handleSubmit(onSaveProfile)}
              className="space-y-4"
              noValidate
            >
              <FormErrorBanner message={profileError} />

              <div>
                <label
                  htmlFor="profile-email"
                  className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Email Address
                </label>
                <Input id="profile-email" value={user.email} disabled />
              </div>

              <div>
                <label
                  htmlFor="profile-name"
                  className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <Input
                  id="profile-name"
                  hasError={Boolean(profileForm.formState.errors.name)}
                  disabled={updateMutation.isPending}
                  {...profileForm.register('name')}
                />
                {profileForm.formState.errors.name ? (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {profileForm.formState.errors.name.message}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="profile-phone"
                  className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Phone Number <span className="text-slate-400">(optional)</span>
                </label>
                <Input
                  id="profile-phone"
                  type="tel"
                  placeholder="Leave blank to clear phone"
                  hasError={Boolean(profileForm.formState.errors.phone)}
                  disabled={updateMutation.isPending}
                  {...profileForm.register('phone')}
                />
                {profileForm.formState.errors.phone ? (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {profileForm.formState.errors.phone.message}
                  </p>
                ) : null}
              </div>

              <Button
                type="submit"
                variant="primary"
                disabled={
                  !profileForm.formState.isDirty || updateMutation.isPending
                }
                isLoading={updateMutation.isPending}
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                Save Profile
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-slate-500" aria-hidden="true" />
              Change Password
            </CardTitle>
            <CardDescription>
              Changing your password signs you out of active sessions.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form
              onSubmit={passwordForm.handleSubmit(onChangePassword)}
              className="space-y-4"
              noValidate
            >
              <FormErrorBanner message={passwordError} />

              <div>
                <label
                  htmlFor="current-password"
                  className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Current Password <span className="text-rose-500">*</span>
                </label>
                <Input
                  id="current-password"
                  type="password"
                  hasError={Boolean(passwordForm.formState.errors.currentPassword)}
                  disabled={passwordForm.formState.isSubmitting}
                  {...passwordForm.register('currentPassword')}
                />
                {passwordForm.formState.errors.currentPassword ? (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {passwordForm.formState.errors.currentPassword.message}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="new-password"
                  className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  New Password <span className="text-rose-500">*</span>
                </label>
                <Input
                  id="new-password"
                  type="password"
                  placeholder="Min 8 chars (letters & numbers)"
                  hasError={Boolean(passwordForm.formState.errors.newPassword)}
                  disabled={passwordForm.formState.isSubmitting}
                  {...passwordForm.register('newPassword')}
                />
                {passwordForm.formState.errors.newPassword ? (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {passwordForm.formState.errors.newPassword.message}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="confirm-new-password"
                  className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Confirm New Password <span className="text-rose-500">*</span>
                </label>
                <Input
                  id="confirm-new-password"
                  type="password"
                  hasError={Boolean(
                    passwordForm.formState.errors.confirmNewPassword,
                  )}
                  disabled={passwordForm.formState.isSubmitting}
                  {...passwordForm.register('confirmNewPassword')}
                />
                {passwordForm.formState.errors.confirmNewPassword ? (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {passwordForm.formState.errors.confirmNewPassword.message}
                  </p>
                ) : null}
              </div>

              <Button
                type="submit"
                variant="outline"
                isLoading={passwordForm.formState.isSubmitting}
              >
                <KeyRound className="h-4 w-4" aria-hidden="true" />
                Update Password
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
