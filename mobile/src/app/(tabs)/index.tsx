import { useState } from 'react';
import {
  ArrowRight,
  Shield,
  UserCheck,
  UserPlus,
  Users,
  UserX,
} from 'lucide-react-native';
import { router } from 'expo-router';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { SlowRequestNotice } from '@/components/common/SlowRequestNotice';
import { RoleBadge, UserStatusBadge } from '@/components/common/StatusBadge';
import { useAppTheme } from '@/components/common/ThemeProvider';
import { UserAvatar } from '@/components/common/UserAvatar';
import { OfflineBanner } from '@/components/layout/OfflineBanner';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { UserFormModal } from '@/features/users/components/UserFormModal';
import {
  useUsersQuery,
  useUserStatsQuery,
} from '@/features/users/hooks/useUsersQueries';
import { formatShortDate } from '@/features/users/utils/userFormatters';
import { radius } from '@/theme/tokens';

export default function DashboardScreen() {
  const { colors } = useAppTheme();
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const statsQuery = useUserStatsQuery();
  const recentUsersQuery = useUsersQuery({
    page: 1,
    limit: 5,
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });

  const isRefreshing =
    (statsQuery.isFetching && !statsQuery.isLoading) ||
    (recentUsersQuery.isFetching && !recentUsersQuery.isLoading);

  const handleRefresh = () => {
    void Promise.all([statsQuery.refetch(), recentUsersQuery.refetch()]);
  };

  const statCards = [
    {
      label: 'Total Users',
      value: statsQuery.data?.totalUsers,
      icon: Users,
      tintBg: colors.accentSoft,
      tintColor: colors.accent,
    },
    {
      label: 'Active',
      value: statsQuery.data?.activeUsers,
      icon: UserCheck,
      tintBg: colors.successBg,
      tintColor: colors.success,
    },
    {
      label: 'Inactive',
      value: statsQuery.data?.inactiveUsers,
      icon: UserX,
      tintBg: colors.surfaceMuted,
      tintColor: colors.textMuted,
    },
    {
      label: 'Admins',
      value: statsQuery.data?.adminUsers,
      icon: Shield,
      tintBg: colors.infoBg,
      tintColor: colors.info,
    },
  ];

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Dashboard" subtitle="UserAdmin Overview" />
      <OfflineBanner />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={colors.accent}
          />
        }
      >
        <View style={styles.heroHeader}>
          <View style={styles.heroText}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Overview
            </Text>
            <Text style={[styles.sectionSubtitle, { color: colors.textMuted }]}>
              Live totals computed directly from backend user queries.
            </Text>
          </View>

          <View style={styles.quickActions}>
            <Button
              label="Create User"
              variant="primary"
              size="md"
              onPress={() => setIsCreateOpen(true)}
              leftIcon={<UserPlus size={16} color={colors.primaryText} />}
              style={styles.flexBtn}
            />
            <Button
              label="All Users"
              variant="outline"
              size="md"
              onPress={() => router.push('/users')}
              rightIcon={<ArrowRight size={16} color={colors.text} />}
              style={styles.flexBtn}
            />
          </View>
        </View>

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
          <View style={styles.bentoGrid}>
            {statCards.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.label} style={styles.bentoCard}>
                  <View style={styles.bentoTop}>
                    <Text
                      style={[styles.bentoLabel, { color: colors.textMuted }]}
                    >
                      {item.label}
                    </Text>
                    <View
                      style={[
                        styles.bentoIconBox,
                        { backgroundColor: item.tintBg },
                      ]}
                    >
                      <Icon size={15} color={item.tintColor} />
                    </View>
                  </View>

                  {statsQuery.isLoading ? (
                    <Skeleton width={54} height={28} style={styles.valueSkeleton} />
                  ) : (
                    <Text style={[styles.bentoValue, { color: colors.text }]}>
                      {item.value ?? 0}
                    </Text>
                  )}
                </Card>
              );
            })}
          </View>
        )}

        <Card style={styles.recentCard}>
          <View style={[styles.recentHeader, { borderBottomColor: colors.border }]}>
            <View>
              <Text style={[styles.recentTitle, { color: colors.text }]}>
                Recently Created Users
              </Text>
              <Text style={[styles.recentSubtitle, { color: colors.textMuted }]}>
                Latest 5 accounts in the directory
              </Text>
            </View>
            <Pressable onPress={() => router.push('/users')} hitSlop={8}>
              <Text style={[styles.viewAllLink, { color: colors.accent }]}>
                View all →
              </Text>
            </Pressable>
          </View>

          {recentUsersQuery.isLoading ? (
            <View style={styles.recentSkeletonList}>
              {Array.from({ length: 4 }).map((_, idx) => (
                <View key={idx} style={styles.recentSkeletonRow}>
                  <Skeleton width={36} height={36} borderRadius={18} />
                  <View style={styles.recentSkeletonText}>
                    <Skeleton width="55%" height={14} />
                    <Skeleton width="75%" height={11} />
                  </View>
                </View>
              ))}
            </View>
          ) : recentUsersQuery.isError ? (
            <View style={styles.recentPadding}>
              <ErrorState
                title="Unable to load recent users"
                error={recentUsersQuery.error}
                onRetry={() => void recentUsersQuery.refetch()}
                isRetrying={recentUsersQuery.isFetching}
              />
            </View>
          ) : !recentUsersQuery.data ||
            recentUsersQuery.data.users.length === 0 ? (
            <View style={styles.recentPadding}>
              <EmptyState
                title="No users created yet"
                description="Create your first user to populate the directory."
                action={
                  <Button
                    label="Create User"
                    size="sm"
                    onPress={() => setIsCreateOpen(true)}
                    leftIcon={<UserPlus size={14} color={colors.primaryText} />}
                  />
                }
              />
            </View>
          ) : (
            <View>
              {recentUsersQuery.data.users.map((user, index) => {
                const isLast =
                  index === (recentUsersQuery.data?.users.length ?? 0) - 1;
                return (
                  <Pressable
                    key={user.id}
                    onPress={() => router.push(`/users/${user.id}`)}
                    style={({ pressed }) => [
                      styles.recentRow,
                      !isLast && {
                        borderBottomWidth: 1,
                        borderBottomColor: colors.border,
                      },
                      { opacity: pressed ? 0.78 : 1 },
                    ]}
                  >
                    <View style={styles.recentIdentity}>
                      <UserAvatar name={user.name} size="sm" />
                      <View style={styles.recentTextCol}>
                        <Text
                          style={[styles.recentName, { color: colors.text }]}
                          numberOfLines={1}
                        >
                          {user.name}
                        </Text>
                        <Text
                          style={[styles.recentEmail, { color: colors.textMuted }]}
                          numberOfLines={1}
                        >
                          {user.email}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.recentMeta}>
                      <View style={styles.recentBadges}>
                        <RoleBadge role={user.role} />
                        <UserStatusBadge status={user.status} />
                      </View>
                      <Text
                        style={[styles.recentDate, { color: colors.textMuted }]}
                      >
                        {formatShortDate(user.createdAt)}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}
        </Card>
      </ScrollView>

      <UserFormModal
        visible={isCreateOpen}
        mode="create"
        onClose={() => setIsCreateOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 16,
    paddingBottom: 28,
  },
  heroHeader: {
    gap: 12,
  },
  heroText: {
    gap: 2,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  sectionSubtitle: {
    fontSize: 13,
  },
  quickActions: {
    flexDirection: 'row',
    gap: 10,
  },
  flexBtn: {
    flex: 1,
  },
  bentoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  bentoCard: {
    width: '48%',
    flexGrow: 1,
    minWidth: 148,
    padding: 14,
  },
  bentoTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bentoLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  bentoIconBox: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bentoValue: {
    marginTop: 10,
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: -0.6,
    fontVariant: ['tabular-nums'],
  },
  valueSkeleton: {
    marginTop: 12,
  },
  recentCard: {
    padding: 0,
    overflow: 'hidden',
  },
  recentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  recentTitle: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  recentSubtitle: {
    fontSize: 12,
    marginTop: 1,
  },
  viewAllLink: {
    fontSize: 12,
    fontWeight: '700',
  },
  recentSkeletonList: {
    padding: 16,
    gap: 14,
  },
  recentSkeletonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  recentSkeletonText: {
    flex: 1,
    gap: 6,
  },
  recentPadding: {
    padding: 16,
  },
  recentRow: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  recentIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  recentTextCol: {
    flex: 1,
    gap: 1,
  },
  recentName: {
    fontSize: 14,
    fontWeight: '600',
  },
  recentEmail: {
    fontSize: 12,
  },
  recentMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 46,
  },
  recentBadges: {
    flexDirection: 'row',
    gap: 6,
  },
  recentDate: {
    fontSize: 11,
    borderRadius: radius.sm,
  },
});
