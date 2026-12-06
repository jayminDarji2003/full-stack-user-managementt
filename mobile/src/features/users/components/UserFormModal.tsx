import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ErrorState } from '@/components/common/ErrorState';
import { useAppTheme } from '@/components/common/ThemeProvider';
import { useToast } from '@/components/common/ToastProvider';
import { BottomSheetModal } from '@/components/ui/BottomSheetModal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { radius } from '@/theme/tokens';
import { ApiClientError } from '@/types/api';
import {
  useCreateUserMutation,
  useUpdateUserMutation,
} from '../hooks/useUserMutations';
import { useUserQuery } from '../hooks/useUsersQueries';
import {
  isValidObjectId,
  UserFormValues,
  userFormSchema,
} from '../schemas/user.schemas';
import { USER_ROLES, USER_STATUSES } from '../types/user.types';
import { applyApiErrorToForm } from '../utils/userFormErrors';
import {
  buildPatchPayload,
  formatRoleLabel,
  formatStatusLabel,
} from '../utils/userFormatters';

interface UserFormModalProps {
  visible: boolean;
  mode: 'create' | 'edit';
  userId?: string | null;
  onClose: () => void;
}

const DEFAULT_VALUES: UserFormValues = {
  name: '',
  email: '',
  phone: '',
  role: 'user',
  status: 'active',
};

