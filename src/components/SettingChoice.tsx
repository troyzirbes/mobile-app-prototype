import { Pressable, StyleSheet, Text, View } from 'react-native';
import { fonts, radii, spacing } from '../theme';
import { makeStyles } from '../useTheme';

export type SettingOption<T> = { label: string; value: T };

type Props<T> = {
  label: string;
  options: Array<SettingOption<T>>;
  value: T;
  onChange: (value: T) => void;
  // One plain sentence about what the current choice means.
  description: string;
};

// A labeled either/or (or one-of-three) choice with a line that explains the current pick.
export function SettingChoice<T extends string | number | boolean>({ label, options, value, onChange, description }: Props<T>) {
  const styles = useStyles();
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.segment}>
        {options.map((option, index) => {
          const on = option.value === value;
          return (
            <Pressable
              key={String(option.value)}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              onPress={() => onChange(option.value)}
              style={[styles.item, index > 0 ? styles.divided : null, on ? styles.itemOn : null]}
            >
              <Text style={[styles.itemText, on ? styles.itemTextOn : null]}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.description}>{description}</Text>
    </View>
  );
}

const useStyles = makeStyles(({ colors }) =>
  StyleSheet.create({
  wrap: {
    gap: spacing.xs,
  },
  label: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    color: colors.ink,
  },
  segment: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.button,
    overflow: 'hidden',
    marginTop: 2,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
    backgroundColor: colors.card,
  },
  divided: {
    borderLeftWidth: 1,
    borderLeftColor: colors.line,
  },
  itemOn: {
    backgroundColor: colors.sapphire,
    borderLeftColor: colors.sapphire,
  },
  itemText: {
    fontFamily: fonts.bodyBold,
    color: colors.ink,
  },
  itemTextOn: {
    color: colors.onAccent,
  },
  description: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19,
    color: colors.muted,
  },
  }),
);
