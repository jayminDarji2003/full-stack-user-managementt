import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '@/components/common/ThemeProvider';
import { radius } from '@/theme/tokens';

interface SlowRequestNoticeProps {
  isLoading: boolean;
  delayMs?: number;
}

function SlowRequestBanner({ delayMs }: { delayMs: number }) {
  const { colors } = useAppTheme();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(true);
    }, delayMs);

    return () => clearTimeout(timer);
  }, [delayMs]);

  if (!visible) return null;

  return (
    <View
      style={[
        styles.banner,
        {
          backgroundColor: colors.surfaceMuted,
          borderColor: colors.border,
        },
      ]}
    >
      <Clock size={14} color={colors.textMuted} />
      <Text style={[styles.text, { color: colors.textMuted }]}>
        Still waiting for the server. Slow Wi-Fi or backend startup may delay results.
      </Text>
    </View>
  );
}

export function SlowRequestNotice({
  isLoading,
  delayMs = 3000,
}: SlowRequestNoticeProps) {
  if (!isLoading) return null;
  return <SlowRequestBanner delayMs={delayMs} />;
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  text: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
  },
});
