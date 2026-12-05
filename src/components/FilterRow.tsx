import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { fonts, radii, spacing } from '../theme';
import { makeStyles } from '../useTheme';

type Props<T extends string> = {
  options: T[];
  value: T;
  onChange: (value: T) => void;
};

// "Filters →" from the wireframes: tap to show one row of choices. The current filter shows next to the label.
export function FilterRow<T extends string>({ options, value, onChange }: Props<T>) {
  const styles = useStyles();
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.wrap}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`Filters: ${value}`}
        onPress={() => setOpen((current) => !current)}
        style={styles.toggle}
        hitSlop={8}
      >
        <Text style={styles.label}>Filters {open ? '↓' : '→'}</Text>
        {!open && value !== options[0] ? <Text style={styles.current}>{value}</Text> : null}
      </Pressable>
      {open ? (
        <View accessibilityRole="radiogroup" style={styles.chips}>
          {options.map((option) => {
            const on = option === value;
            return (
              <Pressable
                key={option}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                onPress={() => onChange(option)}
                style={[styles.chip, on ? styles.chipOn : null]}
              >
                <Text style={[styles.chipText, on ? styles.chipTextOn : null]}>{option}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles(({ colors }) =>
  StyleSheet.create({
    wrap: {
      gap: spacing.sm,
    },
    toggle: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      alignSelf: 'flex-start',
      minHeight: 32,
    },
    label: {
      fontFamily: fonts.bodyBold,
      color: colors.ink,
      fontSize: 14,
    },
    current: {
      fontFamily: fonts.mono,
      fontSize: 11,
      color: colors.sapphire,
      textTransform: 'uppercase',
    },
    chips: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
    },
    chip: {
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.card,
      borderRadius: radii.chip,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
    },
    chipOn: {
      backgroundColor: colors.sapphire,
      borderColor: colors.sapphire,
    },
    chipText: {
      fontFamily: fonts.bodyBold,
      fontSize: 13,
      color: colors.ink,
    },
    chipTextOn: {
      color: colors.onAccent,
    },
  }),
);
