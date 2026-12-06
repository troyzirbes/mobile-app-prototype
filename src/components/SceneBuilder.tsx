import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { SceneOption } from '../data/scenes';
import { isBlockedText, limitedUntil, offeredMoods, offeredSettings, SCENE_LINE_MAX } from '../store/scenes';
import type { Scene } from '../types/demo';
import { fonts, radii, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';

type Props = {
  // The scene being edited, if you already have one.
  initial: Scene | null;
  onSave: (scene: Scene) => void;
  // Only when editing an existing scene.
  onCancel?: () => void;
};

// Build your dream date moment: one mood, one setting, and an optional line in your own words.
export function SceneBuilder({ initial, onSave, onCancel }: Props) {
  const { colors } = useTheme();
  const styles = useStyles();
  const moods = offeredMoods();
  const settings = offeredSettings();
  // A limited-time pick that has ended isn't offered any more, so it starts unpicked.
  const [mood, setMood] = useState(moods.some((option) => option.name === initial?.mood) ? (initial?.mood ?? '') : '');
  const [setting, setSetting] = useState(
    settings.some((option) => option.name === initial?.setting) ? (initial?.setting ?? '') : '',
  );
  const [line, setLine] = useState(initial?.line ?? '');
  const blocked = isBlockedText(line);
  const ready = mood !== '' && setting !== '' && !blocked;

  const choice = (option: SceneOption, picked: string, onPick: (name: string) => void, group: string) => {
    const on = option.name === picked;
    const until = limitedUntil(option.name);
    return (
      <Pressable
        key={option.name}
        accessibilityRole="radio"
        accessibilityState={{ checked: on }}
        accessibilityLabel={until ? `${option.name}, limited-time ${group}, ${until.toLowerCase()}` : option.name}
        onPress={() => onPick(option.name)}
        style={[styles.chip, until ? styles.chipLimited : null, on ? styles.chipOn : null]}
      >
        <Text style={[styles.chipText, on ? styles.chipTextOn : null]}>{option.name}</Text>
        {until ? <Text style={[styles.limited, on ? styles.chipTextOn : null]}>{`✦ ${until}`}</Text> : null}
      </Pressable>
    );
  };

  return (
    <View style={styles.wrap}>
      <Text style={styles.prompt} accessibilityRole="header">
        What&apos;s your dream date moment?
      </Text>

      <View style={styles.group}>
        <Text style={styles.groupTitle}>Mood · pick one</Text>
        <View accessibilityRole="radiogroup" accessibilityLabel="Mood" style={styles.row}>
          {moods.map((option) => choice(option, mood, setMood, 'mood'))}
        </View>
      </View>

      <View style={styles.group}>
        <Text style={styles.groupTitle}>Setting · pick one</Text>
        <View accessibilityRole="radiogroup" accessibilityLabel="Setting" style={styles.row}>
          {settings.map((option) => choice(option, setting, setSetting, 'setting'))}
        </View>
      </View>

      <View style={styles.group}>
        <Text style={styles.groupTitle}>In your words · optional</Text>
        <View style={styles.inputFrame}>
          <TextInput
            value={line}
            onChangeText={(text) => setLine(text.slice(0, SCENE_LINE_MAX))}
            placeholder="Old records, low light, talking late"
            placeholderTextColor={colors.inkSoft}
            accessibilityLabel="Your scene in your own words"
            maxLength={SCENE_LINE_MAX}
            style={styles.input}
          />
        </View>
        {blocked ? (
          <Text style={styles.guard} accessibilityLiveRegion="polite">
            Scenes describe the moment, not bodies or backgrounds. Try the place, the light, or what you&apos;d order.
          </Text>
        ) : (
          <Text style={styles.count}>{`${line.length}/${SCENE_LINE_MAX}`}</Text>
        )}
      </View>

      <View style={styles.buttons}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !ready }}
          disabled={!ready}
          onPress={() => onSave({ mood, setting, line: line.trim() })}
          style={[styles.save, ready ? null : styles.saveOff]}
        >
          <Text style={styles.saveText}>{initial ? 'Save my scene' : 'Make my scene'}</Text>
        </Pressable>
        {onCancel ? (
          <Pressable accessibilityRole="button" onPress={onCancel} style={styles.cancel}>
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
        ) : null}
      </View>
      {!ready && !blocked ? <Text style={styles.hint}>Pick a mood and a setting to make your scene.</Text> : null}
    </View>
  );
}

const useStyles = makeStyles(({ colors, type }) =>
  StyleSheet.create({
    wrap: {
      gap: spacing.lg,
      borderWidth: 1.5,
      borderColor: colors.gold,
      backgroundColor: colors.parchment,
      padding: spacing.lg,
    },
    prompt: {
      ...type.heading,
      textAlign: 'center',
    },
    group: {
      gap: spacing.sm,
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
      paddingVertical: spacing.xs,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.parchment,
      borderRadius: radii.chip,
    },
    chipLimited: {
      borderColor: colors.goldCore,
      borderWidth: 1.5,
    },
    chipOn: {
      backgroundColor: colors.ink,
      borderColor: colors.ink,
    },
    chipText: {
      ...type.body,
      fontSize: 15,
    },
    chipTextOn: {
      color: colors.parchment,
    },
    limited: {
      ...type.label,
      fontSize: 10,
      lineHeight: 13,
      color: colors.gold,
    },
    inputFrame: {
      borderWidth: 1.5,
      borderColor: colors.sapphireDeep,
      paddingHorizontal: spacing.md,
      backgroundColor: colors.parchment,
    },
    input: {
      minHeight: 44,
      fontFamily: fonts.body,
      fontSize: 15,
      color: colors.ink,
    },
    count: {
      ...type.bodySoft,
      fontSize: 12,
      lineHeight: 16,
      alignSelf: 'flex-end',
    },
    guard: {
      ...type.bodySoft,
      fontSize: 13,
      lineHeight: 18,
      color: colors.emberDeep,
    },
    buttons: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
    },
    save: {
      minHeight: 44,
      justifyContent: 'center',
      paddingHorizontal: spacing.lg,
      backgroundColor: colors.inverse,
      borderWidth: 1,
      borderColor: colors.goldCore,
    },
    saveOff: {
      opacity: 0.45,
    },
    saveText: {
      ...type.button,
      color: colors.onInverse,
    },
    cancel: {
      minHeight: 44,
      justifyContent: 'center',
      paddingHorizontal: spacing.md,
      borderWidth: 1,
      borderColor: colors.sapphireDeep,
    },
    cancelText: {
      ...type.button,
      color: colors.sapphireDeep,
    },
    hint: {
      ...type.bodySoft,
      fontSize: 13,
      lineHeight: 18,
    },
  }),
);
