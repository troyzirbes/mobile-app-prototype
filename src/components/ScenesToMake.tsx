import { Pressable, StyleSheet, Text, View } from 'react-native';
import { limitedUntil, type SceneSuggestion } from '../store/scenes';
import { fonts, spacing } from '../theme';
import { makeStyles } from '../useTheme';

type Props = {
  scenes: SceneSuggestion[];
  onMake: (setting: string) => void;
};

// Your scenes tab, top section: every scene you could still make, limited-time ones first.
export function ScenesToMake({ scenes, onMake }: Props) {
  const styles = useStyles();

  return (
    <View style={styles.wrap}>
      <Text style={styles.heading} accessibilityRole="header">
        Make a new scene
      </Text>
      <Text style={styles.help}>Each scene you make shows you the people who made it too, and shows you to them.</Text>
      {scenes.length === 0 ? <Text style={styles.help}>You've made every scene on offer. New ones arrive with the seasons.</Text> : null}
      {scenes.map((item) => {
        const until = limitedUntil(item.setting);
        // No head counts (Troy's call, Dec 7, 2026): a number means nothing without a sense of the city's size.
        const meta = item.limited && until ? `✦ Limited time · ${until}` : null;
        return (
          <Pressable
            key={item.setting}
            accessibilityRole="button"
            accessibilityLabel={`Make ${item.setting}${item.limited && until ? `. Limited time, ${until.toLowerCase()}` : ''}`}
            onPress={() => onMake(item.setting)}
            style={({ pressed }) => [styles.row, item.limited ? styles.rowLimited : null, pressed ? styles.pressed : null]}
          >
            <View style={styles.rowText}>
              <Text style={styles.name}>{item.setting}</Text>
              {meta ? <Text style={[styles.meta, styles.metaLimited]}>{meta}</Text> : null}
            </View>
            <Text style={styles.make}>Make →</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles(({ colors, type }) =>
  StyleSheet.create({
    wrap: {
      gap: spacing.sm,
    },
    heading: {
      ...type.label,
      color: colors.gold,
    },
    help: {
      ...type.bodySoft,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      minHeight: 56,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      backgroundColor: colors.parchment,
      borderWidth: 1,
      borderColor: colors.border,
    },
    rowLimited: {
      borderColor: colors.gold,
    },
    pressed: {
      opacity: 0.7,
    },
    rowText: {
      flex: 1,
      minWidth: 0,
    },
    name: {
      fontFamily: fonts.display,
      fontSize: 18,
      lineHeight: 24,
      color: colors.ink,
    },
    meta: {
      ...type.label,
      fontSize: 11,
      lineHeight: 15,
      color: colors.inkSoft,
    },
    metaLimited: {
      color: colors.gold,
    },
    make: {
      ...type.button,
      color: colors.sapphireDeep,
    },
  }),
);
