import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, spacing } from '../theme';

// A small named cluster inside a section, like "Comfort" or "Privacy".
export function SettingGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.group}>
      <Text style={styles.title}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    gap: spacing.md,
  },
  title: {
    fontFamily: fonts.displayItalic,
    fontSize: 17,
    color: colors.inkSoft,
  },
});
