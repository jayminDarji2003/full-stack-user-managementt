import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import * as Haptics from 'expo-haptics';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react-native';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from './ThemeProvider';

type ToastVariant = 'success' | 'error' | 'info';

interface ToastState {
  id: number;
  message: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  showToast: (message: string, variant?: ToastVariant) => void;
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

function triggerHaptic(variant: ToastVariant): void {
  if (Platform.OS === 'web') return;
  if (variant === 'success') {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } else if (variant === 'error') {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  } else {
    void Haptics.selectionAsync();
  }
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<ToastState | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearExistingTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => clearExistingTimer, [clearExistingTimer]);

  const showToast = useCallback(
    (message: string, variant: ToastVariant = 'info') => {
      clearExistingTimer();
      triggerHaptic(variant);

      const id = Date.now();
      setToast({ id, message, variant });

      timerRef.current = setTimeout(() => {
        setToast((current) => (current?.id === id ? null : current));
      }, 3400);
    },
    [clearExistingTimer],
  );

  const value = useMemo<ToastContextValue>(
    () => ({
      showToast,
      success: (message) => showToast(message, 'success'),
      error: (message) => showToast(message, 'error'),
      info: (message) => showToast(message, 'info'),
    }),
    [showToast],
  );

  const badgeColors =
    toast?.variant === 'success'
      ? {
          bg: colors.surfaceElevated,
          border: colors.successBorder,
          icon: colors.success,
        }
      : toast?.variant === 'error'
        ? {
            bg: colors.surfaceElevated,
            border: colors.dangerBorder,
            icon: colors.danger,
          }
        : {
            bg: colors.surfaceElevated,
            border: colors.borderStrong,
            icon: colors.accent,
          };

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast ? (
        <View
          pointerEvents="box-none"
          style={[styles.overlay, { top: Math.max(insets.top + 8, 16) }]}
        >
          <Animated.View
            key={toast.id}
            entering={FadeInUp.duration(180)}
            exiting={FadeOutUp.duration(150)}
            style={[
              styles.toastCard,
              {
                backgroundColor: badgeColors.bg,
                borderColor: badgeColors.border,
              },
            ]}
          >
            {toast.variant === 'success' ? (
              <CheckCircle2 size={18} color={badgeColors.icon} />
            ) : toast.variant === 'error' ? (
              <AlertCircle size={18} color={badgeColors.icon} />
            ) : (
              <Info size={18} color={badgeColors.icon} />
            )}

            <Text style={[styles.toastText, { color: colors.text }]} numberOfLines={3}>
              {toast.message}
            </Text>

            <Pressable
              onPress={() => {
                clearExistingTimer();
                setToast(null);
              }}
              hitSlop={8}
              accessibilityLabel="Dismiss notification"
            >
              <X size={16} color={colors.textMuted} />
            </Pressable>
          </Animated.View>
        </View>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 9999,
    alignItems: 'center',
  },
  toastCard: {
    width: '100%',
    maxWidth: 480,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 14,
    elevation: 6,
  },
  toastText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
  },
});
