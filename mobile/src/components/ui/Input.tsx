import { ComponentRef, forwardRef, ReactNode, useState } from 'react';
import {
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { useAppTheme } from '@/components/common/ThemeProvider';
import { radius } from '@/theme/tokens';

export interface InputProps extends TextInputProps {
  label?: string;
  required?: boolean;
  error?: string;
  helperText?: string;
  leftAdornment?: ReactNode;
  rightAdornment?: ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
}

export const Input = forwardRef<ComponentRef<typeof TextInput>, InputProps>(
  (
    {
      label,
      required = false,
      error,
      helperText,
      leftAdornment,
      rightAdornment,
      containerStyle,
      style,
      onFocus,
      onBlur,
      editable = true,
      ...props
    },
    ref,
  ) => {
    const { colors } = useAppTheme();
    const [focused, setFocused] = useState(false);

    const borderColor = error
      ? colors.danger
      : focused
        ? colors.accent
        : colors.borderStrong;

    return (
      <View style={containerStyle}>
        {label ? (
          <Text style={[styles.label, { color: colors.textSecondary }]}>
            {label}
            {required ? <Text style={{ color: colors.danger }}> *</Text> : null}
          </Text>
        ) : null}

        <View
          style={[
            styles.inputShell,
            {
              backgroundColor: editable ? colors.surface : colors.surfaceMuted,
              borderColor,
              opacity: editable ? 1 : 0.65,
            },
          ]}
        >
          {leftAdornment ? <View style={styles.adornment}>{leftAdornment}</View> : null}

          <TextInput
            ref={ref}
            editable={editable}
            placeholderTextColor={colors.textMuted}
            onFocus={(e) => {
              setFocused(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              onBlur?.(e);
            }}
            style={[styles.input, { color: colors.text }, style]}
            {...props}
          />

          {rightAdornment ? (
            <View style={styles.adornment}>{rightAdornment}</View>
          ) : null}
        </View>

        {error ? (
          <Text style={[styles.errorText, { color: colors.danger }]}>{error}</Text>
        ) : helperText ? (
          <Text style={[styles.helperText, { color: colors.textMuted }]}>
            {helperText}
          </Text>
        ) : null}
      </View>
    );
  },
);

Input.displayName = 'Input';

const styles = StyleSheet.create({
  label: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
  },
  inputShell: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    gap: 8,
  },
  adornment: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 10,
  },
  errorText: {
    marginTop: 5,
    fontSize: 12,
    fontWeight: '500',
  },
  helperText: {
    marginTop: 5,
    fontSize: 12,
  },
});
