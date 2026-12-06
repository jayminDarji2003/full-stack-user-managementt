import { StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '@/components/common/ThemeProvider';
import { getUserInitials } from '@/features/users/utils/userFormatters';

interface UserAvatarProps {
  name: string;
  size?: 'sm' | 'md' | 'lg';
}

export function UserAvatar({ name, size = 'md' }: UserAvatarProps) {
  const { colors } = useAppTheme();

  const dimensions = size === 'sm' ? 36 : size === 'lg' ? 56 : 42;
  const fontSize = size === 'sm' ? 12 : size === 'lg' ? 18 : 14;

  return (
    <View
      style={[
        styles.avatar,
        {
          width: dimensions,
          height: dimensions,
          borderRadius: dimensions / 2,
          backgroundColor: colors.accentSoft,
          borderColor: colors.border,
        },
      ]}
    >
      <Text style={[styles.initials, { color: colors.accent, fontSize }]}>
        {getUserInitials(name)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  initials: {
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
