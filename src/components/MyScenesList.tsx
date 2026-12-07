import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { sceneSettings } from '../data/scenes';
import { limitedUntil } from '../store/scenes';
import type { Scene } from '../types/demo';
import { fonts, spacing } from '../theme';
import { makeStyles } from '../useTheme';

type Props = {
  scenes: Scene[];
  // Collapsed, it's one line of your scene names; Manage opens the rows with Edit and Delete.
  open: boolean;
  onToggle: () => void;
  onEdit: (setting: string) => void;
  onDelete: (setting: string) => void;
  // "+ Make another scene", shown when you're not already choosing one.
  onAdd?: () => void;
};

// Your scenes as a collapsed summary: what's done at a glance, in one line.
// Manage opens the list with Edit and Delete on each; Delete asks once, in place, before it removes anything.
export function MyScenesList({ scenes, open, onToggle, onEdit, onDelete, onAdd }: Props) {
  const styles = useStyles();
  const [confirming, setConfirming] = useState<string | null>(null);

  return (
    <View style={styles.wrap}>
      <View style={styles.headerRow}>
        <Text style={styles.heading} accessibilityRole="header">
          {`Your scenes · ${scenes.length}`}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={open ? 'Done managing your scenes' : 'Manage your scenes'}
          accessibilityState={{ expanded: open }}
          onPress={() => {
            setConfirming(null);
            onToggle();
          }}
          style={styles.toggle}
        >
          <Text style={styles.toggleText}>{open ? 'Done ▴' : 'Manage ▾'}</Text>
        </Pressable>
      </View>
      {open ? null : <Text style={styles.summary}>{scenes.map((scene) => scene.setting).join(' · ')}</Text>}
      {(open ? scenes : []).map((scene, index) => {
        const until = limitedUntil(scene.setting);
        const limited = sceneSettings.some((option) => option.name === scene.setting && option.limited);
        const status = until ? `✦ Limited · ${until}` : limited ? 'Limited · Ended' : 'Everyday';
        const asking = confirming === scene.setting;
        return (
          <View key={scene.setting} style={[styles.row, index > 0 ? styles.rowDivider : null]}>
            <Text style={[styles.status, until ? styles.statusLimited : null]}>{status}</Text>
            <Text style={styles.title}>{`${scene.setting} · ${scene.mood}`}</Text>
            {scene.line ? (
              <Text style={styles.line} numberOfLines={1}>
                {`“${scene.line}”`}
              </Text>
            ) : (
              <Text style={styles.noLine}>No line yet</Text>
            )}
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
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Edit your ${scene.setting} scene`}
                  onPress={() => onEdit(scene.setting)}
                  style={styles.action}
                >
                  <Text style={styles.actionText}>Edit</Text>
                </Pressable>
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
      {onAdd ? (
        <Pressable accessibilityRole="button" onPress={onAdd} style={styles.add}>
          <Text style={styles.addText}>+ Make another scene</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles(({ colors, type }) =>
  StyleSheet.create({
    wrap: {
      backgroundColor: colors.inverse,
      borderWidth: 1,
      borderColor: colors.goldCore,
      padding: spacing.md,
      gap: spacing.sm,
    },
    headerRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.sm,
    },
    heading: {
      ...type.label,
      color: colors.goldLight,
    },
    toggle: {
      minHeight: 44,
      justifyContent: 'center',
      paddingHorizontal: spacing.xs,
    },
    toggleText: {
      ...type.button,
      color: colors.goldLight,
    },
    summary: {
      fontFamily: fonts.display,
      fontSize: 18,
      lineHeight: 24,
      color: colors.onInverse,
    },
    row: {
      gap: 2,
      paddingVertical: spacing.sm,
    },
    rowDivider: {
      borderTopWidth: 1,
      borderTopColor: colors.onInverseSoft,
    },
    status: {
      ...type.label,
      fontSize: 11,
      lineHeight: 15,
      color: colors.onInverseSoft,
    },
    statusLimited: {
      color: colors.goldLight,
    },
    title: {
      fontFamily: fonts.display,
      fontSize: 19,
      lineHeight: 25,
      color: colors.onInverse,
    },
    line: {
      fontFamily: fonts.displayItalic,
      fontSize: 15,
      lineHeight: 21,
      color: colors.onInverse,
    },
    noLine: {
      ...type.bodySoft,
      fontSize: 13,
      lineHeight: 18,
      color: colors.onInverseSoft,
    },
    actions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: spacing.sm,
      marginTop: spacing.xs,
    },
    action: {
      minHeight: 40,
      minWidth: 64,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: spacing.md,
      borderWidth: 1,
      borderColor: colors.goldCore,
    },
    actionText: {
      ...type.button,
      color: colors.goldLight,
    },
    deleteText: {
      ...type.button,
      color: colors.onInverseSoft,
    },
    ask: {
      ...type.body,
      fontSize: 14,
      color: colors.onInverse,
    },
    danger: {
      backgroundColor: colors.ember,
      borderColor: colors.ember,
    },
    dangerText: {
      ...type.button,
      color: colors.onAccent,
    },
    add: {
      minHeight: 44,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderStyle: 'dashed',
      borderColor: colors.goldLight,
      marginTop: spacing.xs,
    },
    addText: {
      ...type.button,
      color: colors.goldLight,
    },
  }),
);
