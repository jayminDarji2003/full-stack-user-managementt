import { AlertTriangle, WifiOff } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '@/components/common/ThemeProvider';
import { useHealthQuery } from '@/features/users/hooks/useUsersQueries';
import { useMobileQueryLifecycle } from '@/hooks/useOnlineManager';
import { radius } from '@/theme/tokens';

export function OfflineBanner() {
  const { colors } = useAppTheme();
  const { isOnline } = useMobileQueryLifecycle();
  const { data: health, isError: isHealthError, refetch } = useHealthQuery();

  const isDbDisconnected = Boolean(health && health.database !== 'connected');

  if (!isOnline) {
    return (
      <View
        style={[
          styles.banner,
          {
            backgroundColor: colors.dangerBg,
            borderColor: colors.dangerBorder,
          },
        ]}
      >
        <WifiOff size={15} color={colors.danger} />
        <Text style={[styles.text, { color: colors.danger }]}>
          Device is offline. Waiting for internet / Wi-Fi connection.
        </Text>
      </View>
    );
  }

  if (!isHealthError && !isDbDisconnected) {
    return null;
  }

  return (
    <View
      style={[
        styles.banner,
        {
          backgroundColor: colors.warningBg,
          borderColor: colors.warningBorder,
        },
      ]}
    >
      <AlertTriangle size={15} color={colors.warning} />
      <Text style={[styles.text, { color: colors.text }]}>
        {isHealthError
          ? 'Backend unreachable. Ensure port 5000 is open and check Settings.'
          : `API online, but MongoDB is "${health?.database}".`}
      </Text>
      <Pressable
        onPress={() => void refetch()}
        style={[styles.retryBtn, { borderColor: colors.warningBorder }]}
      >
        <Text style={[styles.retryText, { color: colors.warning }]}>Retry</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  text: {
    flex: 1,
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
  },
  retryBtn: {
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  retryText: {
    fontSize: 11,
    fontWeight: '700',
  },
});
