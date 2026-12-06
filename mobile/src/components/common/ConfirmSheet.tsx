import { ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '@/components/common/ThemeProvider';
import { BottomSheetModal } from '@/components/ui/BottomSheetModal';
import { Button } from '@/components/ui/Button';
import { radius } from '@/theme/tokens';

interface ConfirmSheetProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  isConfirming?: boolean;
}

export function ConfirmSheet({
  visible,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  isConfirming = false,
}: ConfirmSheetProps) {
  const { colors } = useAppTheme();

  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      title={title}
      preventClose={isConfirming}
    >
      <View style={styles.row}>
        <View
          style={[
            styles.iconBox,
            {
              backgroundColor: colors.dangerBg,
              borderColor: colors.dangerBorder,
            },
          ]}
        >
          <AlertTriangle size={20} color={colors.danger} />
        </View>

        <View style={styles.body}>
          {typeof description === 'string' ? (
            <Text style={[styles.text, { color: colors.textSecondary }]}>
              {description}
            </Text>
          ) : (
            description
          )}
        </View>
      </View>

      <View style={styles.footer}>
        <Button
          label={cancelLabel}
          variant="outline"
          onPress={onClose}
          disabled={isConfirming}
          style={styles.flexBtn}
        />
        <Button
          label={confirmLabel}
          variant="danger"
          onPress={onConfirm}
          isLoading={isConfirming}
          style={styles.flexBtn}
        />
      </View>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
  },
  text: {
    fontSize: 14,
    lineHeight: 20,
  },
  footer: {
    marginTop: 8,
    flexDirection: 'row',
    gap: 10,
  },
  flexBtn: {
    flex: 1,
  },
});
