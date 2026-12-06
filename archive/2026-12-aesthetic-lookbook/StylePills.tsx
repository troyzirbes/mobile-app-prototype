import { StyleSheet, Text, View } from 'react-native';
import type { StyleWord } from '../types/demo';
import { spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';

type Props = {
  words: StyleWord[];
  // The picked style words in pick order, so a matching pill takes its chip's color.
  picked: StyleWord[];
  max?: number;
};

// The style words someone chose, as quiet pills. Ones you picked show in their chip color.
export function StylePills({ words, picked, max }: Props) {
  const { colors } = useTheme();
  const styles = useStyles();
  const slotColors = [colors.slot1, colors.slot2, colors.slot3];
  // Matching words first, so a short list still shows why they're here.
  const ordered = [...words].sort((left, right) => Number(picked.includes(right)) - Number(picked.includes(left)));
  const shown = max === undefined ? ordered : ordered.slice(0, max);
  return (
    <View style={styles.row}>
      {shown.map((word) => {
        const slot = picked.indexOf(word);
        return (
          <View key={word} style={[styles.pill, slot >= 0 ? { borderColor: slotColors[slot] } : null]}>
            <Text style={[styles.text, slot >= 0 ? { color: slotColors[slot] } : null]}>{word}</Text>
          </View>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles(({ colors, type }) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.xs,
    },
    pill: {
      borderWidth: 1,
      borderColor: colors.hairline,
      backgroundColor: colors.parchmentStrong,
      paddingHorizontal: spacing.sm,
      paddingVertical: 3,
    },
    text: {
      ...type.body,
      fontSize: 13,
      lineHeight: 18,
      color: colors.inkSoft,
    },
  }),
);
