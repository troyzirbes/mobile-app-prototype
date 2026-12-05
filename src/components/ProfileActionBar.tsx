import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ENERGY_LIKE, ENERGY_NOTE, maxEnergy, nextRegenLabel } from '../store/energy';
import { useAppStore } from '../store/useAppStore';
import { fonts, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';
import { InfoBubble } from './InfoBubble';
import { NavIcon, type NavIconName } from './NavIcon';

type Props = {
  firstName: string;
  onHome: () => void;
  onLike: () => void;
  onIntro: () => void;
  onSkip: () => void;
  onReport: () => void;
};

type Action = {
  icon: NavIconName;
  label: string;
  cost: number | null;
  hint: string;
  onPress: () => void;
};

// Wireframe 8x: your charisma, then five diamond actions with their cost underneath.
export function ProfileActionBar({ firstName, onHome, onLike, onIntro, onSkip, onReport }: Props) {
  const { colors, type } = useTheme();
  const styles = useStyles();
  const charisma = useAppStore((state) => state.energyTokens);
  const isPaidMember = useAppStore((state) => state.isPaidMember);
  const lastRegenTimestamp = useAppStore((state) => state.lastRegenTimestamp);
  const [infoOpen, setInfoOpen] = useState(false);
  const regen = nextRegenLabel(charisma, lastRegenTimestamp, Date.now(), isPaidMember);

  const actions: Action[] = [
    { icon: 'Home', label: 'Home', cost: null, hint: 'Back to Home', onPress: onHome },
    { icon: 'Like', label: 'Like', cost: ENERGY_LIKE, hint: `Let ${firstName} know you're interested`, onPress: onLike },
    { icon: 'Intro', label: 'Intro', cost: ENERGY_NOTE, hint: `Send ${firstName} a short note`, onPress: onIntro },
    { icon: 'Skip', label: 'Skip', cost: 0, hint: 'Hide for 30 days, maybe another mood', onPress: onSkip },
    { icon: 'Block', label: 'Report', cost: null, hint: 'Report and block', onPress: onReport },
  ];

  return (
    <View style={styles.wrap}>
      <View style={styles.charismaRow}>
        <View style={styles.pill} accessibilityLabel={`${charisma} of ${maxEnergy(isPaidMember)} charisma`}>
          <Text style={styles.spark}>✦</Text>
          <Text style={styles.count}>
            {charisma}/{maxEnergy(isPaidMember)}
          </Text>
          <Text style={[type.label, styles.gold]}>Charisma</Text>
        </View>
        <Text style={[type.label, styles.regen]} numberOfLines={1}>
          {regen}
        </Text>
        <InfoBubble open={infoOpen} onPress={() => setInfoOpen(!infoOpen)} />
      </View>
      {infoOpen ? (
        <Text style={styles.info}>
          A like costs {ENERGY_LIKE} and an intro note costs {ENERGY_NOTE}. Skipping is free and hides {firstName} for 30 days.
          Report &amp; Block tells the app team why and removes {firstName} from this device.
        </Text>
      ) : null}
      <View style={styles.bar}>
        {actions.map((action) => {
          const short = action.cost !== null && action.cost > charisma;
          return (
            <Pressable
              key={action.label}
              accessibilityRole="button"
              accessibilityLabel={`${action.label}${action.cost !== null ? `, costs ${action.cost} charisma` : ''}. ${action.hint}`}
              accessibilityState={{ disabled: short }}
              onPress={action.onPress}
              style={({ pressed }) => [styles.item, pressed ? styles.pressed : null]}
            >
              <View style={[styles.diamond, action.icon === 'Like' ? styles.diamondLike : null, short ? styles.short : null]}>
                <View style={styles.unrotate}>
                  <NavIcon
                    name={action.icon}
                    selected={false}
                    size={22}
                    tint={action.icon === 'Block' ? colors.emberDeep : action.icon === 'Like' ? colors.sapphireDeep : undefined}
                  />
                </View>
              </View>
              {action.cost !== null ? (
                <View style={[styles.badge, short ? styles.badgeShort : null]}>
                  <Text style={[styles.badgeText, short ? styles.badgeTextShort : null]}>{action.cost}</Text>
                </View>
              ) : (
                <View style={styles.badgeSpace} />
              )}
              <Text style={styles.label}>{action.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const DIAMOND = 40;

const useStyles = makeStyles(({ colors, type }) =>
  StyleSheet.create({
  wrap: {
    backgroundColor: colors.parchment,
    borderTopWidth: 1,
    borderTopColor: colors.hairline,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  charismaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.gold,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: 2,
    backgroundColor: colors.sky,
  },
  spark: {
    color: colors.gold,
    fontSize: 13,
  },
  count: {
    fontFamily: fonts.display,
    fontSize: 20,
    color: colors.ink,
  },
  gold: {
    color: colors.gold,
  },
  regen: {
    flex: 1,
  },
  info: {
    ...type.bodySoft,
    fontSize: 13,
    lineHeight: 19,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  bar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: spacing.md,
    paddingHorizontal: spacing.sm,
  },
  item: {
    alignItems: 'center',
    minWidth: 56,
  },
  pressed: {
    opacity: 0.7,
  },
  diamond: {
    width: DIAMOND,
    height: DIAMOND,
    borderWidth: 1.5,
    borderColor: colors.gold,
    backgroundColor: colors.parchment,
    transform: [{ rotate: '45deg' }],
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  diamondLike: {
    borderColor: colors.sapphire,
    backgroundColor: colors.sky,
  },
  short: {
    opacity: 0.4,
  },
  unrotate: {
    transform: [{ rotate: '-45deg' }],
  },
  badge: {
    marginTop: -2,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.gold,
    backgroundColor: colors.parchment,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeShort: {
    borderColor: colors.emberDeep,
  },
  badgeSpace: {
    height: 18,
  },
  badgeText: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.ink,
  },
  badgeTextShort: {
    color: colors.emberDeep,
  },
  label: {
    fontFamily: fonts.mono,
    fontSize: 9,
    textTransform: 'uppercase',
    color: colors.inkSoft,
    marginTop: 2,
  },
  }),
);
