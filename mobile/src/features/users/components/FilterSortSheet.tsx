import { ArrowDown, ArrowUp, RotateCcw } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '@/components/common/ThemeProvider';
import { BottomSheetModal } from '@/components/ui/BottomSheetModal';
import { Button } from '@/components/ui/Button';
import { radius } from '@/theme/tokens';
import {
  SortOrder,
  USER_ROLES,
  USER_SORT_FIELDS,
  USER_STATUSES,
  UserRole,
  UserSortField,
  UserStatus,
} from '../types/user.types';
import { formatRoleLabel, formatStatusLabel } from '../utils/userFormatters';

interface FilterSortSheetProps {
  visible: boolean;
  onClose: () => void;
  role: UserRole | '';
  onRoleChange: (role: UserRole | '') => void;
  status: UserStatus | '';
  onStatusChange: (status: UserStatus | '') => void;
  sortBy: UserSortField;
  onSortByChange: (field: UserSortField) => void;
  sortOrder: SortOrder;
  onSortOrderChange: (order: SortOrder) => void;
  limit: number;
  onLimitChange: (limit: number) => void;
  onResetAll: () => void;
}

const sortLabels: Record<UserSortField, string> = {
  createdAt: 'Created Date',
  updatedAt: 'Updated Date',
  name: 'Name',
  email: 'Email',
};

const PAGE_SIZES = [5, 10, 20, 50] as const;

export function FilterSortSheet({
  visible,
  onClose,
  role,
  onRoleChange,
  status,
  onStatusChange,
  sortBy,
  onSortByChange,
  sortOrder,
  onSortOrderChange,
  limit,
  onLimitChange,
  onResetAll,
}: FilterSortSheetProps) {
  const { colors } = useAppTheme();

  const renderChip = (
    label: string,
    selected: boolean,
    onPress: () => void,
  ) => (
    <Pressable
      key={label}
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? colors.accentSoft : colors.surfaceMuted,
          borderColor: selected ? colors.accent : colors.border,
        },
      ]}
    >
      <Text
        style={[
          styles.chipText,
          { color: selected ? colors.accent : colors.textSecondary },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );

  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      title="Filter & Sort Users"
      subtitle="Refine results using server-side filters, sorting, and page size."
    >
      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
          Role
        </Text>
        <View style={styles.chipWrap}>
          {renderChip('All Roles', role === '', () => onRoleChange(''))}
          {USER_ROLES.map((item) =>
            renderChip(formatRoleLabel(item), role === item, () =>
              onRoleChange(item),
            ),
          )}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
          Status
        </Text>
        <View style={styles.chipWrap}>
          {renderChip('All Statuses', status === '', () => onStatusChange(''))}
          {USER_STATUSES.map((item) =>
            renderChip(formatStatusLabel(item), status === item, () =>
              onStatusChange(item),
            ),
          )}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
          Sort By
        </Text>
        <View style={styles.chipWrap}>
          {USER_SORT_FIELDS.map((field) =>
            renderChip(sortLabels[field], sortBy === field, () =>
              onSortByChange(field),
            ),
          )}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
          Sort Direction
        </Text>
        <View style={styles.chipWrap}>
          <Pressable
            onPress={() => onSortOrderChange('asc')}
            style={[
              styles.chip,
              styles.iconChip,
              {
                backgroundColor:
                  sortOrder === 'asc' ? colors.accentSoft : colors.surfaceMuted,
                borderColor: sortOrder === 'asc' ? colors.accent : colors.border,
              },
            ]}
          >
            <ArrowUp
              size={13}
              color={sortOrder === 'asc' ? colors.accent : colors.textSecondary}
            />
            <Text
              style={[
                styles.chipText,
                {
                  color:
                    sortOrder === 'asc' ? colors.accent : colors.textSecondary,
                },
              ]}
            >
              Ascending
            </Text>
          </Pressable>

          <Pressable
            onPress={() => onSortOrderChange('desc')}
            style={[
              styles.chip,
              styles.iconChip,
              {
                backgroundColor:
                  sortOrder === 'desc' ? colors.accentSoft : colors.surfaceMuted,
                borderColor: sortOrder === 'desc' ? colors.accent : colors.border,
              },
            ]}
          >
            <ArrowDown
              size={13}
              color={sortOrder === 'desc' ? colors.accent : colors.textSecondary}
            />
            <Text
              style={[
                styles.chipText,
                {
                  color:
                    sortOrder === 'desc' ? colors.accent : colors.textSecondary,
                },
              ]}
            >
              Descending
            </Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
          Users Per Page
        </Text>
        <View style={styles.chipWrap}>
          {PAGE_SIZES.map((size) =>
            renderChip(`${size}`, limit === size, () => onLimitChange(size)),
          )}
        </View>
      </View>

      <View style={[styles.footer, { borderTopColor: colors.border }]}>
        <Button
          label="Reset All"
          variant="outline"
          onPress={onResetAll}
          leftIcon={<RotateCcw size={14} color={colors.text} />}
          style={styles.flexBtn}
        />
        <Button label="Apply" variant="primary" onPress={onClose} style={styles.flexBtn} />
      </View>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 8,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    borderRadius: radius.full,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
  iconChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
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
