import { useMemo, useState } from 'react';
import { router } from 'expo-router';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  SearchX,
  SlidersHorizontal,
  UserPlus,
  X,
} from 'lucide-react-native';
import {
  FlatList,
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
import { useAppTheme } from '@/components/common/ThemeProvider';
import { OfflineBanner } from '@/components/layout/OfflineBanner';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { DeleteUserSheet } from '@/features/users/components/DeleteUserSheet';
import { FilterSortSheet } from '@/features/users/components/FilterSortSheet';
import { UserCard } from '@/features/users/components/UserCard';
import { UserFormModal } from '@/features/users/components/UserFormModal';
import { useUsersQuery } from '@/features/users/hooks/useUsersQueries';
import {
  GetUsersParams,
  SortOrder,
  USER_ROLES,
  User,
  UserRole,
  UserSortField,
  UserStatus,
} from '@/features/users/types/user.types';
import { formatRoleLabel } from '@/features/users/utils/userFormatters';
import { useDebounce } from '@/hooks/useDebounce';
import { radius } from '@/theme/tokens';

export default function UsersScreen() {
  const { colors } = useAppTheme();

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [searchInput, setSearchInput] = useState('');
  const [roleFilter, setRoleFilter] = useState<UserRole | ''>('');
  const [statusFilter, setStatusFilter] = useState<UserStatus | ''>('');
  const [sortBy, setSortBy] = useState<UserSortField>('createdAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const debouncedSearch = useDebounce(searchInput, 400);

  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [formState, setFormState] = useState<{
    visible: boolean;
    mode: 'create' | 'edit';
    userId: string | null;
  }>({ visible: false, mode: 'create', userId: null });
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);

  const queryParams = useMemo<GetUsersParams>(
    () => ({
      page,
      limit,
      search: debouncedSearch.trim() || undefined,
      role: roleFilter || undefined,
      status: statusFilter || undefined,
      sortBy,
      sortOrder,
    }),
    [page, limit, debouncedSearch, roleFilter, statusFilter, sortBy, sortOrder],
  );

  const usersQuery = useUsersQuery(queryParams);
  const users = usersQuery.data?.users ?? [];
  const meta = usersQuery.data?.meta;

  const handleSearchChange = (text: string) => {
    setSearchInput(text);
    setPage(1);
  };

  const activeFilterCount =
    (roleFilter ? 1 : 0) +
    (statusFilter ? 1 : 0) +
    (sortBy !== 'createdAt' || sortOrder !== 'desc' ? 1 : 0) +
    (limit !== 10 ? 1 : 0);

  const hasSearchOrFilter =
    searchInput.trim().length > 0 || roleFilter !== '' || statusFilter !== '';

  const handleClearAll = () => {
    setSearchInput('');
    setRoleFilter('');
    setStatusFilter('');
    setSortBy('createdAt');
    setSortOrder('desc');
    setLimit(10);
    setPage(1);
  };

  const handleDeletedUser = () => {
    if (users.length <= 1 && page > 1) {
      setPage((prev) => Math.max(1, prev - 1));
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Users"
        subtitle={
          meta ? `${meta.totalItems} total accounts` : 'User Directory'
        }
      />
      <OfflineBanner />

      <View
        style={[
          styles.toolbar,
          {
            backgroundColor: colors.surface,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <View style={styles.searchRow}>
          <View style={styles.searchInputWrap}>
            <Input
              value={searchInput}
              onChangeText={handleSearchChange}
              placeholder="Search by name or email..."
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="search"
              leftAdornment={<Search size={16} color={colors.textMuted} />}
              rightAdornment={
                searchInput.length > 0 ? (
                  <Pressable
                    onPress={() => handleSearchChange('')}
                    hitSlop={8}
                    accessibilityLabel="Clear search"
                  >
                    <X size={16} color={colors.textMuted} />
                  </Pressable>
                ) : undefined
              }
            />
          </View>

          <Pressable
            onPress={() => setIsFilterSheetOpen(true)}
            accessibilityRole="button"
            accessibilityLabel="Filter and sort users"
            style={({ pressed }) => [
              styles.filterBtn,
              {
                backgroundColor:
                  activeFilterCount > 0 ? colors.accentSoft : colors.surfaceMuted,
                borderColor:
                  activeFilterCount > 0 ? colors.accent : colors.borderStrong,
                opacity: pressed ? 0.78 : 1,
              },
            ]}
          >
            <SlidersHorizontal
              size={16}
              color={
                activeFilterCount > 0 ? colors.accent : colors.textSecondary
              }
            />
            {activeFilterCount > 0 ? (
              <View
                style={[styles.filterBadge, { backgroundColor: colors.accent }]}
              >
                <Text style={styles.filterBadgeText}>{activeFilterCount}</Text>
              </View>
            ) : null}
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickChipsRow}
        >
          <Pressable
            onPress={() => {
              setRoleFilter('');
              setPage(1);
            }}
            style={[
              styles.chip,
              {
                backgroundColor:
                  roleFilter === '' ? colors.primary : colors.surfaceMuted,
                borderColor:
                  roleFilter === '' ? colors.primary : colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.chipText,
                {
                  color:
                    roleFilter === '' ? colors.primaryText : colors.textSecondary,
                },
              ]}
            >
              All Roles
            </Text>
          </Pressable>

          {USER_ROLES.map((role) => {
            const selected = roleFilter === role;
            return (
              <Pressable
                key={role}
                onPress={() => {
                  setRoleFilter(selected ? '' : role);
                  setPage(1);
                }}
                style={[
                  styles.chip,
                  {
                    backgroundColor: selected
                      ? colors.primary
                      : colors.surfaceMuted,
                    borderColor: selected ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    {
                      color: selected
                        ? colors.primaryText
                        : colors.textSecondary,
                    },
                  ]}
                >
                  {formatRoleLabel(role)}
                </Text>
              </Pressable>
            );
          })}

          {hasSearchOrFilter ? (
            <Pressable
              onPress={handleClearAll}
              style={[
                styles.chip,
                {
                  backgroundColor: colors.dangerBg,
                  borderColor: colors.dangerBorder,
                },
              ]}
            >
              <Text style={[styles.chipText, { color: colors.danger }]}>
                Clear
              </Text>
            </Pressable>
          ) : null}
        </ScrollView>
      </View>

      {usersQuery.isLoading ? (
        <View style={styles.listPadding}>
          <SlowRequestNotice isLoading={usersQuery.isLoading} />
          <View style={styles.skeletonCol}>
            {Array.from({ length: 5 }).map((_, idx) => (
              <View
                key={idx}
                style={[
                  styles.skeletonCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View style={styles.skeletonRow}>
                  <Skeleton width={42} height={42} borderRadius={21} />
                  <View style={styles.skeletonText}>
                    <Skeleton width="55%" height={15} />
                    <Skeleton width="78%" height={12} />
                  </View>
                </View>
                <View style={styles.skeletonFooter}>
                  <Skeleton width={64} height={22} borderRadius={8} />
                  <Skeleton width={64} height={22} borderRadius={8} />
                </View>
              </View>
            ))}
          </View>
        </View>
      ) : usersQuery.isError ? (
        <View style={styles.listPadding}>
          <ErrorState
            title="Failed to load users"
            error={usersQuery.error}
            onRetry={() => void usersQuery.refetch()}
            isRetrying={usersQuery.isFetching}
          />
        </View>
      ) : (
        <FlatList
          data={users}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={usersQuery.isFetching && !usersQuery.isLoading}
              onRefresh={() => void usersQuery.refetch()}
              tintColor={colors.accent}
            />
          }
          ListHeaderComponent={
            <SlowRequestNotice isLoading={usersQuery.isFetching} />
          }
          ListEmptyComponent={
            hasSearchOrFilter ? (
              <EmptyState
                icon={<SearchX size={20} color={colors.textMuted} />}
                title="No matching users found"
                description="Try adjusting your search query or clearing your active filters."
                action={
                  <Button
                    label="Clear All Filters"
                    variant="outline"
                    size="sm"
                    onPress={handleClearAll}
                  />
                }
              />
            ) : (
              <EmptyState
                title="No users in directory"
                description="Create your first user account to get started."
                action={
                  <Button
                    label="Create User"
                    variant="primary"
                    size="sm"
                    onPress={() =>
                      setFormState({
                        visible: true,
                        mode: 'create',
                        userId: null,
                      })
                    }
                    leftIcon={<UserPlus size={14} color={colors.primaryText} />}
                  />
                }
              />
            )
          }
          renderItem={({ item }) => (
            <UserCard
              user={item}
              onView={(u) => router.push(`/users/${u.id}`)}
              onEdit={(u) =>
                setFormState({ visible: true, mode: 'edit', userId: u.id })
              }
              onDelete={(u) => setDeleteTarget(u)}
            />
          )}
          ListFooterComponent={
            meta && users.length > 0 ? (
              <View
                style={[
                  styles.paginationBar,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text style={[styles.pageInfo, { color: colors.textMuted }]}>
                  Page{' '}
                  <Text style={{ color: colors.text, fontWeight: '700' }}>
                    {meta.page}
                  </Text>{' '}
                  of{' '}
                  <Text style={{ color: colors.text, fontWeight: '700' }}>
                    {meta.totalPages}
                  </Text>{' '}
                  ({meta.totalItems} total)
                </Text>

                <View style={styles.pageButtons}>
                  <Button
                    label="Prev"
                    variant="outline"
                    size="sm"
                    disabled={!meta.hasPrevPage || usersQuery.isFetching}
                    onPress={() => setPage((p) => Math.max(1, p - 1))}
                    leftIcon={<ChevronLeft size={14} color={colors.text} />}
                  />
                  <Button
                    label="Next"
                    variant="outline"
                    size="sm"
                    disabled={!meta.hasNextPage || usersQuery.isFetching}
                    onPress={() => setPage((p) => p + 1)}
                    rightIcon={<ChevronRight size={14} color={colors.text} />}
                  />
                </View>
              </View>
            ) : undefined
          }
        />
      )}

      <Pressable
        onPress={() =>
          setFormState({ visible: true, mode: 'create', userId: null })
        }
        accessibilityRole="button"
        accessibilityLabel="Create new user"
        style={({ pressed }) => [
          styles.fab,
          {
            backgroundColor: colors.primary,
            opacity: pressed ? 0.85 : 1,
          },
        ]}
      >
        <Plus size={22} color={colors.primaryText} />
      </Pressable>

      <FilterSortSheet
        visible={isFilterSheetOpen}
        onClose={() => setIsFilterSheetOpen(false)}
        role={roleFilter}
        onRoleChange={(next) => {
          setRoleFilter(next);
          setPage(1);
        }}
        status={statusFilter}
        onStatusChange={(next) => {
          setStatusFilter(next);
          setPage(1);
        }}
        sortBy={sortBy}
        onSortByChange={(next) => {
          setSortBy(next);
          setPage(1);
        }}
        sortOrder={sortOrder}
        onSortOrderChange={(next) => {
          setSortOrder(next);
          setPage(1);
        }}
        limit={limit}
        onLimitChange={(next) => {
          setLimit(next);
          setPage(1);
        }}
        onResetAll={handleClearAll}
      />

      <UserFormModal
        visible={formState.visible}
        mode={formState.mode}
        userId={formState.userId}
        onClose={() =>
          setFormState({ visible: false, mode: 'create', userId: null })
        }
      />

      <DeleteUserSheet
        user={deleteTarget}
        visible={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onDeleted={handleDeletedUser}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  toolbar: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    gap: 10,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchInputWrap: {
    flex: 1,
  },
  filterBtn: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  filterBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  quickChipsRow: {
    gap: 8,
    paddingVertical: 2,
  },
  chip: {
    borderRadius: radius.full,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  listPadding: {
    padding: 16,
    gap: 12,
  },
  listContent: {
    padding: 16,
    gap: 12,
    paddingBottom: 96,
  },
  skeletonCol: {
    gap: 12,
  },
  skeletonCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  skeletonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  skeletonText: {
    flex: 1,
    gap: 6,
  },
  skeletonFooter: {
    flexDirection: 'row',
    gap: 8,
  },
  paginationBar: {
    marginTop: 4,
    borderRadius: radius.lg,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  pageInfo: {
    fontSize: 12,
  },
  pageButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  fab: {
    position: 'absolute',
    right: 18,
    bottom: 20,
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
});
