import { ChevronRight, Pencil, Phone, Trash2 } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { RoleBadge, UserStatusBadge } from '@/components/common/StatusBadge';
import { useAppTheme } from '@/components/common/ThemeProvider';
import { UserAvatar } from '@/components/common/UserAvatar';
import { radius } from '@/theme/tokens';
import { User } from '../types/user.types';
import { formatShortDate } from '../utils/userFormatters';

interface UserCardProps {
  user: User;
  onView: (user: User) => void;
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
}

export function UserCard({ user, onView, onEdit, onDelete }: UserCardProps) {
  const { colors } = useAppTheme();

  return (
    <Pressable
      onPress={() => onView(user)}
      accessibilityRole="button"
      accessibilityLabel={`View details for ${user.name}`}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          opacity: pressed ? 0.92 : 1,
        },
      ]}
    >
      <View style={styles.topRow}>
        <View style={styles.identity}>
          <UserAvatar name={user.name} size="md" />
          <View style={styles.textCol}>
            <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
              {user.name}
            </Text>
            <Text
              style={[styles.email, { color: colors.textMuted }]}
              numberOfLines={1}
            >
              {user.email}
            </Text>
            {user.phone && user.phone.trim().length > 0 ? (
              <View style={styles.phoneRow}>
                <Phone size={11} color={colors.textMuted} />
                <Text
                  style={[styles.phoneText, { color: colors.textMuted }]}
                  numberOfLines={1}
                >
                  {user.phone}
                </Text>
              </View>
            ) : null}
          </View>
        </View>

        <ChevronRight size={16} color={colors.textMuted} />
      </View>

      <View style={[styles.footer, { borderTopColor: colors.border }]}>
        <View style={styles.badges}>
          <RoleBadge role={user.role} />
          <UserStatusBadge status={user.status} />
          <Text style={[styles.dateText, { color: colors.textMuted }]}>
            {formatShortDate(user.createdAt)}
          </Text>
        </View>

        <View style={styles.actions}>
          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              onEdit(user);
            }}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`Edit ${user.name}`}
            style={({ pressed }) => [
              styles.actionBtn,
              {
                backgroundColor: colors.surfaceMuted,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Pencil size={14} color={colors.textSecondary} />
          </Pressable>

          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              onDelete(user);
            }}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`Delete ${user.name}`}
            style={({ pressed }) => [
              styles.actionBtn,
              {
                backgroundColor: colors.dangerBg,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Trash2 size={14} color={colors.danger} />
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  identity: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  textCol: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  email: {
    fontSize: 13,
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  phoneText: {
    fontSize: 11,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    gap: 8,
  },
  badges: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  dateText: {
    fontSize: 11,
    marginLeft: 2,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionBtn: {
    width: 32,
    height: 32,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
