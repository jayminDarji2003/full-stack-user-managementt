import { ReactNode } from 'react';
import { AlertCircle, RefreshCw, WifiOff } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '@/components/common/ThemeProvider';
import { Button } from '@/components/ui/Button';
import { ApiClientError } from '@/types/api';
import { radius } from '@/theme/tokens';

interface ErrorStateProps {
  title?: string;
  error?: unknown;
  onRetry?: () => void;
  isRetrying?: boolean;
  action?: ReactNode;
}

export function ErrorState({
  title,
  error,
  onRetry,
  isRetrying = false,
  action,
}: ErrorStateProps) {
  const { colors } = useAppTheme();
  const apiError = error instanceof ApiClientError ? error : null;
  const isNetwork =
    apiError?.kind === 'NETWORK_ERROR' || apiError?.kind === 'TIMEOUT_ERROR';

  const resolvedTitle =
    title ?? (isNetwork ? 'Connection interrupted' : 'Unable to load data');
  const resolvedMessage =
    apiError?.message ??
    (error instanceof Error
      ? error.message
      : 'Something went wrong while communicating with the server.');

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.dangerBg,
          borderColor: colors.dangerBorder,
        },
      ]}
    >
      <View
        style={[
          styles.iconBox,
          {
            backgroundColor: colors.surface,
            borderColor: colors.dangerBorder,
          },
        ]}
      >
        {isNetwork ? (
          <WifiOff size={20} color={colors.danger} />
        ) : (
          <AlertCircle size={20} color={colors.danger} />
        )}
      </View>

      <Text style={[styles.title, { color: colors.text }]}>{resolvedTitle}</Text>
      <Text style={[styles.message, { color: colors.textSecondary }]}>
        {resolvedMessage}
      </Text>

      <View style={styles.actions}>
        {onRetry ? (
          <Button
            label="Try Again"
            variant="outline"
            size="sm"
            onPress={onRetry}
            isLoading={isRetrying}
            leftIcon={<RefreshCw size={14} color={colors.text} />}
          />
        ) : null}
        {action}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: radius.lg,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingVertical: 24,
    alignItems: 'center',
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    marginTop: 12,
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  message: {
    marginTop: 6,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    maxWidth: 300,
  },
  actions: {
    marginTop: 16,
    flexDirection: 'row',
    gap: 10,
  },
});
