import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { ApiClientError } from '@/types/api';
import { useDeleteUserMutation } from '../hooks/useUserMutations';
import { User } from '../types/user.types';

interface DeleteUserDialogProps {
  user: User | null;
  isOpen: boolean;
  onClose: () => void;
  onDeleted?: (deletedUser: User) => void;
}

export function DeleteUserDialog({
  user,
  isOpen,
  onClose,
  onDeleted,
}: DeleteUserDialogProps) {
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
    <ConfirmDialog
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={() => void handleConfirm()}
      title="Delete User"
      confirmLabel="Delete User"
      isConfirming={deleteMutation.isPending}
      description={
        user ? (
          <div className="space-y-2">
            <p>
              Are you sure you want to permanently delete{' '}
              <strong className="font-semibold text-slate-900 dark:text-slate-100">
                {user.name}
              </strong>{' '}
              (<span className="font-mono text-xs">{user.email}</span>)?
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              This action cannot be undone.
            </p>
          </div>
        ) : (
          'Are you sure you want to delete this user?'
        )
      }
    />
  );
}
