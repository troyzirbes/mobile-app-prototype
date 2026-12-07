import { Pressable, StyleSheet, Text, View } from 'react-native';
import { spacing } from '../theme';
import { makeStyles } from '../useTheme';

export type SceneTab = 'matches' | 'scenes';

type Props = {
  tab: SceneTab;
  matchCount: number;
  sceneCount: number;
  onChange: (tab: SceneTab) => void;
};

// Make a Scene's two tabs: the people who match your scenes, and your scenes themselves.
// Quiet on purpose: a gold underline marks the open tab, so the content leads.
export function SceneTabs({ tab, matchCount, sceneCount, onChange }: Props) {
  const styles = useStyles();
  const tabs: Array<{ key: SceneTab; label: string }> = [
    { key: 'matches', label: `Your matches · ${matchCount}` },
    { key: 'scenes', label: `Your scenes · ${sceneCount}` },
  ];

  return (
    <View accessibilityRole="tablist" style={styles.bar}>
      {tabs.map((item) => {
        const on = item.key === tab;
        return (
          <Pressable
            key={item.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(item.key)}
            style={[styles.tab, on ? styles.tabOn : null]}
          >
            <Text style={[styles.label, on ? styles.labelOn : null]}>{item.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles(({ colors, type }) =>
  StyleSheet.create({
    bar: {
      flexDirection: 'row',
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    tab: {
      flex: 1,
      minHeight: 48,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: spacing.xs,
      borderBottomWidth: 3,
      borderBottomColor: 'transparent',
      marginBottom: -1,
    },
    tabOn: {
      borderBottomColor: colors.gold,
    },
    label: {
      ...type.button,
      textAlign: 'center',
      color: colors.inkSoft,
    },
    labelOn: {
      color: colors.ink,
    },
  }),
);
