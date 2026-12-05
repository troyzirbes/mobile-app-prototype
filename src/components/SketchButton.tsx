import { Pressable, StyleSheet, Text } from 'react-native';
import { radii, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';

type Props = {
  label: string;
  onPress: () => void;
  fill?: string;
  textColor?: string;
  seed?: number;
  block?: boolean;
};

// Primary actions are solid sapphire; buttons given a light fill render as quiet outlined ones.
export function SketchButton({ label, onPress, fill: givenFill, textColor, block = false }: Props) {
  const { colors, type } = useTheme();
  const fill = givenFill ?? colors.sapphire;
  const styles = useStyles();
  const quiet = fill === colors.card || fill === colors.white || fill === colors.parchment;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        quiet ? styles.quiet : { backgroundColor: fill, borderColor: fill },
        block ? styles.block : null,
        pressed ? styles.pressed : null,
      ]}
    >
      <Text style={[type.button, styles.label, { color: textColor ?? (quiet ? colors.ink : colors.onAccent) }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const useStyles = makeStyles(({ colors }) =>
  StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderRadius: radii.button,
  },
  quiet: {
    backgroundColor: colors.parchment,
    borderColor: colors.border,
  },
  block: {
    alignSelf: 'stretch',
  },
  pressed: {
    opacity: 0.85,
  },
  label: {
    textAlign: 'center',
  },
  }),
);
