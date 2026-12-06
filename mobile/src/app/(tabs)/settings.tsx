import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Monitor, Moon, RefreshCw, RotateCcw, Server, Sun } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  getApiBaseUrl,
  getCustomApiBaseUrlOverride,
  getEnvApiBaseUrl,
  getHealthEndpointUrl,
  setCustomApiBaseUrl,
} from '@/api/endpoints';
import { ThemePreference, useAppTheme } from '@/components/common/ThemeProvider';
import { useToast } from '@/components/common/ToastProvider';
import { OfflineBanner } from '@/components/layout/OfflineBanner';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useHealthQuery } from '@/features/users/hooks/useUsersQueries';
import { radius } from '@/theme/tokens';

export default function SettingsScreen() {
  const { colors, preference, setPreference } = useAppTheme();
  const toast = useToast();
  const queryClient = useQueryClient();
  const healthQuery = useHealthQuery();

  const [urlInput, setUrlInput] = useState(
    () => getCustomApiBaseUrlOverride() ?? getApiBaseUrl(),
  );
  const [urlError, setUrlError] = useState<string | undefined>(undefined);
  const [isSavingUrl, setIsSavingUrl] = useState(false);

  const themeOptions: {
    key: ThemePreference;
    label: string;
    icon: typeof Sun;
  }[] = [
    { key: 'light', label: 'Light', icon: Sun },
    { key: 'dark', label: 'Dark', icon: Moon },
    { key: 'system', label: 'System', icon: Monitor },
  ];

  const handleSaveApiUrl = async () => {
    const trimmed = urlInput.trim();
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        setUrlError('URL must start with http:// or https://');
        return;
      }
    } catch {
      setUrlError('Enter a valid URL (e.g. http://192.168.1.10:5000/api/v1)');
      return;
    }

    setUrlError(undefined);
    setIsSavingUrl(true);
    try {
      const nextUrl = await setCustomApiBaseUrl(trimmed);
      setUrlInput(nextUrl);
      await queryClient.invalidateQueries();
      toast.success('API URL updated. Reconnecting...');
    } finally {
      setIsSavingUrl(false);
    }
  };

  const handleResetApiUrl = async () => {
    setUrlError(undefined);
    setIsSavingUrl(true);
    try {
      const envUrl = await setCustomApiBaseUrl(null);
      setUrlInput(envUrl);
      await queryClient.invalidateQueries();
      toast.info('Reset to automatic Expo LAN / env URL.');
    } finally {
      setIsSavingUrl(false);
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Settings" subtitle="Appearance & Diagnostics" />
      <OfflineBanner />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Card>
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            Appearance
          </Text>
          <Text style={[styles.cardDesc, { color: colors.textMuted }]}>
            Choose your preferred mobile theme. Saved locally on your device.
          </Text>

          <View style={styles.themeGrid}>
            {themeOptions.map((item) => {
              const Icon = item.icon;
              const selected = preference === item.key;
              return (
                <Pressable
                  key={item.key}
                  onPress={() => setPreference(item.key)}
                  style={[
                    styles.themeOption,
                    {
                      backgroundColor: selected
                        ? colors.accentSoft
                        : colors.surfaceMuted,
                      borderColor: selected ? colors.accent : colors.border,
                    },
                  ]}
                >
                  <Icon
                    size={16}
                    color={selected ? colors.accent : colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.themeLabel,
                      {
                        color: selected ? colors.accent : colors.textSecondary,
                      },
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Card>

        <Card>
          <View style={styles.diagHeader}>
            <View style={styles.diagTitleRow}>
              <Server size={16} color={colors.textSecondary} />
              <Text style={[styles.cardTitle, { color: colors.text }]}>
                Backend Diagnostics
              </Text>
            </View>
            <Button
              label="Check"
              variant="outline"
              size="sm"
              onPress={() => void healthQuery.refetch()}
              isLoading={healthQuery.isFetching}
              leftIcon={<RefreshCw size={13} color={colors.text} />}
            />
          </View>

          <View style={styles.diagList}>
            <View style={[styles.diagRow, { borderBottomColor: colors.border }]}>
              <Text style={[styles.diagKey, { color: colors.textMuted }]}>
                Active API URL
              </Text>
              <Text style={[styles.diagMono, { color: colors.text }]}>
                {getApiBaseUrl()}
              </Text>
            </View>

            <View style={[styles.diagRow, { borderBottomColor: colors.border }]}>
              <Text style={[styles.diagKey, { color: colors.textMuted }]}>
                Health Endpoint
              </Text>
              <Text style={[styles.diagMono, { color: colors.text }]}>
                {getHealthEndpointUrl()}
              </Text>
            </View>

            <View style={[styles.diagRow, { borderBottomColor: colors.border }]}>
              <Text style={[styles.diagKey, { color: colors.textMuted }]}>
                API Status
              </Text>
              {healthQuery.isError || !healthQuery.data ? (
                <Badge label="Unreachable" variant="danger" />
              ) : (
                <Badge label={healthQuery.data.status} variant="success" />
              )}
            </View>

            <View style={styles.diagRowLast}>
              <Text style={[styles.diagKey, { color: colors.textMuted }]}>
                MongoDB Status
              </Text>
              {healthQuery.isError || !healthQuery.data ? (
                <Badge label="Unknown" variant="neutral" />
              ) : (
                <Badge
                  label={healthQuery.data.database}
                  variant={
                    healthQuery.data.database === 'connected'
                      ? 'success'
                      : 'warning'
                  }
                />
              )}
            </View>
          </View>
        </Card>

        <Card>
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            Server URL Override (Physical Device)
          </Text>
          <Text style={[styles.cardDesc, { color: colors.textMuted }]}>
            Default auto-resolved URL: {getEnvApiBaseUrl()}. Override here if your phone uses a custom LAN IP or tunnel URL.
          </Text>

          <View style={styles.urlForm}>
            <Input
              label="API Base URL"
              value={urlInput}
              onChangeText={setUrlInput}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              placeholder="http://192.168.1.10:5000/api/v1"
              error={urlError}
            />

            <View style={styles.urlActions}>
              <Button
                label="Reset Auto"
                variant="outline"
                size="sm"
                onPress={() => void handleResetApiUrl()}
                disabled={isSavingUrl}
                leftIcon={<RotateCcw size={13} color={colors.text} />}
                style={styles.flexBtn}
              />
              <Button
                label="Save URL"
                variant="primary"
                size="sm"
                onPress={() => void handleSaveApiUrl()}
                isLoading={isSavingUrl}
                style={styles.flexBtn}
              />
            </View>
          </View>
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: 16,
    gap: 16,
    paddingBottom: 32,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  cardDesc: {
    marginTop: 4,
    fontSize: 12,
    lineHeight: 17,
  },
  themeGrid: {
    marginTop: 14,
    flexDirection: 'row',
    gap: 8,
  },
  themeOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingVertical: 11,
  },
  themeLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  diagHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  diagTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  diagList: {
    marginTop: 4,
  },
  diagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 11,
    borderBottomWidth: 1,
  },
  diagRowLast: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingTop: 11,
  },
  diagKey: {
    fontSize: 12,
    fontWeight: '500',
  },
  diagMono: {
    flex: 1,
    textAlign: 'right',
    fontSize: 12,
    fontWeight: '600',
  },
  urlForm: {
    marginTop: 14,
    gap: 12,
  },
  urlActions: {
    flexDirection: 'row',
    gap: 10,
  },
  flexBtn: {
    flex: 1,
  },
});
