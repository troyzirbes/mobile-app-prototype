import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { sceneSettings } from '../data/scenes';
import { limitedUntil, sceneNeeds } from '../store/scenes';
import type { Scene } from '../types/demo';
import { fonts, spacing } from '../theme';
import { makeStyles } from '../useTheme';

type Props = {
  scenes: Scene[];
  onEdit: (setting: string) => void;
  onDelete: (setting: string) => void;
};

// Your scenes tab, below "Make a new scene": what you've made, with Edit and Delete on each.
// A plain list, not boxes. A scene that needs an update says so: "Add a line" when it has none,
// or a note when a limited-time scene has ended.
// Delete asks once, in place, before it removes anything.
export function MyScenesList({ scenes, onEdit, onDelete }: Props) {
  const styles = useStyles();
  const [confirming, setConfirming] = useState<string | null>(null);

  return (
    <View style={styles.wrap}>
      <Text style={styles.heading} accessibilityRole="header">
        {`Scenes you've made · ${scenes.length}`}
      </Text>
      {scenes.length === 0 ? <Text style={styles.help}>None yet. Pick one above to start.</Text> : null}
      {scenes.map((scene, index) => {
        const until = limitedUntil(scene.setting);
        const limited = sceneSettings.some((option) => option.name === scene.setting && option.limited);
        const status = until ? `✦ Limited · ${until}` : limited ? 'Limited · Ended' : null;
        const needs = sceneNeeds(scene);
        const asking = confirming === scene.setting;
        return (
          <View key={scene.setting} style={[styles.row, index > 0 ? styles.divider : null]}>
            {status ? <Text style={styles.status}>{status}</Text> : null}
            <Text style={styles.title}>{`${scene.setting} · ${scene.mood}`}</Text>
            {scene.line ? <Text style={styles.line}>{`“${scene.line}”`}</Text> : null}
            {needs === 'ended' ? (
              <Text style={styles.note}>Ended, so nobody new will see it.</Text>
            ) : null}
            {asking ? (
              <View style={styles.actions} accessibilityLiveRegion="polite">
                <Text style={styles.ask}>Delete this scene?</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Yes, delete your ${scene.setting} scene`}
                  onPress={() => {
                    setConfirming(null);
                    onDelete(scene.setting);
                  }}
                  style={styles.link}
                >
                  <Text style={styles.dangerText}>Delete</Text>
                </Pressable>
                <Pressable accessibilityRole="button" onPress={() => setConfirming(null)} style={styles.link}>
                  <Text style={styles.linkText}>Keep</Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.actions}>
                {needs === 'line' ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Add a line to your ${scene.setting} scene`}
                    onPress={() => onEdit(scene.setting)}
                    style={styles.link}
                  >
                    <Text style={styles.promptText}>✦ Add a line →</Text>
                  </Pressable>
                ) : needs === 'ended' ? null : (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Edit your ${scene.setting} scene`}
                    onPress={() => onEdit(scene.setting)}
                    style={styles.link}
                  >
                    <Text style={styles.linkText}>Edit</Text>
                  </Pressable>
                )}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Delete your ${scene.setting} scene`}
                  onPress={() => setConfirming(scene.setting)}
                  style={styles.link}
                >
                  <Text style={styles.deleteText}>Delete</Text>
                </Pressable>
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles(({ colors, type }) =>
  StyleSheet.create({
    // Extra room above, so it reads as its own section after "Make a new scene".
    wrap: {
      gap: spacing.xs,
      marginTop: spacing.xl,
    },
    heading: {
      ...type.label,
      color: colors.gold,
    },
    help: {
      ...type.bodySoft,
    },
    // A plain list (Troy's call, Dec 7, 2026): no boxes, just thin rules between scenes.
    row: {
      gap: 2,
      paddingTop: spacing.sm,
    },
    divider: {
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    status: {
      ...type.label,
      fontSize: 11,
      lineHeight: 15,
      color: colors.gold,
    },
    title: {
      fontFamily: fonts.display,
      fontSize: 19,
      lineHeight: 25,
      color: colors.ink,
    },
    line: {
      fontFamily: fonts.displayItalic,
      fontSize: 15,
      lineHeight: 21,
      color: colors.ink,
    },
    note: {
      ...type.bodySoft,
      fontSize: 14,
      lineHeight: 20,
    },
    actions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      columnGap: spacing.lg,
    },
    // Text links, with a full-size tap area but no border.
    link: {
      minHeight: 44,
      justifyContent: 'center',
    },
    linkText: {
      ...type.button,
      color: colors.sapphireDeep,
    },
    promptText: {
      ...type.button,
      color: colors.gold,
    },
    deleteText: {
      ...type.button,
      color: colors.inkSoft,
    },
    ask: {
      ...type.body,
      fontSize: 14,
    },
    dangerText: {
      ...type.button,
      color: colors.ember,
    },
  }),
);
