import { Pressable, StyleSheet, Text, View } from 'react-native';
import { contextualNav } from '../navigation/contextualNav';
import { useAppStore } from '../store/useAppStore';
import { colors, fonts, spacing } from '../theme';

export function ContextualNav() {
  const screen = useAppStore((state) => state.activeScreen);
  const likesTab = useAppStore((state) => state.activeLikesTab);
  const goTo = useAppStore((state) => state.goTo);
  const items = contextualNav(screen);
  if (items.length === 0) {
    return null;
  }
  return (
    <View style={styles.bar}>
      {items.map((item) => {
        const selected =
          (item.screen === 'AppInfo' && screen === 'AppInfo') ||
          (item.screen === 'Profile' && screen === 'Profile') ||
          (item.likesTab !== undefined && screen === 'LikesHub' && item.likesTab === likesTab);
        return (
          <Pressable
            key={item.label}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => goTo(item.screen, item.likesTab)}
            style={styles.item}
          >
            <View style={[styles.diamond, selected && styles.diamondOn]} />
            <Text style={[styles.label, selected && styles.labelOn]}>{item.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.hairline,
    backgroundColor: colors.parchment,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: 2,
    minHeight: 44,
  },
  diamond: {
    width: 14,
    height: 14,
    borderWidth: 1.5,
    borderColor: colors.gold,
    backgroundColor: colors.parchment,
    transform: [{ rotate: '45deg' }],
  },
  diamondOn: {
    backgroundColor: colors.goldLight,
    borderColor: colors.gold,
    shadowColor: colors.goldCore,
    shadowOpacity: 0.6,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
  },
  label: {
    color: colors.inkSoft,
    fontFamily: fonts.mono,
    fontSize: 9.5,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  labelOn: {
    color: colors.ink,
  },
});
