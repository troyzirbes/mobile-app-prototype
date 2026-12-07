import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { SceneSuggestion } from '../store/scenes';
import { fonts, spacing } from '../theme';
import { makeStyles } from '../useTheme';

type Props = {
  // The scene that would show you the most new people.
  next: SceneSuggestion;
  // True before you've made any scene.
  first: boolean;
  onMake: (setting: string) => void;
  onSeeAll: () => void;
};

// Top of Your matches: one clear prompt to make one specific scene, and why (who's waiting).
export function SceneCallout({ next, first, onMake, onSeeAll }: Props) {
  const styles = useStyles();
  const people = `${next.waiting} ${next.waiting === 1 ? 'person' : 'people'}`;

  return (
    <View style={styles.wrap}>
      <Text style={styles.kicker}>{first ? '✦ Make a scene, see a scene' : '✦ More scenes, more people'}</Text>
      <Text style={styles.title}>
        {first ? `Start with ${next.setting}` : `Make ${next.setting}`}
      </Text>
      <Text style={styles.body}>
        {first
          ? `You'll see the scenes of people who made the same one. ${people} already did.`
          : `See ${people} who made it too${next.limited ? ', before it ends' : ''}.`}
      </Text>
      <View style={styles.actions}>
        <Pressable accessibilityRole="button" accessibilityLabel={`Make ${next.setting}`} onPress={() => onMake(next.setting)} style={styles.make}>
          <Text style={styles.makeText}>Make it →</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={onSeeAll} style={styles.seeAll}>
          <Text style={styles.seeAllText}>See all scenes</Text>
        </Pressable>
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ colors, type }) =>
  StyleSheet.create({
    wrap: {
      backgroundColor: colors.parchment,
      borderWidth: 1,
      borderColor: colors.border,
      borderLeftWidth: 4,
      borderLeftColor: colors.gold,
      padding: spacing.md,
      gap: spacing.xs,
    },
    kicker: {
      ...type.label,
      fontSize: 11,
      lineHeight: 15,
      color: colors.gold,
    },
    title: {
      fontFamily: fonts.display,
      fontSize: 20,
      lineHeight: 26,
      color: colors.ink,
    },
    body: {
      ...type.bodySoft,
    },
    actions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: spacing.md,
      marginTop: spacing.xs,
    },
    make: {
      minHeight: 44,
      justifyContent: 'center',
      paddingHorizontal: spacing.md,
      backgroundColor: colors.sapphire,
    },
    makeText: {
      ...type.button,
      color: colors.onAccent,
    },
    seeAll: {
      minHeight: 44,
      justifyContent: 'center',
    },
    seeAllText: {
      ...type.button,
      color: colors.sapphireDeep,
    },
  }),
);
