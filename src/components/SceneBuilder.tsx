import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { sceneSettings } from '../data/scenes';
import { isBlockedText, limitedUntil, offeredMoods, SCENE_LINE_MAX } from '../store/scenes';
import type { Scene } from '../types/demo';
import { fonts, radii, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';

type Props = {
  // The setting chosen in step 1. It stays fixed here; pick another one by going back.
  setting: string;
  // Your scene in this setting, when editing one you already made.
  initial: Scene | null;
  onSave: (scene: Scene) => void;
  // Back to step 1 (new scene) or to your scenes (editing).
  onBack: () => void;
  // Only when editing.
  onRemove?: () => void;
};

// Step 2 of making a scene: the mood, and an optional line in your own words.
export function SceneBuilder({ setting, initial, onSave, onBack, onRemove }: Props) {
  const { colors } = useTheme();
  const styles = useStyles();
  const moods = offeredMoods();
  const option = sceneSettings.find((item) => item.name === setting);
  const until = limitedUntil(setting);
  const [mood, setMood] = useState(moods.some((item) => item.name === initial?.mood) ? (initial?.mood ?? '') : '');
  const [line, setLine] = useState(initial?.line ?? '');
  const blocked = isBlockedText(line);
  const ready = mood !== '' && !blocked;

  return (
    <View style={styles.wrap}>
      <Text style={styles.step}>{initial ? 'Edit your scene' : 'Step 2 of 2'}</Text>
      <View style={styles.setting}>
        {option?.limited ? (
          <Text style={styles.settingKicker}>{until ? `✦ Limited time · ${until}` : '✦ Limited time · Ended'}</Text>
        ) : null}
        <Text style={styles.settingName} accessibilityRole="header">
          {setting}
        </Text>
        {option?.prompt ? <Text style={styles.settingPrompt}>{option.prompt}</Text> : null}
      </View>

      <View style={styles.group}>
        <Text style={styles.groupTitle}>Mood · pick one</Text>
        <View accessibilityRole="radiogroup" accessibilityLabel="Mood" style={styles.row}>
          {moods.map((item) => {
            const on = item.name === mood;
            return (
              <Pressable
                key={item.name}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                accessibilityLabel={item.name}
                onPress={() => setMood(item.name)}
                style={[styles.chip, on ? styles.chipOn : null]}
              >
                <Text style={[styles.chipText, on ? styles.chipTextOn : null]}>{item.name}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.group}>
        <Text style={styles.groupTitle}>In your words · optional</Text>
        <View style={styles.inputFrame}>
          <TextInput
            value={line}
            onChangeText={(text) => setLine(text.slice(0, SCENE_LINE_MAX))}
            placeholder={option?.example ?? 'Old records, low light, talking late'}
            placeholderTextColor={colors.inkSoft}
            accessibilityLabel={option?.prompt ?? 'Your scene in your own words'}
            maxLength={SCENE_LINE_MAX}
            // Wraps so longer lines and examples stay readable at larger display sizes.
            multiline
            submitBehavior="blurAndSubmit"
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
          <Text style={styles.saveText}>{initial ? 'Save changes' : 'Make this scene'}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={onBack} style={styles.cancel}>
          <Text style={styles.cancelText}>{initial ? 'Cancel' : '← Back'}</Text>
        </Pressable>
      </View>
      {!ready && !blocked ? <Text style={styles.hint}>Pick a mood to make this scene.</Text> : null}
      {onRemove ? (
        <Pressable accessibilityRole="button" onPress={onRemove} style={styles.remove}>
          <Text style={styles.removeText}>Delete this scene</Text>
        </Pressable>
      ) : null}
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
    step: {
      ...type.label,
      color: colors.gold,
      textAlign: 'center',
    },
    setting: {
      alignItems: 'center',
      gap: spacing.xs,
    },
    settingKicker: {
      ...type.label,
      color: colors.gold,
    },
    settingName: {
      ...type.title,
      textAlign: 'center',
    },
    settingPrompt: {
      ...type.body,
      textAlign: 'center',
    },
    remove: {
      alignSelf: 'flex-start',
      minHeight: 44,
      justifyContent: 'center',
    },
    removeText: {
      ...type.button,
      color: colors.emberDeep,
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
    inputFrame: {
      borderWidth: 1.5,
      borderColor: colors.sapphireDeep,
      paddingHorizontal: spacing.md,
      backgroundColor: colors.parchment,
    },
    input: {
      minHeight: 44,
      paddingVertical: spacing.sm,
      textAlignVertical: 'top',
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
