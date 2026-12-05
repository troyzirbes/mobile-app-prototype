import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { fonts, radii, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';

type Props = {
  name: string | null;
  onClose: () => void;
  onConfirm: (reason: string) => void;
};

const reasons = ['Fake or misleading profile', 'Rude or unsafe', 'Spam or a scam', 'Something else'];

// Report & Block: say why, then remove them. In this demo nothing leaves the device.
export function ReportModal({ name, onClose, onConfirm }: Props) {
  const { type } = useTheme();
  const styles = useStyles();
  const [reason, setReason] = useState<string | null>(null);
  if (!name) {
    return null;
  }
  const close = () => {
    setReason(null);
    onClose();
  };
  return (
    <Modal visible transparent animationType="fade" onRequestClose={close}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <Text style={type.heading}>Report and block {name}?</Text>
          <Text style={type.bodySoft}>Tell the app team why. {name} is removed for good and won't know.</Text>
          <View style={styles.list}>
            {reasons.map((item) => {
              const on = item === reason;
              return (
                <Pressable
                  key={item}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  onPress={() => setReason(item)}
                  style={[styles.option, on ? styles.optionOn : null]}
                >
                  <View style={[styles.radio, on ? styles.radioOn : null]} />
                  <Text style={styles.optionText}>{item}</Text>
                </Pressable>
              );
            })}
          </View>
          <View style={styles.row}>
            <Pressable accessibilityRole="button" onPress={close} style={styles.secondary}>
              <Text style={styles.secondaryText}>Cancel</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: reason === null }}
              onPress={() => {
                if (reason) {
                  onConfirm(reason);
                  setReason(null);
                }
              }}
              style={[styles.primary, reason === null ? styles.disabled : null]}
            >
              <Text style={styles.primaryText}>Report &amp; block</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const useStyles = makeStyles(({ colors }) =>
  StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.scrim,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.parchment,
    borderTopWidth: 2,
    borderTopColor: colors.gold,
    padding: spacing.lg,
    gap: spacing.md,
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
  },
  list: {
    gap: spacing.sm,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.button,
    padding: spacing.md,
  },
  optionOn: {
    borderColor: colors.emberDeep,
  },
  radio: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: colors.inkSoft,
  },
  radioOn: {
    borderColor: colors.emberDeep,
    backgroundColor: colors.emberDeep,
  },
  optionText: {
    fontFamily: fonts.bodyMedium,
    color: colors.ink,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  secondary: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radii.button,
    borderWidth: 1,
    borderColor: colors.border,
  },
  secondaryText: {
    fontFamily: fonts.bodyBold,
    color: colors.ink,
  },
  primary: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radii.button,
    backgroundColor: colors.emberDeep,
  },
  disabled: {
    opacity: 0.4,
  },
  primaryText: {
    fontFamily: fonts.bodyBold,
    color: colors.onAccent,
  },
  }),
);
