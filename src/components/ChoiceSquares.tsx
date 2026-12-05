import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { fonts, spacing } from '../theme';
import type { ThemeColors } from '../theme';
import { makeStyles, useTheme } from '../useTheme';

const CHIP_W = 112;
const CHIP_H = 40;
const STAGGER = 48;

type Props = {
  options: string[];
  selected: string[];
  onToggle: (value: string) => void;
  emptySlots?: number;
  tones?: string[];
  maxSelected?: number;
};

type Item = { key: string; label: string | null };

export function ChoiceSquares({ options, selected, onToggle, emptySlots = 0, tones, maxSelected }: Props) {
  const styles = useStyles();
  const { colors } = useTheme();
  const items: Item[] = [
    ...options.map((label) => ({ key: label, label })),
    ...Array.from({ length: emptySlots }, (_, index) => ({ key: `empty-${index}`, label: null })),
  ];
  const top = items.filter((_, index) => index % 2 === 0);
  const bottom = items.filter((_, index) => index % 2 === 1);

  return (
    <ScrollView
      horizontal
      nestedScrollEnabled
      showsHorizontalScrollIndicator={false}
      style={styles.rail}
      contentContainerStyle={styles.railContent}
    >
      <View style={styles.stack}>
        <View style={[styles.row, styles.rowTop]}>{renderChips(top, selected, onToggle, tones, maxSelected, styles, colors)}</View>
        <View style={styles.row}>{renderChips(bottom, selected, onToggle, tones, maxSelected, styles, colors)}</View>
      </View>
    </ScrollView>
  );
}

function renderChips(
  items: Item[],
  selected: string[],
  onToggle: (value: string) => void,
  tones: string[] | undefined,
  maxSelected: number | undefined,
  styles: ReturnType<typeof useStyles>,
  colors: ThemeColors,
) {
  const full = maxSelected !== undefined && selected.length >= maxSelected;
  return items.map((item) => {
    const label = item.label;
    if (!label) {
      return <View key={item.key} accessibilityLabel="Empty choice" style={styles.chip} />;
    }
    const rank = selected.indexOf(label);
    const on = rank >= 0;
    const locked = full && !on;
    const background = on ? (tones?.[rank] ?? colors.sapphire) : colors.parchment;
    const text = !on || background === colors.goldLight ? colors.ink : colors.onAccent;
    return (
      <Pressable
        key={item.key}
        accessibilityRole="button"
        accessibilityState={{ selected: on, disabled: locked }}
        onPress={() => {
          if (locked) {
            return;
          }
          onToggle(label);
        }}
        style={[styles.chip, { backgroundColor: background, borderColor: on ? background : colors.border }, locked ? styles.locked : null]}
      >
        <Text style={[styles.label, { color: text }]} numberOfLines={1}>
          {label}
        </Text>
      </Pressable>
    );
  });
}

const useStyles = makeStyles(({ colors }) =>
  StyleSheet.create({
  rail: {
    height: CHIP_H * 2 + spacing.sm,
    marginHorizontal: -spacing.lg,
  },
  railContent: {
    paddingLeft: spacing.lg,
    paddingRight: spacing.xxl,
  },
  stack: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  rowTop: {
    marginLeft: STAGGER,
  },
  chip: {
    width: CHIP_W,
    height: CHIP_H,
    backgroundColor: colors.parchment,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 2,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locked: {
    opacity: 0.4,
  },
  label: {
    fontFamily: fonts.bodyBold,
    color: colors.onAccent,
    fontSize: 13,
    lineHeight: 16,
    textAlign: 'center',
  },
  }),
);
