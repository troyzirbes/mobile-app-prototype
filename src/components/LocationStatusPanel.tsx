import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { landmarks } from '../data/cityMap';
import type { StatusPlace } from '../store/demoState';
import { fonts, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';

type Props = {
  status: string;
  place: StatusPlace;
  landmark: string | null;
  onClose: () => void;
  onSubmit: (status: string, place: StatusPlace, landmark: string | null) => void;
};

const places: Array<{ id: StatusPlace; label: string }> = [
  { id: 'none', label: 'No location' },
  { id: 'approx', label: 'Current approx location' },
  { id: 'landmark', label: 'Select a landmark' },
];

// Wireframe 7ba: say what you're up for, and how much of where you are to share.
export function LocationStatusPanel({ status, place, landmark, onClose, onSubmit }: Props) {
  const { colors, type } = useTheme();
  const styles = useStyles();
  const [draft, setDraft] = useState(status);
  const [where, setWhere] = useState<StatusPlace>(place);
  const [spot, setSpot] = useState<string | null>(landmark ?? landmarks[0]?.id ?? null);
  return (
    <View style={styles.sheet}>
      <View style={styles.header}>
        <Text style={type.heading}>Add a status</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Close status" hitSlop={10} onPress={onClose}>
          <Text style={styles.close}>✕</Text>
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder="Coffee at 5th street bakery?"
          placeholderTextColor={colors.inkSoft}
          maxLength={60}
          accessibilityLabel="Your status"
          style={styles.input}
        />
        <Text style={[type.label, styles.gold]}>Where</Text>
        {places.map((option) => {
          const on = where === option.id;
          return (
            <Pressable
              key={option.id}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              onPress={() => setWhere(option.id)}
              style={styles.option}
            >
              <View style={[styles.radio, on ? styles.radioOn : null]} />
              <Text style={styles.optionText}>{option.label}</Text>
            </Pressable>
          );
        })}
        {where === 'landmark' ? (
          <View style={styles.chips}>
            {landmarks.map((item) => {
              const on = spot === item.id;
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  onPress={() => setSpot(item.id)}
                  style={[styles.chip, on ? styles.chipOn : null]}
                >
                  <Text style={[styles.chipText, on ? styles.chipTextOn : null]}>✦ {item.name}</Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}
        <Text style={styles.note}>Statuses last until you clear them. People only ever see an area, never your exact spot.</Text>
        <View style={styles.row}>
          {status ? (
            <Pressable accessibilityRole="button" onPress={() => onSubmit('', where, null)} style={styles.quiet}>
              <Text style={styles.quietText}>Clear status</Text>
            </Pressable>
          ) : null}
          <Pressable
            accessibilityRole="button"
            onPress={() => onSubmit(draft.trim(), where, where === 'landmark' ? spot : null)}
            style={styles.submit}
          >
            <Text style={styles.submitText}>Submit</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const useStyles = makeStyles(({ colors, type }) =>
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
  input: {
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.ink,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 2,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: colors.sky,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 32,
  },
  radio: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: colors.inkSoft,
  },
  radioOn: {
    borderColor: colors.sapphire,
    backgroundColor: colors.sapphire,
  },
  optionText: {
    fontFamily: fonts.bodyMedium,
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
  note: {
    ...type.bodySoft,
    fontSize: 13,
    lineHeight: 19,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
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
