import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { demoUser } from '../data/mockData';
import { discoverProfiles, photosRevealed } from '../store/demoState';
import { commonGroundHobbies, rankCommonGround } from '../store/matching';
import { useAppStore } from '../store/useAppStore';
import { fonts, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';
import { GroundCard } from './GroundCard';
import { HobbyChips } from './HobbyChips';
import { WheelIcon } from './WheelIcon';

// Your own interests that Common Ground can match on, first three picked on a first visit.
const yourHobbies = demoUser.interests.filter((hobby) => commonGroundHobbies.includes(hobby));
const firstPicks = yourHobbies.slice(0, 3);

// Common Ground: shared hobbies and real date plans, as a ranked feed of locals.
export function CommonGroundScreen() {
  const { colors } = useTheme();
  const styles = useStyles();
  const data = useAppStore();
  const picks = data.trackPicks['Common Ground'];
  // A first visit starts on your own interests; after that, your picks (even none) are remembered.
  const selected = picks ? picks.selected : firstPicks;
  const typed = picks?.typed ?? '';
  const setSelected = (next: string[]) => data.setTrackPicks('Common Ground', { selected: next, typed });
  const setTyped = (next: string) => data.setTrackPicks('Common Ground', { selected, typed: next });

  // Locals only: Limited-Timers never appear here. Liked, skipped, and blocked people drop out.
  const pool = discoverProfiles({ ...data, activeTrack: 'Common Ground' });
  const ranked = rankCommonGround(pool, selected, typed);
  const searching = typed.trim().length > 0;
  const resetToMine = () => data.setTrackPicks('Common Ground', { selected: firstPicks, typed: '' });

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <View style={styles.eyebrowRow}>
          <Text style={styles.eyebrow}>Common Ground</Text>
          <WheelIcon track="Common Ground" size={32} />
        </View>
        <Text style={styles.subtitle}>
          {'Shared hobbies and real date plans\nBrowsing free · Like 1 ✦ · Intro 3 ✦'}
        </Text>
        <Text style={styles.title} accessibilityRole="header">
          {`Who intrigues you, ${data.userName}?`}
        </Text>
      </View>

      <View style={styles.searchFrame}>
        <View style={styles.searchInner}>
          <TextInput
            value={typed}
            onChangeText={setTyped}
            placeholder="Search names, hobbies, plans"
            placeholderTextColor={colors.inkSoft}
            accessibilityLabel="Search names, hobbies, or plans"
            returnKeyType="search"
            style={styles.search}
          />
          {searching ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Clear search text" hitSlop={8} onPress={() => setTyped('')}>
              <Text style={styles.clear}>×</Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      <HobbyChips hobbies={commonGroundHobbies} starters={firstPicks} selected={selected} onChange={setSelected} />

      {selected.length === 0 && !searching ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Pick a hobby or search to see who you have common ground with.</Text>
          <Pressable accessibilityRole="button" onPress={resetToMine} style={styles.button}>
            <Text style={styles.buttonText}>Reset to my interests</Text>
          </Pressable>
        </View>
      ) : ranked.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>
            {!searching
              ? 'Nobody nearby shares these hobbies right now.'
              : selected.length > 0
                ? `Nobody here matches “${typed.trim()}” with these hobbies.`
                : `Nobody nearby mentions “${typed.trim()}”.`}
          </Text>
          <View style={styles.buttons}>
            {searching ? (
              <Pressable accessibilityRole="button" onPress={() => setTyped('')} style={styles.button}>
                <Text style={styles.buttonText}>Clear search text</Text>
              </Pressable>
            ) : null}
            <Pressable accessibilityRole="button" onPress={resetToMine} style={styles.button}>
              <Text style={styles.buttonText}>Reset to my interests</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <View style={styles.feed}>
          <Text style={styles.count} accessibilityLiveRegion="polite">
            {`${ranked.length} ${ranked.length === 1 ? 'person' : 'people'} · ${ranked.filter((match) => match.hasPlan).length} with a plan`}
          </Text>
          {ranked.map((match) => (
            <GroundCard
              key={match.profile.id}
              match={match}
              picked={selected}
              hidden={!photosRevealed(data, match.profile.id)}
              onOpen={() => data.openPerson(match.profile.id)}
            />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const useStyles = makeStyles(({ colors, type }) =>
  StyleSheet.create({
    screen: {
      flex: 1,
    },
    content: {
      padding: spacing.lg,
      gap: spacing.lg,
      paddingBottom: spacing.xxl,
    },
    header: {
      alignItems: 'center',
      gap: spacing.sm,
    },
    eyebrowRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    eyebrow: {
      ...type.label,
      fontSize: 14,
      lineHeight: 18,
      letterSpacing: 1.5,
      color: colors.sapphireDeep,
    },
    subtitle: {
      ...type.bodySoft,
      fontSize: 13,
      lineHeight: 18,
      textAlign: 'center',
    },
    title: {
      ...type.title,
      textAlign: 'center',
    },
    searchFrame: {
      borderWidth: 1,
      borderColor: colors.gold,
      padding: 3,
      backgroundColor: colors.parchment,
    },
    searchInner: {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1.5,
      borderColor: colors.sapphireDeep,
      paddingHorizontal: spacing.md,
    },
    search: {
      flex: 1,
      minHeight: 44,
      fontFamily: fonts.body,
      fontSize: 15,
      color: colors.ink,
    },
    clear: {
      ...type.heading,
      color: colors.inkSoft,
      paddingHorizontal: spacing.xs,
    },
    feed: {
      gap: spacing.md,
    },
    count: {
      ...type.label,
      color: colors.gold,
    },
    empty: {
      gap: spacing.md,
      alignItems: 'flex-start',
    },
    emptyText: {
      ...type.bodySoft,
    },
    buttons: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
    },
    button: {
      borderWidth: 1,
      borderColor: colors.sapphireDeep,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      minHeight: 44,
      justifyContent: 'center',
    },
    buttonText: {
      ...type.button,
      color: colors.sapphireDeep,
    },
  }),
);
