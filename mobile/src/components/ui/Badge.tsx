import { ReactNode } from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useAppTheme } from '@/components/common/ThemeProvider';
import { radius } from '@/theme/tokens';

export type BadgeVariant = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  dotColor?: string;
  icon?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function Badge({
  label,
  variant = 'neutral',
  dotColor,
  icon,
  style,
}: BadgeProps) {
  const { colors } = useAppTheme();

  const palette = {
    neutral: {
      bg: colors.surfaceMuted,
      border: colors.border,
      text: colors.textSecondary,
    },
    success: {
      bg: colors.successBg,
      border: colors.successBorder,
      text: colors.success,
    },
    warning: {
      bg: colors.warningBg,
      border: colors.warningBorder,
      text: colors.warning,
    },
    danger: {
      bg: colors.dangerBg,
      border: colors.dangerBorder,
      text: colors.danger,
    },
    info: {
      bg: colors.infoBg,
      border: colors.infoBorder,
      text: colors.info,
    },
  }[variant];

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: palette.bg, borderColor: palette.border },
        style,
      ]}
    >
      {dotColor ? (
        <View style={[styles.dot, { backgroundColor: dotColor }]} />
      ) : null}
      {icon}
      <Text style={[styles.text, { color: palette.text }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: radius.sm,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 99,
  },
  text: {
    fontSize: 11,
    fontWeight: '600',
  },
});
