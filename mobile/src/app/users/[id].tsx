import { useState } from 'react';
import * as Clipboard from 'expo-clipboard';
import { router, useLocalSearchParams } from 'expo-router';
import {
  ArrowLeft,
  Calendar,
  Copy,
  Hash,
  Mail,
  Pencil,
  Phone,
  Trash2,
} from 'lucide-react-native';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ErrorState } from '@/components/common/ErrorState';
import { RoleBadge, UserStatusBadge } from '@/components/common/StatusBadge';
import { useAppTheme } from '@/components/common/ThemeProvider';
import { useToast } from '@/components/common/ToastProvider';
import { UserAvatar } from '@/components/common/UserAvatar';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { DeleteUserSheet } from '@/features/users/components/DeleteUserSheet';
import { UserFormModal } from '@/features/users/components/UserFormModal';
import { useUserQuery } from '@/features/users/hooks/useUsersQueries';
import { isValidObjectId } from '@/features/users/schemas/user.schemas';
import { formatDateTime } from '@/features/users/utils/userFormatters';
import { ApiClientError } from '@/types/api';

export default function UserDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { colors } = useAppTheme();
  const toast = useToast();

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const userId = typeof id === 'string' ? id : '';
  const validId = isValidObjectId(userId);
  const userQuery = useUserQuery(userId, validId);
  const user = userQuery.data;

  const isNotFound =
    userQuery.error instanceof ApiClientError &&
    userQuery.error.kind === 'NOT_FOUND';

  const handleCopyId = async () => {
    if (!user) return;
    await Clipboard.setStringAsync(user.id);
    toast.info('User ID copied to clipboard.');
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          validId ? (
            <RefreshControl
              refreshing={userQuery.isFetching && !userQuery.isLoading}
              onRefresh={() => void userQuery.refetch()}
              tintColor={colors.accent}
            />
          ) : undefined
        }
      >
        {!validId ? (
          <ErrorState
            title="Invalid User ID"
            error={
              new ApiClientError({
                kind: 'INVALID_ID',
                code: 'INVALID_ID',
                message: `The identifier "${userId}" is not a valid 24-character user ID.`,
              })
            }
            action={
              <Button
                label="Back to Users"
                variant="primary"
                size="sm"
                onPress={() => router.replace('/users')}
                leftIcon={<ArrowLeft size={14} color={colors.primaryText} />}
              />
            }
          />
        ) : userQuery.isLoading ? (
          <Card style={styles.skeletonCard}>
            <View style={styles.heroSkeleton}>
              <Skeleton width={56} height={56} borderRadius={28} />
              <View style={styles.heroSkeletonText}>
                <Skeleton width="60%" height={18} />
                <Skeleton width="75%" height={13} />
              </View>
            </View>
            <Skeleton width="100%" height={140} borderRadius={12} />
          </Card>
        ) : userQuery.isError || !user ? (
          <ErrorState
            title={isNotFound ? 'User not found' : 'Unable to load user details'}
            error={userQuery.error}
            onRetry={isNotFound ? undefined : () => void userQuery.refetch()}
            isRetrying={userQuery.isFetching}
            action={
              <Button
                label="Back to Users"
                variant="outline"
                size="sm"
                onPress={() => router.replace('/users')}
                leftIcon={<ArrowLeft size={14} color={colors.text} />}
              />
            }
          />
        ) : (
          <>
            <Card style={styles.heroCard}>
              <UserAvatar name={user.name} size="lg" />
              <Text style={[styles.name, { color: colors.text }]}>
                {user.name}
              </Text>
              <Text style={[styles.email, { color: colors.textMuted }]}>
                {user.email}
              </Text>
              <View style={styles.badgeRow}>
                <RoleBadge role={user.role} />
                <UserStatusBadge status={user.status} />
              </View>
            </Card>

            <Card style={styles.infoCard}>
              <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
                <View style={styles.infoLabelRow}>
                  <Hash size={14} color={colors.textMuted} />
                  <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
                    User ID
                  </Text>
                </View>
                <Pressable
                  onPress={() => void handleCopyId()}
                  style={styles.copyRow}
                >
                  <Text
                    style={[styles.monoValue, { color: colors.text }]}
                    numberOfLines={1}
                  >
                    {user.id}
                  </Text>
                  <Copy size={13} color={colors.accent} />
                </Pressable>
              </View>

              <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
                <View style={styles.infoLabelRow}>
                  <Mail size={14} color={colors.textMuted} />
                  <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
                    Email
                  </Text>
                </View>
                <Text style={[styles.infoValue, { color: colors.text }]}>
                  {user.email}
                </Text>
              </View>

              <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
                <View style={styles.infoLabelRow}>
                  <Phone size={14} color={colors.textMuted} />
                  <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
                    Phone
                  </Text>
                </View>
                <Text style={[styles.infoValue, { color: colors.text }]}>
                  {user.phone && user.phone.trim().length > 0
                    ? user.phone
                    : 'Not provided'}
                </Text>
              </View>

              <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
                <View style={styles.infoLabelRow}>
                  <Calendar size={14} color={colors.textMuted} />
                  <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
                    Created
                  </Text>
                </View>
                <Text style={[styles.infoValue, { color: colors.textSecondary }]}>
                  {formatDateTime(user.createdAt)}
                </Text>
              </View>

              <View style={styles.infoRowLast}>
                <View style={styles.infoLabelRow}>
                  <Calendar size={14} color={colors.textMuted} />
                  <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
                    Last Updated
                  </Text>
                </View>
                <Text style={[styles.infoValue, { color: colors.textSecondary }]}>
                  {formatDateTime(user.updatedAt)}
                </Text>
              </View>
            </Card>

            <View style={styles.actionRow}>
              <Button
                label="Edit User"
                variant="outline"
                onPress={() => setIsEditOpen(true)}
                leftIcon={<Pencil size={15} color={colors.text} />}
                style={styles.flexBtn}
              />
              <Button
                label="Delete User"
                variant="danger"
                onPress={() => setIsDeleteOpen(true)}
                leftIcon={<Trash2 size={15} color="#FFFFFF" />}
                style={styles.flexBtn}
              />
            </View>
          </>
        )}
      </ScrollView>

      <UserFormModal
        visible={isEditOpen}
        mode="edit"
        userId={user?.id ?? null}
        onClose={() => setIsEditOpen(false)}
      />

      <DeleteUserSheet
        user={user ?? null}
        visible={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onDeleted={() => router.replace('/users')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: 16,
    gap: 16,
    paddingBottom: 32,
  },
  skeletonCard: {
    gap: 16,
  },
  heroSkeleton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  heroSkeletonText: {
    flex: 1,
    gap: 8,
  },
  heroCard: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  name: {
    marginTop: 12,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  email: {
    marginTop: 3,
    fontSize: 13,
  },
  badgeRow: {
    marginTop: 12,
    flexDirection: 'row',
    gap: 8,
  },
  infoCard: {
    padding: 0,
  },
  infoRow: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    gap: 6,
  },
  infoRowLast: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 6,
  },
  infoLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  copyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  monoValue: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  flexBtn: {
    flex: 1,
  },
});
