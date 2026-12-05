import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { fonts, radii, spacing } from '../theme';
import { makeStyles } from '../useTheme';

const SEQUENCE = ['Palm', 'Two fingers', 'Wave'] as const;
const LIMIT_SECONDS = 60;

type Props = {
  profileName: string | null;
  onClose: () => void;
  onPass: () => void;
};

export function ChallengeModal({ profileName, onClose, onPass }: Props) {
  const styles = useStyles();
  const [index, setIndex] = useState(0);
  const [seconds, setSeconds] = useState(LIMIT_SECONDS);
  const [miss, setMiss] = useState(false);

  useEffect(() => {
    if (!profileName) {
      return;
    }
    setIndex(0);
    setSeconds(LIMIT_SECONDS);
    setMiss(false);
  }, [profileName]);

  useEffect(() => {
    if (!profileName || seconds <= 0) {
      return;
    }
    const timer = setTimeout(() => setSeconds((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [profileName, seconds]);

  if (!profileName) {
    return null;
  }

  const expired = seconds <= 0;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <Text style={styles.kicker}>Challenge authenticity</Text>
          <Text style={styles.title}>{profileName}</Text>
          <Text style={styles.body}>
            Tap {SEQUENCE.join(', then ')}. You have {seconds}s. This uses today’s challenge.
          </Text>
          <View style={styles.row}>
            {SEQUENCE.map((label) => (
              <Pressable
                key={label}
                accessibilityRole="button"
                accessibilityLabel={label}
                disabled={expired}
                onPress={() => {
                  if (label !== SEQUENCE[index]) {
                    setIndex(0);
                    setMiss(true);
                    return;
                  }
                  const next = index + 1;
                  setMiss(false);
                  if (next >= SEQUENCE.length) {
                    onPass();
                    onClose();
                    return;
                  }
                  setIndex(next);
                }}
                style={styles.gesture}
              >
                <Text style={styles.gestureText}>{label}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.hint}>
            {expired ? 'Time is up. The 24-hour limit still applies.' : miss ? 'Sequence reset.' : `Next: ${SEQUENCE[index]}`}
          </Text>
          <Pressable accessibilityRole="button" onPress={onClose} style={styles.close}>
            <Text style={styles.closeText}>Close</Text>
          </Pressable>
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
    backgroundColor: colors.card,
    borderTopLeftRadius: radii.card,
    borderTopRightRadius: radii.card,
    padding: spacing.lg,
    gap: spacing.md,
  },
  kicker: {
    fontFamily: fonts.bodyBold,
    color: colors.muted,
  },
  title: {
    fontFamily: fonts.display,
    color: colors.ink,
    fontSize: 24,
  },
  body: {
    fontFamily: fonts.body,
    color: colors.ink,
    lineHeight: 21,
  },
  row: {
    gap: spacing.sm,
  },
  gesture: {
    backgroundColor: colors.inverse,
    borderRadius: radii.button,
    padding: spacing.md,
    alignItems: 'center',
  },
  gestureText: {
    fontFamily: fonts.bodyBold,
    color: colors.onInverse,
  },
  hint: {
    fontFamily: fonts.bodyBold,
    color: colors.coralDeep,
  },
  close: {
    alignItems: 'center',
    padding: spacing.md,
  },
  closeText: {
    fontFamily: fonts.bodyBold,
    color: colors.muted,
  },
  }),
);
