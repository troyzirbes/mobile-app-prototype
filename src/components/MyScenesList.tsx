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
// A scene that needs an update says so (no line yet, or a limited-time scene that ended).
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
      {scenes.map((scene) => {
        const until = limitedUntil(scene.setting);
        const limited = sceneSettings.some((option) => option.name === scene.setting && option.limited);
        const status = until ? `✦ Limited · ${until}` : limited ? 'Limited · Ended' : 'Everyday';
        const needs = sceneNeeds(scene);
        const asking = confirming === scene.setting;
        return (
          <View key={scene.setting} style={[styles.row, needs ? styles.rowNeeds : null]}>
            <Text style={[styles.status, until ? styles.statusLimited : null]}>{status}</Text>
            <Text style={styles.title}>{`${scene.setting} · ${scene.mood}`}</Text>
            {scene.line ? <Text style={styles.line}>{`“${scene.line}”`}</Text> : null}
            {needs === 'line' ? (
              <Text style={styles.prompt}>No line yet. Add one so people know what you'd do.</Text>
            ) : needs === 'ended' ? (
              <Text style={styles.prompt}>This scene has ended, so nobody new will see it. Delete it to tidy up.</Text>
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
                  style={[styles.action, styles.danger]}
                >
                  <Text style={styles.dangerText}>Delete</Text>
                </Pressable>
                <Pressable accessibilityRole="button" onPress={() => setConfirming(null)} style={styles.action}>
                  <Text style={styles.actionText}>Keep</Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.actions}>
                {needs === 'ended' ? null : (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={needs === 'line' ? `Add a line to your ${scene.setting} scene` : `Edit your ${scene.setting} scene`}
                    onPress={() => onEdit(scene.setting)}
                    style={[styles.action, needs === 'line' ? styles.actionPrimary : null]}
                  >
                    <Text style={needs === 'line' ? styles.primaryText : styles.actionText}>
                      {needs === 'line' ? 'Add a line' : 'Edit'}
                    </Text>
                  </Pressable>
                )}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Delete your ${scene.setting} scene`}
                  onPress={() => setConfirming(scene.setting)}
                  style={styles.action}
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
    wrap: {
      gap: spacing.sm,
    },
    heading: {
      ...type.label,
      color: colors.gold,
    },
    help: {
      ...type.bodySoft,
    },
    row: {
      gap: 2,
      padding: spacing.md,
      backgroundColor: colors.parchment,
      borderWidth: 1,
      borderColor: colors.border,
    },
    rowNeeds: {
      borderLeftWidth: 4,
      borderLeftColor: colors.gold,
    },
    status: {
      ...type.label,
      fontSize: 11,
      lineHeight: 15,
      color: colors.inkSoft,
    },
    statusLimited: {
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
    prompt: {
      ...type.bodySoft,
      fontSize: 14,
      lineHeight: 20,
      marginTop: spacing.xs,
    },
    actions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: spacing.sm,
      marginTop: spacing.sm,
    },
    action: {
      minHeight: 44,
      minWidth: 64,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
    },
    actionPrimary: {
      backgroundColor: colors.sapphire,
      borderColor: colors.sapphire,
    },
    actionText: {
      ...type.button,
      color: colors.sapphireDeep,
    },
    primaryText: {
      ...type.button,
      color: colors.onAccent,
    },
    deleteText: {
      ...type.button,
      color: colors.inkSoft,
    },
    ask: {
      ...type.body,
      fontSize: 14,
    },
    danger: {
      backgroundColor: colors.ember,
      borderColor: colors.ember,
    },
    dangerText: {
      ...type.button,
      color: colors.onAccent,
    },
  }),
);