export function UserFormModal({
  visible,
  mode,
  userId,
  onClose,
}: UserFormModalProps) {
  const { colors } = useAppTheme();
  const toast = useToast();

  const isEdit = mode === 'edit';
  const validEditId = Boolean(isEdit && userId && isValidObjectId(userId));

  const userQuery = useUserQuery(userId ?? undefined, visible && isEdit);
  const createMutation = useCreateUserMutation();
  const updateMutation = useUpdateUserMutation();

  const [bannerError, setBannerError] = useState<string | null>(null);

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty },
  } = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
    defaultValues: DEFAULT_VALUES,
  });

  useEffect(() => {
    if (!visible) return;

    if (mode === 'create') {
      reset(DEFAULT_VALUES);
      createMutation.reset();
    } else if (userQuery.data) {
      reset({
        name: userQuery.data.name,
        email: userQuery.data.email,
        phone: userQuery.data.phone ?? '',
        role: userQuery.data.role,
        status: userQuery.data.status,
      });
      updateMutation.reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, mode, userQuery.data, reset]);

  const handleClose = () => {
    setBannerError(null);
    onClose();
  };

  const onSubmit = async (values: UserFormValues): Promise<void> => {
    if (isSubmitting) return;
    setBannerError(null);

    if (mode === 'create') {
      const trimmedPhone = values.phone.trim();
      try {
        const created = await createMutation.mutateAsync({
          name: values.name.trim(),
          email: values.email.trim().toLowerCase(),
          ...(trimmedPhone.length > 0 ? { phone: trimmedPhone } : {}),
          role: values.role,
          status: values.status,
        });
        toast.success(`User "${created.name}" created successfully.`);
        handleClose();
      } catch (error) {
        const mapped = applyApiErrorToForm(error, setError, [
          'name',
          'email',
          'phone',
          'role',
          'status',
        ]);
        toast.error(mapped.toastMessage);
        setBannerError(mapped.bannerMessage);
      }
      return;
    }

    if (!userId || !userQuery.data) return;

    const patchPayload = buildPatchPayload(userQuery.data, values);
    if (Object.keys(patchPayload).length === 0) {
      toast.info('No changes to save.');
      handleClose();
      return;
    }

    try {
      const updated = await updateMutation.mutateAsync({
        id: userId,
        payload: patchPayload,
      });
      toast.success(`User "${updated.name}" updated successfully.`);
      handleClose();
    } catch (error) {
      const mapped = applyApiErrorToForm(error, setError, [
        'name',
        'email',
        'phone',
        'role',
        'status',
      ]);
      toast.error(mapped.toastMessage);
      setBannerError(mapped.bannerMessage);
    }
  };

  return (
    <BottomSheetModal
      visible={visible}
      onClose={handleClose}
      title={isEdit ? 'Edit User' : 'Create User'}
      subtitle={
        isEdit
          ? 'Update user profile details, role, or account status.'
          : 'Add a new user account to the directory.'
      }
      preventClose={isSubmitting}
    >
      {isEdit && !validEditId ? (
        <ErrorState
          title="Invalid User ID"
          error={
            new ApiClientError({
              kind: 'INVALID_ID',
              code: 'INVALID_ID',
              message: 'The selected user ID is invalid.',
            })
          }
        />
      ) : isEdit && userQuery.isLoading ? (
        <View style={styles.skeletonCol}>
          <Skeleton height={44} borderRadius={12} />
          <Skeleton height={44} borderRadius={12} />
          <Skeleton height={44} borderRadius={12} />
          <Skeleton height={44} borderRadius={12} />
        </View>
      ) : isEdit && userQuery.isError ? (
        <ErrorState
          title="Unable to load user"
          error={userQuery.error}
          onRetry={() => void userQuery.refetch()}
          isRetrying={userQuery.isFetching}
        />
      ) : (
        <View style={styles.form}>
          {bannerError ? (
            <View
              style={[
                styles.banner,
                {
                  backgroundColor: colors.dangerBg,
                  borderColor: colors.dangerBorder,
                },
              ]}
            >
              <AlertCircle size={15} color={colors.danger} />
              <Text style={[styles.bannerText, { color: colors.danger }]}>
                {bannerError}
              </Text>
            </View>
          ) : null}

          <Controller
            control={control}
            name="name"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Full Name"
                required
                placeholder="e.g. Alice Johnson"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                editable={!isSubmitting}
                autoCapitalize="words"
                error={errors.name?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Email Address"
                required
                placeholder="e.g. alice@company.com"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                editable={!isSubmitting}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                error={errors.email?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="phone"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Phone Number"
                placeholder={
                  isEdit ? 'Leave blank to clear phone number' : 'e.g. +1 555-0100'
                }
                helperText="Optional (7–20 digits, spaces, +, -, parentheses)"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                editable={!isSubmitting}
                keyboardType="phone-pad"
                error={errors.phone?.message}
              />
            )}
          />

          <View>
            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
              Role <Text style={{ color: colors.danger }}>*</Text>
            </Text>
            <Controller
              control={control}
              name="role"
              render={({ field: { value, onChange } }) => (
                <View style={styles.segmentedRow}>
                  {USER_ROLES.map((role) => {
                    const selected = value === role;
                    return (
                      <Pressable
                        key={role}
                        disabled={isSubmitting}
                        onPress={() => onChange(role)}
                        style={[
                          styles.segment,
                          {
                            backgroundColor: selected
                              ? colors.accentSoft
                              : colors.surfaceMuted,
                            borderColor: selected ? colors.accent : colors.border,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.segmentText,
                            {
                              color: selected
                                ? colors.accent
                                : colors.textSecondary,
                            },
                          ]}
                        >
                          {formatRoleLabel(role)}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            />
            {errors.role?.message ? (
              <Text style={[styles.errorText, { color: colors.danger }]}>
                {errors.role.message}
              </Text>
            ) : null}
          </View>

          <View>
            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
              Status <Text style={{ color: colors.danger }}>*</Text>
            </Text>
            <Controller
              control={control}
              name="status"
              render={({ field: { value, onChange } }) => (
                <View style={styles.segmentedRow}>
                  {USER_STATUSES.map((status) => {
                    const selected = value === status;
                    return (
                      <Pressable
                        key={status}
                        disabled={isSubmitting}
                        onPress={() => onChange(status)}
                        style={[
                          styles.segment,
                          {
                            backgroundColor: selected
                              ? colors.accentSoft
                              : colors.surfaceMuted,
                            borderColor: selected ? colors.accent : colors.border,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.segmentText,
                            {
                              color: selected
                                ? colors.accent
                                : colors.textSecondary,
                            },
                          ]}
                        >
                          {formatStatusLabel(status)}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            />
            {errors.status?.message ? (
              <Text style={[styles.errorText, { color: colors.danger }]}>
                {errors.status.message}
              </Text>
            ) : null}
          </View>

          <View style={[styles.footer, { borderTopColor: colors.border }]}>
            <Button
              label="Cancel"
              variant="outline"
              onPress={handleClose}
              disabled={isSubmitting}
              style={styles.flexBtn}
            />
            <Button
              label={isEdit ? 'Save Changes' : 'Create User'}
              variant="primary"
              onPress={() => void handleSubmit(onSubmit)()}
              isLoading={isSubmitting}
              disabled={isSubmitting || (isEdit && !isDirty)}
              style={styles.flexBtn}
            />
          </View>
        </View>
      )}
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  skeletonCol: {
    gap: 12,
    paddingVertical: 8,
  },
  form: {
    gap: 14,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  bannerText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '500',
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
  },
  segmentedRow: {
    flexDirection: 'row',
    gap: 8,
  },
  segment: {
    flex: 1,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingVertical: 10,
    alignItems: 'center',
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '600',
  },
  errorText: {
    marginTop: 5,
    fontSize: 12,
    fontWeight: '500',
  },
  footer: {
    marginTop: 6,
    paddingTop: 14,
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: 10,
  },
  flexBtn: {
    flex: 1,
  },
});
