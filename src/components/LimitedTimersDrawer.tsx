import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { MockProfile } from '../types/demo';
import { fonts, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';
import { Avatar } from './Avatar';
import { useAppStore } from '../store/useAppStore';
import { DrawerToggle } from './DrawerToggle';
import { InfoBubble } from './InfoBubble';

type Props = {
  limitedTimers: MockProfile[];
  isHidden: (profileId: string) => boolean;
  hasDates: boolean;
  onSelect: (profileId: string) => void;
};

// Wireframe 7c: Limited-Timers (people in town for a Limited Time) aren't on the map.
// They sit in this drawer, for the dates they're here.
export function LimitedTimersDrawer({ limitedTimers, isHidden, hasDates, onSelect }: Props) {
  const { colors, type } = useTheme();
  const styles = useStyles();
  // Opens already expanded when you chose Limited-Timers on Home.
  const [open, setOpen] = useState(() => useAppStore.getState().locationStartView === 'limitedTimers');
  const [info, setInfo] = useState(false);
  return (
    <View style={styles.drawer}>
      <View style={styles.header}>
        <DrawerToggle label={limitedTimers.length > 0 ? `Limited-Timers · ${limitedTimers.length} in town soon` : 'Limited-Timers'} open={open} onPress={() => setOpen(!open)} />
        <InfoBubble open={info} onPress={() => setInfo(!info)} />
      </View>
      {info ? (
        <Text style={styles.note}>In town for a Limited Time, not local residents. They show up only for the dates they're here, and never on the map. Narrow the dates in Filters.</Text>
      ) : null}
      {open ? (
        limitedTimers.length === 0 ? (
          <Text style={styles.note}>
            {hasDates ? 'No Limited-Timers during those dates. Clear the dates in Filters to see everyone visiting soon.' : 'Nobody is visiting in the next two months.'}
          </Text>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.grid}>
            {limitedTimers.map((profile) => (
              <Pressable
                key={profile.id}
                accessibilityRole="button"
                accessibilityLabel={`${profile.name}, Limited Time ${profile.explorerDates ?? ''}. Quick view`}
                onPress={() => onSelect(profile.id)}
                style={styles.person}
              >
                <Avatar
                  name={profile.name}
                  profileId={profile.id}
                  color={profile.photos[0] ?? colors.pass}
                  hidden={isHidden(profile.id)}
                  size={52}
                />
                <Text style={styles.name} numberOfLines={1}>
                  {profile.name.split(' ')[0]}
                </Text>
                <Text style={[type.label, styles.dates]} numberOfLines={1}>
                  {profile.explorerDates}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        )
      ) : null}
    </View>
  );
}

const useStyles = makeStyles(({ colors, type }) =>
  StyleSheet.create({
  drawer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.glass,
    borderTopWidth: 1,
    borderTopColor: colors.hairline,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  note: {
    ...type.bodySoft,
    fontSize: 13,
    lineHeight: 19,
  },
  grid: {
    gap: spacing.md,
    paddingBottom: spacing.xs,
  },
  person: {
    width: 64,
    alignItems: 'center',
    gap: 2,
  },
  name: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.ink,
  },
  dates: {
    fontSize: 8,
    color: colors.gold,
  },
  }),
);
