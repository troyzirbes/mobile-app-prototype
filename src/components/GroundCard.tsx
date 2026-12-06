import { Pressable, StyleSheet, Text, View } from 'react-native';
import { hobbyLabel, type GroundMatch } from '../store/matching';
import { radii, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';
import { Avatar } from './Avatar';

type Props = {
  match: GroundMatch;
  // The picked hobbies, in pick order, so dots use the same colors as the chips.
  picked: string[];
  hidden: boolean;
  onOpen: () => void;
};

function listOf(items: string[]): string {
  if (items.length <= 1) {
    return items.join('');
  }
  return `${items.slice(0, -1).join(', ')} & ${items[items.length - 1]}`;
}

// One person in the Common Ground feed. A matching plan gets the gold callout;
// without one, a quiet line of shared hobbies, so plans stand out.
export function GroundCard({ match, picked, hidden, onOpen }: Props) {
  const { colors } = useTheme();
  const styles = useStyles();
  const { profile, shared, hasPlan, isLive } = match;
  const slotColors = [colors.slot1, colors.slot2, colors.slot3];
  const first = profile.name.split(' ')[0] ?? profile.name;
  const sharedLine = shared.length > 0 ? `Into ${listOf(shared)}` : `Into ${listOf(profile.interests.slice(0, 3))}`;
  const label = [
    `${first}, ${profile.age}`,
    picked.length > 0 ? `Shares ${shared.length} of ${picked.length}: ${shared.map(hobbyLabel).join(', ')}` : null,
    hasPlan ? `Plan: ${profile.bounty}` : sharedLine,
    isLive && profile.vibe ? `Now: ${profile.vibe}` : null,
  ]
    .filter(Boolean)
    .join('. ');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint="Opens their profile"
      onPress={onOpen}
      style={({ pressed }) => [styles.card, pressed ? styles.pressed : null]}
    >
      <View style={styles.inner}>
        <Avatar name={profile.name} profileId={profile.id} color={profile.photos[0] ?? colors.pass} hidden={hidden} size={64} />
        <View style={styles.body}>
          <View style={styles.top}>
            <Text style={styles.name}>{`${first}, ${profile.age}`}</Text>
            {picked.length > 0 ? (
              <View style={styles.score}>
                <Text style={styles.match}>{`${shared.length}/${picked.length}`}</Text>
                {picked.map((hobby, slot) =>
                  shared.includes(hobby) ? <View key={hobby} style={[styles.dot, { backgroundColor: slotColors[slot] }]} /> : null,
                )}
              </View>
            ) : null}
          </View>
          {hasPlan ? (
            <View style={styles.plan}>
              <Text style={styles.planText}>{`“${profile.bounty}”`}</Text>
            </View>
          ) : (
            <Text style={styles.shared}>{sharedLine}</Text>
          )}
          {isLive && profile.vibe ? (
            <View style={styles.live}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>{profile.vibe}</Text>
            </View>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const useStyles = makeStyles(({ colors, type, shadow }) =>
  StyleSheet.create({
    card: {
      ...shadow,
      backgroundColor: colors.parchment,
      borderWidth: 1.5,
      borderColor: colors.gold,
      borderRadius: radii.card,
      padding: 3,
    },
    pressed: {
      opacity: 0.85,
    },
    inner: {
      flexDirection: 'row',
      gap: spacing.md,
      borderWidth: 0.75,
      borderColor: colors.gold,
      padding: spacing.md,
    },
    body: {
      flex: 1,
      gap: spacing.sm,
    },
    top: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      columnGap: spacing.sm,
      rowGap: 2,
    },
    name: {
      ...type.heading,
      flexShrink: 1,
    },
    score: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    match: {
      ...type.label,
      color: colors.ink,
      marginRight: 2,
    },
    dot: {
      width: 10,
      height: 10,
      borderRadius: 5,
    },
    plan: {
      backgroundColor: colors.goldLight,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderLeftWidth: 3,
      borderLeftColor: colors.goldCore,
    },
    planText: {
      ...type.body,
      fontSize: 14,
      lineHeight: 20,
      color: colors.inverse,
    },
    shared: {
      ...type.bodySoft,
      fontSize: 14,
      lineHeight: 20,
    },
    live: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      maxWidth: '100%',
      gap: 6,
      borderWidth: 1,
      borderColor: colors.verdant,
      borderRadius: 999,
      paddingHorizontal: spacing.sm,
      paddingVertical: 3,
    },
    liveDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: colors.verdant,
    },
    liveText: {
      ...type.body,
      fontSize: 13,
      lineHeight: 18,
      color: colors.verdant,
      flexShrink: 1,
    },
  }),
);
