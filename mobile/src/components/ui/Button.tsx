import { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';
import { useAppTheme } from '@/components/common/ThemeProvider';
import { radius } from '@/theme/tokens';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  disabled?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  style,
  accessibilityLabel,
}: ButtonProps) {
  const { colors } = useAppTheme();
  const isDisabled = disabled || isLoading;

  const palette = {
    primary: {
      bg: colors.primary,
      border: colors.primary,
      text: colors.primaryText,
    },
    secondary: {
      bg: colors.surfaceMuted,
      border: colors.surfaceMuted,
      text: colors.text,
    },
    outline: {
      bg: colors.surface,
      border: colors.borderStrong,
      text: colors.text,
    },
    ghost: {
      bg: 'transparent',
      border: 'transparent',
      text: colors.textSecondary,
    },
    danger: {
      bg: colors.danger,
      border: colors.danger,
      text: '#FFFFFF',
    },
  }[variant];

  const sizeStyles = {
    sm: { height: 34, paddingHorizontal: 12, fontSize: 12 },
    md: { height: 42, paddingHorizontal: 16, fontSize: 14 },
    lg: { height: 48, paddingHorizontal: 20, fontSize: 15 },
  }[size];

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled, busy: isLoading }}
      style={({ pressed }) => [
        styles.base,
        {
          height: sizeStyles.height,
          paddingHorizontal: sizeStyles.paddingHorizontal,
          backgroundColor: palette.bg,
          borderColor: palette.border,
          opacity: isDisabled ? 0.5 : pressed ? 0.82 : 1,
        },
        style,
      ]}
    >
      {isLoading ? (
        <ActivityIndicator size="small" color={palette.text} />
      ) : (
        leftIcon
      )}
      <Text
        style={[
          styles.label,
          { color: palette.text, fontSize: sizeStyles.fontSize },
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
      {!isLoading ? rightIcon : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  label: {
    fontWeight: '600',
    letterSpacing: -0.1,
  },
});
