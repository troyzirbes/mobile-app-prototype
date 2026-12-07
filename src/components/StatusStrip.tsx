import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ENERGY_LIKE, ENERGY_NOTE, maxEnergy, nextRegenLabel } from '../store/energy';
import { useAppStore } from '../store/useAppStore';
import { fonts, spacing } from '../theme';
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
  // Tap the charisma count for one line on what it is.
  const [explain, setExplain] = useState(false);

  return (
    <>
      <View style={styles.strip}>
        <View style={styles.side}>
          <View style={[styles.dot, isIncognito ? styles.dotHidden : null]} />
          <Text style={type.label} numberOfLines={1}>
            {isIncognito ? `${userName} · Invisible` : userName}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${energyTokens} of ${cap} charisma. ${regen}. What is charisma?`}
          accessibilityState={{ expanded: explain }}
          onPress={() => setExplain(!explain)}
          hitSlop={8}
          style={styles.side}
        >
          <Text style={styles.spark}>✦</Text>
          <Text style={[type.label, styles.energy]} numberOfLines={1}>
            {energyTokens}/{cap} Charisma
          </Text>
          <Text style={type.label} numberOfLines={1}>
            · {regen}
          </Text>
          <Text style={[type.label, styles.what]}>{explain ? '✕' : '?'}</Text>
        </Pressable>
      </View>
      {explain ? (
        <View style={styles.explain}>
          <Text style={styles.explainText}>
            Charisma is what your attention costs. A like is {ENERGY_LIKE}, an intro note is {ENERGY_NOTE}; liking
            someone back and skipping are free. You hold up to {cap}, and 1 comes back every 30 minutes.
          </Text>
        </View>
      ) : null}
    </>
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
  what: {
    color: colors.sapphire,
    marginLeft: 2,
  },
  explain: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.bar,
    borderBottomWidth: 1,
    borderBottomColor: colors.hairline,
  },
  explainText: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19,
    color: colors.ink,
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
