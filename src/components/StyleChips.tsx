import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { styleWordGroups, type StyleWord } from '../types/demo';
import { radii, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';

const MAX_PICKS = 3;

// Shown before "+ More" opens the full list.
const starters: StyleWord[] = ['Minimalist', 'Tailored', 'Outdoorsy'];

type Props = {
  selected: StyleWord[];
  onChange: (next: StyleWord[]) => void;
  // The full grouped list is open. The screen owns this so it can stop docking the controls while it's open.
  showAll: boolean;
  onShowAll: (next: boolean) => void;
};

// Colored toggle chips for Aesthetic: up to three style words, each in its own slot color.
// "+ More" opens the full curated list, grouped by Wardrobe, Grooming & Palette, and Setting & Mood.
export function StyleChips({ selected, onChange, showAll, onShowAll }: Props) {
  const { colors } = useTheme();
  const styles = useStyles();
  const [full, setFull] = useState(false);
  const slotColors = [colors.slot1, colors.slot2, colors.slot3];

  const toggle = (word: StyleWord) => {
    if (selected.includes(word)) {
      setFull(false);
      onChange(selected.filter((item) => item !== word));
      return;
    }
    if (selected.length >= MAX_PICKS) {
      setFull(true);
      return;
    }
    setFull(false);
    onChange([...selected, word]);
  };

  const chip = (word: StyleWord) => {
    const slot = selected.indexOf(word);
    const on = slot >= 0;
    return (
      <Pressable
        key={word}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: on }}
        accessibilityLabel={on ? `${word}, pick ${slot + 1} of ${MAX_PICKS}` : word}
        onPress={() => toggle(word)}
        style={[styles.chip, on ? { backgroundColor: slotColors[slot], borderColor: slotColors[slot] } : null]}
      >
        <Text style={[styles.chipText, on ? styles.chipTextOn : null]}>{word}</Text>
      </Pressable>
    );
  };

  const moreButton = (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded: showAll }}
      accessibilityLabel={showAll ? 'Show fewer style words' : 'Show all style words'}
      onPress={() => onShowAll(!showAll)}
      style={[styles.chip, styles.more]}
    >
      <Text style={[styles.chipText, styles.moreText]}>{showAll ? '− Fewer' : '+ More'}</Text>
    </Pressable>
  );

  // Collapsed: your picks first, topped up with starters to three chips, so the docked controls stay short.
  const collapsed = [...selected, ...starters.filter((word) => !selected.includes(word))].slice(0, Math.max(MAX_PICKS, selected.length));

  return (
    <View style={styles.wrap}>
      {showAll ? (
        <>
          {styleWordGroups.map((group) => (
            <View key={group.title} style={styles.group}>
              <Text style={styles.groupTitle} accessibilityRole="header">
                {group.title}
              </Text>
              <View style={styles.row}>{group.words.map(chip)}</View>
            </View>
          ))}
          <View style={styles.row}>{moreButton}</View>
        </>
      ) : (
        <View style={styles.row}>
          {collapsed.map(chip)}
          {moreButton}
        </View>
      )}
      {full ? (
        <Text style={styles.full} accessibilityLiveRegion="polite">
          Max 3 styles. Tap one to swap.
        </Text>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles(({ colors, type }) =>
  StyleSheet.create({
    wrap: {
      gap: spacing.sm,
    },
    group: {
      gap: spacing.xs,
    },
    groupTitle: {
      ...type.label,
      color: colors.gold,
    },
    row: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
    },
    chip: {
      minHeight: 40,
      justifyContent: 'center',
      paddingHorizontal: spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.parchment,
      borderRadius: radii.chip,
    },
    chipText: {
      ...type.body,
      fontSize: 15,
    },
    chipTextOn: {
      color: colors.onAccent,
    },
    more: {
      backgroundColor: colors.parchmentStrong,
      borderColor: colors.gold,
      borderStyle: 'dashed',
    },
    moreText: {
      color: colors.inkSoft,
    },
    full: {
      ...type.bodySoft,
      fontSize: 13,
      lineHeight: 18,
      color: colors.emberDeep,
    },
  }),
);
