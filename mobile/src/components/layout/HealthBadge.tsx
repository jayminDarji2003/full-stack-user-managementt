import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '@/components/common/ThemeProvider';
import { useHealthQuery } from '@/features/users/hooks/useUsersQueries';
import { radius } from '@/theme/tokens';

export function HealthBadge() {
  const { colors } = useAppTheme();
  const { data, isLoading, isError, isFetching, refetch } = useHealthQuery();

  const isHealthy = Boolean(data && data.status === 'ok' && data.database === 'connected');
  const isDbIssue = Boolean(data && data.database !== 'connected');

  let bg = colors.surfaceMuted;
  let border = colors.border;
  let textColor = colors.textMuted;
  let dotColor = colors.textMuted;
  let label = 'Checking';

  if (!isLoading) {
    if (isError || !data) {
      bg = colors.dangerBg;
      border = colors.dangerBorder;
      textColor = colors.danger;
      dotColor = colors.danger;
      label = 'API Offline';
    } else if (isDbIssue) {
      bg = colors.warningBg;
      border = colors.warningBorder;
      textColor = colors.warning;
      dotColor = colors.warning;
      label = `DB ${data.database}`;
    } else if (isHealthy) {
      bg = colors.successBg;
      border = colors.successBorder;
      textColor = colors.success;
      dotColor = colors.success;
      label = 'Online';
    }
  }

  return (
    <Pressable
      onPress={() => void refetch()}
      accessibilityRole="button"
      accessibilityLabel={`Backend status: ${label}. Tap to refresh.`}
      style={({ pressed }) => [
        styles.pill,
        {
          backgroundColor: bg,
          borderColor: border,
          opacity: pressed ? 0.78 : 1,
        },
      ]}
    >
      <View style={[styles.dot, { backgroundColor: dotColor }]} />
      <Text style={[styles.label, { color: textColor }]}>{label}</Text>
      {isFetching ? (
        <ActivityIndicator size={10} color={textColor} />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: radius.full,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 99,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
  },
});
