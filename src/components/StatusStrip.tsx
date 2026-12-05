import { StyleSheet, Text, View } from 'react-native';
import { maxEnergy, nextRegenLabel } from '../store/energy';
import { useAppStore } from '../store/useAppStore';
import { spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';

// The portfolio's top status strip, used here as the player's HUD: who you are, and your charisma.
export function StatusStrip() {
  const { type } = useTheme();
  const styles = useStyles();
  const energyTokens = useAppStore((state) => state.energyTokens);
  const isPaidMember = useAppStore((state) => state.isPaidMember);
  const lastRegenTimestamp = useAppStore((state) => state.lastRegenTimestamp);
  const isIncognito = useAppStore((state) => state.isIncognito);
  const userName = useAppStore((state) => state.userName);
  const cap = maxEnergy(isPaidMember);
  const regen = nextRegenLabel(energyTokens, lastRegenTimestamp, Date.now(), isPaidMember);

  return (
    <View style={styles.strip}>
      <View style={styles.side}>
        <View style={[styles.dot, isIncognito ? styles.dotHidden : null]} />
        <Text style={type.label} numberOfLines={1}>
          {isIncognito ? `${userName} · Invisible` : userName}
        </Text>
      </View>
      <View style={styles.side} accessibilityLabel={`${energyTokens} of ${cap} charisma. ${regen}.`}>
        <Text style={styles.spark}>✦</Text>
        <Text style={[type.label, styles.energy]} numberOfLines={1}>
          {energyTokens}/{cap} Charisma
        </Text>
        <Text style={type.label} numberOfLines={1}>
          · {regen}
        </Text>
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ colors }) =>
  StyleSheet.create({
  strip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    columnGap: spacing.sm,
    rowGap: 2,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.bar,
    borderBottomWidth: 1,
    borderBottomColor: colors.hairline,
  },
  side: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.sapphire,
  },
  dotHidden: {
    backgroundColor: colors.inkSoft,
  },
  spark: {
    color: colors.gold,
    fontSize: 12,
  },
  energy: {
    color: colors.gold,
  },
  }),
);
