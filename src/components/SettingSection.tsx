import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { spacing } from '../theme';
import { makeStyles } from '../useTheme';

// A titled block of settings with a hairline under the title (wireframe 9).
export function SettingSection({ title, children }: { title: string; children: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.section}>
      <View style={styles.head}>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.rule} />
      </View>
      {children}
    </View>
  );
}

const useStyles = makeStyles(({ colors, type }) =>
  StyleSheet.create({
  section: {
    gap: spacing.lg,
    marginTop: spacing.lg,
  },
  head: {
    gap: spacing.sm,
  },
  title: {
    ...type.label,
    color: colors.gold,
  },
  rule: {
    height: 1,
    backgroundColor: colors.hairline,
  },
  }),
);
