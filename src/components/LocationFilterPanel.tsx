import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { fonts, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';

export const commonalityChips = ['climbing', 'cooking', 'live music', 'night markets', 'museums'];

// Activities match words in someone's date bounty.
export const activityChips: Array<{ label: string; words: string[] }> = [
  { label: 'Hikes', words: ['hike', 'ridge', 'route'] },
  { label: 'Coffee', words: ['coffee', 'thermos', 'breakfast'] },
  { label: 'Galleries', words: ['galler', 'matinee'] },
  { label: 'Markets', words: ['market', 'lantern'] },
  { label: 'Shows', words: ['show', 'band', 'stage', 'music'] },
];

const datePresets = [
  { label: 'Oct 17–20', startDate: '2026-10-17', endDate: '2026-10-20' },
  { label: 'Nov 2–9', startDate: '2026-11-02', endDate: '2026-11-09' },
  { label: 'May 2027', startDate: '2027-05-01', endDate: '2027-05-12' },
];

type Props = {
  localOnly: boolean;
  selected: string[];
  statusQuery: string;
  dateStart: string | null;
  onLocalOnly: (value: boolean) => void;
  onToggle: (chip: string) => void;
  onStatusQuery: (text: string) => void;
  onDates: (range: { startDate: string; endDate: string } | null) => void;
  onClear: () => void;
  onClose: () => void;
};

function ChipRow({ options, selected, onToggle }: { options: string[]; selected: string[]; onToggle: (chip: string) => void }) {
  const styles = useStyles();
  return (
    <View style={styles.chips}>
      {options.map((chip) => {
        const on = selected.includes(chip);
        return (
          <Pressable
            key={chip}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: on }}
            onPress={() => onToggle(chip)}
            style={[styles.chip, on ? styles.chipOn : null]}
          >
            <Text style={[styles.chipText, on ? styles.chipTextOn : null]}>{chip}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// Wireframe 7bb: narrow the map. Changes apply right away and are remembered.
export function LocationFilterPanel({
  localOnly,
  selected,
  statusQuery,
  dateStart,
  onLocalOnly,
  onToggle,
  onStatusQuery,
  onDates,
  onClear,
  onClose,
}: Props) {
  const { colors, type } = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.sheet}>
      <View style={styles.header}>
        <Text style={type.heading}>Filters</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Close filters" hitSlop={10} onPress={onClose}>
          <Text style={styles.close}>✕</Text>
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <View style={styles.switchRow}>
          <Text style={[styles.switchLabel, localOnly ? styles.switchActive : null]}>Local only</Text>
          <Switch
            value={!localOnly}
            onValueChange={(value) => onLocalOnly(!value)}
            accessibilityLabel="Include Limited-Timers"
            trackColor={{ false: colors.border, true: colors.sapphire }}
            thumbColor={colors.parchment}
          />
          <Text style={[styles.switchLabel, localOnly ? null : styles.switchActive]}>Local and Limited-Timers</Text>
        </View>

        <Text style={[type.label, styles.gold]}>Commonalities</Text>
        <ChipRow options={commonalityChips} selected={selected} onToggle={onToggle} />

        <Text style={[type.label, styles.gold]}>Activities</Text>
        <ChipRow options={activityChips.map((item) => item.label)} selected={selected} onToggle={onToggle} />

        <Text style={[type.label, styles.gold]}>Statuses relating to</Text>
        <TextInput
          value={statusQuery}
          onChangeText={onStatusQuery}
          placeholder="tonight, coffee, river…"
          placeholderTextColor={colors.inkSoft}
          accessibilityLabel="Statuses relating to"
          style={styles.input}
        />

        {localOnly ? null : (
          <>
            <Text style={[type.label, styles.gold]}>Limited Time dates</Text>
            <View style={styles.chips}>
              {datePresets.map((preset) => {
                const on = dateStart === preset.startDate;
                return (
                  <Pressable
                    key={preset.label}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on }}
                    onPress={() => onDates(on ? null : { startDate: preset.startDate, endDate: preset.endDate })}
                    style={[styles.chip, on ? styles.chipOn : null]}
                  >
                    <Text style={[styles.chipText, on ? styles.chipTextOn : null]}>{preset.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </>
        )}

        <View style={styles.row}>
          <Pressable accessibilityRole="button" onPress={onClear} style={styles.quiet}>
            <Text style={styles.quietText}>Clear</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={onClose} style={styles.submit}>
            <Text style={styles.submitText}>Show map</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const useStyles = makeStyles(({ colors }) =>
  StyleSheet.create({
  sheet: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.parchment,
    borderTopWidth: 2,
    borderTopColor: colors.gold,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  close: {
    fontFamily: fonts.bodyBold,
    fontSize: 18,
    color: colors.ink,
  },
  body: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  gold: {
    color: colors.gold,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  switchLabel: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.inkSoft,
  },
  switchActive: {
    fontFamily: fonts.bodyBold,
    color: colors.ink,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 2,
  },
  chipOn: {
    backgroundColor: colors.sapphire,
    borderColor: colors.sapphire,
  },
  chipText: {
    fontFamily: fonts.bodyMedium,
    color: colors.ink,
    fontSize: 13,
  },
  chipTextOn: {
    color: colors.onAccent,
  },
  input: {
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.ink,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 2,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: colors.sky,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  quiet: {
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: 2,
  },
  quietText: {
    fontFamily: fonts.bodyBold,
    color: colors.ink,
  },
  submit: {
    backgroundColor: colors.sapphire,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: 2,
  },
  submitText: {
    fontFamily: fonts.bodyBold,
    color: colors.onAccent,
  },
  }),
);
