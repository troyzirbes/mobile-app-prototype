import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { SceneSuggestion } from '../store/scenes';
import { fonts, spacing } from '../theme';
import { makeStyles } from '../useTheme';

type Props = {
  suggestions: SceneSuggestion[];
  // Opens step 2 for that scene straight away.
  onMake: (setting: string) => void;
  // Opens step 1 with every scene on offer.
  onBrowse: () => void;
};

// The nudge after the matches: each scene you make shows you the people who made it too,
// so it names the scenes where people are already waiting.
export function SceneNudge({ suggestions, onMake, onBrowse }: Props) {
  const styles = useStyles();

  return (
    <View style={styles.wrap}>
      <Text style={styles.title} accessibilityRole="header">
        ✦ More scenes, more people
      </Text>
      <Text style={styles.body}>Each scene you make shows you the people who made it too, and shows you to them.</Text>
      {suggestions.map((suggestion) => (
        <Pressable
          key={suggestion.setting}
          accessibilityRole="button"
          accessibilityLabel={`Make ${suggestion.setting}. ${suggestion.waiting} ${suggestion.waiting === 1 ? 'person' : 'people'} waiting`}
          onPress={() => onMake(suggestion.setting)}
          style={({ pressed }) => [styles.row, pressed ? styles.pressed : null]}
        >
          <View style={styles.rowText}>
            <Text style={styles.setting}>{suggestion.setting}</Text>
            <Text style={styles.waiting}>
              {`${suggestion.limited ? 'Limited time · ' : ''}${suggestion.waiting}\u00a0waiting`}
            </Text>
          </View>
          <Text style={styles.arrow}>Make →</Text>
        </Pressable>
      ))}
      <Pressable accessibilityRole="button" onPress={onBrowse} style={styles.browse}>
        <Text style={styles.browseText}>See every scene</Text>
      </Pressable>
    </View>
  );
}

const useStyles = makeStyles(({ colors, type }) =>
  StyleSheet.create({
    wrap: {
      borderWidth: 1.5,
      borderStyle: 'dashed',
      borderColor: colors.gold,
      backgroundColor: colors.parchment,
      padding: spacing.md,
      gap: spacing.sm,
    },
    title: {
      ...type.label,
      fontSize: 14,
      lineHeight: 18,
      color: colors.sapphireDeep,
    },
    body: {
      ...type.bodySoft,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.sm,
      minHeight: 48,
      paddingVertical: spacing.xs,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    pressed: {
      opacity: 0.7,
    },
    rowText: {
      flex: 1,
      minWidth: 0,
    },
    setting: {
      fontFamily: fonts.display,
      fontSize: 18,
      lineHeight: 24,
      color: colors.ink,
    },
    waiting: {
      ...type.label,
      fontSize: 11,
      lineHeight: 15,
      color: colors.gold,
    },
    arrow: {
      ...type.button,
      color: colors.sapphireDeep,
    },
    browse: {
      minHeight: 44,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.gold,
    },
    browseText: {
      ...type.button,
      color: colors.sapphireDeep,
    },
  }),
);
