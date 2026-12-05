import { Pressable, StyleSheet, Text, View } from 'react-native';
import { contextualNav, type NavItem } from '../navigation/contextualNav';
import { useAppStore } from '../store/useAppStore';
import { fonts, spacing } from '../theme';
import { makeStyles } from '../useTheme';
import type { SearchTrack } from '../types/demo';
import { NavIcon, type NavIconName } from './NavIcon';

const tracks: SearchTrack[] = ['Aesthetic', 'Commonalities', 'Activities', 'Adventure', 'Location'];

function iconFor(item: NavItem): NavIconName | SearchTrack {
  const track = tracks.find((name) => name === item.screen);
  if (track) {
    return track;
  }
  if (item.screen === 'Home' || item.screen === 'Profile') {
    return item.screen;
  }
  if (item.screen === 'AppInfo') {
    return 'Info';
  }
  if (item.likesTab === 'Exploring' || item.likesTab === 'Connections') {
    return item.likesTab;
  }
  return item.label === 'Interested' ? 'Interested' : 'Likes';
}

export function ContextualNav() {
  const styles = useStyles();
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
            <View style={[styles.iconWrap, selected && styles.iconOn]}>
              <NavIcon name={iconFor(item)} selected={selected} />
            </View>
            <Text style={[styles.label, selected && styles.labelOn]}>{item.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles(({ colors }) =>
  StyleSheet.create({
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
    gap: spacing.xs,
    paddingHorizontal: 2,
    minHeight: 44,
  },
  iconWrap: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconOn: {
    borderRadius: 16,
    backgroundColor: 'rgba(251, 201, 89, 0.28)',
  },
  label: {
    color: colors.inkSoft,
    fontFamily: fonts.mono,
    fontSize: 9,
    letterSpacing: 0,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  labelOn: {
    color: colors.ink,
  },
  }),
);
