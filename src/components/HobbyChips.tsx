import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { hobbyLabel } from '../store/matching';
import { radii, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';

const MAX_PICKS = 3;

type Props = {
  // Every hobby you can pick.
  hobbies: string[];
  // Shown before "+ More": your own interests.
  starters: string[];
  selected: string[];
  onChange: (next: string[]) => void;
};

// Wrapping toggle chips for Common Ground. Up to three picks, each in its own slot color.
export function HobbyChips({ hobbies, starters, selected, onChange }: Props) {
  const { colors } = useTheme();
  const styles = useStyles();
  const [showAll, setShowAll] = useState(false);
  const [full, setFull] = useState(false);
  const slotColors = [colors.slot1, colors.slot2, colors.slot3];
  // Your interests first (in your order), then the rest; "+ More" reveals the ones you haven't picked.
  const ordered = [...starters, ...hobbies.filter((hobby) => !starters.includes(hobby))];
  const visible = showAll ? ordered : ordered.filter((hobby) => starters.includes(hobby) || selected.includes(hobby));
  const hidden = hobbies.length - visible.length;

  const toggle = (hobby: string) => {
    if (selected.includes(hobby)) {
      setFull(false);
      onChange(selected.filter((item) => item !== hobby));
      return;
    }
    if (selected.length >= MAX_PICKS) {
      setFull(true);
      return;
    }
    setFull(false);
    onChange([...selected, hobby]);
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        {visible.map((hobby) => {
          const slot = selected.indexOf(hobby);
          const on = slot >= 0;
          return (
            <Pressable
              key={hobby}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              accessibilityLabel={on ? `${hobbyLabel(hobby)}, pick ${slot + 1} of ${MAX_PICKS}` : hobbyLabel(hobby)}
              onPress={() => toggle(hobby)}
              style={[styles.chip, on ? { backgroundColor: slotColors[slot], borderColor: slotColors[slot] } : null]}
            >
              <Text style={[styles.chipText, on ? styles.chipTextOn : null]}>{hobbyLabel(hobby)}</Text>
            </Pressable>
          );
        })}
        {hidden > 0 || showAll ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={showAll ? 'Show fewer hobbies' : `Show ${hidden} more hobbies`}
            onPress={() => setShowAll((value) => !value)}
            style={[styles.chip, styles.more]}
          >
            <Text style={[styles.chipText, styles.moreText]}>{showAll ? '− Fewer' : '+ More'}</Text>
          </Pressable>
        ) : null}
      </View>
      {full ? (
        <Text style={styles.full} accessibilityLiveRegion="polite">
          Max 3 hobbies. Tap an active tag to swap.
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
