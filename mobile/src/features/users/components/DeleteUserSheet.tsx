import { StyleSheet, Text, View } from 'react-native';
import { ConfirmSheet } from '@/components/common/ConfirmSheet';
import { useAppTheme } from '@/components/common/ThemeProvider';
import { useToast } from '@/components/common/ToastProvider';
import { ApiClientError } from '@/types/api';
import { useDeleteUserMutation } from '../hooks/useUserMutations';
import { User } from '../types/user.types';

interface DeleteUserSheetProps {
  user: User | null;
  visible: boolean;
  onClose: () => void;
  onDeleted?: (deletedUser: User) => void;
}

export function DeleteUserSheet({
  user,
  visible,
  onClose,
  onDeleted,
}: DeleteUserSheetProps) {
  const { colors } = useAppTheme();
  const toast = useToast();
  const deleteMutation = useDeleteUserMutation();

  const handleConfirm = async (): Promise<void> => {
    if (!user || deleteMutation.isPending) return;

    try {
      const deleted = await deleteMutation.mutateAsync(user.id);
      toast.success(`User "${user.name}" has been deleted.`);
      onClose();
      onDeleted?.(deleted);
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.message
          : 'Failed to delete user. Please try again.';
      toast.error(message);
    }
  };

  return (
    <ConfirmSheet
      visible={visible}
      onClose={onClose}
      onConfirm={() => void handleConfirm()}
      title="Delete User"
      confirmLabel="Delete User"
      isConfirming={deleteMutation.isPending}
      description={
        user ? (
          <View style={styles.col}>
            <Text style={[styles.text, { color: colors.textSecondary }]}>
              Are you sure you want to permanently delete{' '}
              <Text style={[styles.bold, { color: colors.text }]}>{user.name}</Text>{' '}
              ({user.email})?
            </Text>
            <Text style={[styles.hint, { color: colors.textMuted }]}>
              This action cannot be undone.
            </Text>
          </View>
        ) : (
          'Are you sure you want to delete this user?'
        )
      }
    />
  );
}

const styles = StyleSheet.create({
  col: {
    gap: 6,
  },
  text: {
    fontSize: 14,
    lineHeight: 20,
  },
  bold: {
    fontWeight: '700',
  },
  hint: {
    fontSize: 12,
  },
});
