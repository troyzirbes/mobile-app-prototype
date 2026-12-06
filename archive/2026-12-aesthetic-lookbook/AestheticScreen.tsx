import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { isBlockedSearch, isStyleWord, rankAesthetic } from '../store/aesthetic';
import { discoverProfiles, photosRevealed, type AestheticView } from '../store/demoState';
import { useAppStore } from '../store/useAppStore';
import { fonts, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';
import { LookCard } from './LookCard';
import { LookTile } from './LookTile';
import { StyleChips } from './StyleChips';
import { WheelIcon } from './WheelIcon';

const views: Array<{ id: AestheticView; label: string }> = [
  { id: 'spotlight', label: 'Spotlight' },
  { id: 'grid', label: 'Grid' },
];

// Aesthetic: find people by the style they chose for themselves, as a look-book.
// Style and presentation only: see docs/briefs/aesthetic.md for the guardrails.
export function AestheticScreen() {
  const { colors } = useTheme();
  const styles = useStyles();
  const data = useAppStore();
  const picks = data.trackPicks.Aesthetic;
  const selected = (picks?.selected ?? []).filter(isStyleWord);
  const typed = picks?.typed ?? '';
  const setSelected = (next: string[]) => data.setTrackPicks('Aesthetic', { selected: next, typed });
  const setTyped = (next: string) => data.setTrackPicks('Aesthetic', { selected, typed: next });
  const view = data.aestheticView;
  // The full style list is too tall to dock, so the controls only stick while it's closed.
  const [showAllStyles, setShowAllStyles] = useState(false);
  const largest = data.displaySize === 'largest';

  // Locals only. Liked, skipped, and blocked people drop out.
  const pool = discoverProfiles({ ...data, activeTrack: 'Aesthetic' });
  const blocked = isBlockedSearch(typed);
  const ranked = rankAesthetic(pool, selected, typed);
  const searching = typed.trim().length > 0;

  // Spotlight position. It starts over when the picks or the search change, and stays put otherwise
  // (opening a profile, liking, or skipping someone keeps your place).
  const [index, setIndex] = useState(0);
  const filterKey = `${selected.join('|')}::${typed.trim().toLowerCase()}`;
  useEffect(() => {
    setIndex(0);
  }, [filterKey]);
  const position = ranked.length === 0 ? 0 : Math.min(index, ranked.length - 1);
  const current = ranked[position];

  // A short cross-fade between spotlight cards; instant with Reduce motion.
  const fade = useRef(new Animated.Value(1)).current;
  const step = (delta: number) => {
    if (ranked.length === 0) {
      return;
    }
    const next = (position + delta + ranked.length) % ranked.length;
    setIndex(next);
    if (data.reduceMotion) {
      fade.setValue(1);
      return;
    }
    fade.setValue(0.25);
    Animated.timing(fade, { toValue: 1, duration: 200, useNativeDriver: false }).start();
  };

  const [gridWidth, setGridWidth] = useState(0);
  const columns = largest ? 1 : 2;
  const tileWidth = gridWidth > 0 ? Math.floor((gridWidth - spacing.lg * (columns - 1)) / columns) : 0;

  const clearButtons = (
    <View style={styles.buttons}>
      {searching ? (
        <Pressable accessibilityRole="button" onPress={() => setTyped('')} style={styles.button}>
          <Text style={styles.buttonText}>Clear search text</Text>
        </Pressable>
      ) : null}
      {selected.length > 0 ? (
        <Pressable accessibilityRole="button" onPress={() => setSelected([])} style={styles.button}>
          <Text style={styles.buttonText}>Clear style tags</Text>
        </Pressable>
      ) : null}
    </View>
  );

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      stickyHeaderIndices={showAllStyles ? [] : [1]}
    >
      <View style={styles.header}>
        <View style={styles.eyebrowRow}>
          <Text style={styles.eyebrow}>Aesthetic</Text>
          <WheelIcon track="Aesthetic" size={32} />
        </View>
        <Text style={styles.subtitle}>{'Style, grooming & setting\nBrowsing free · Like 1 ✦ · Intro 3 ✦'}</Text>
        <Text style={styles.title} accessibilityRole="header">
          {`Whose style speaks to you, ${data.userName}?`}
        </Text>
        <View style={styles.rule} />
      </View>

      <View style={styles.controls}>
        <View style={styles.searchFrame}>
          <View style={styles.searchInner}>
            <TextInput
              value={typed}
              onChangeText={setTyped}
              placeholder="Search style words"
              placeholderTextColor={colors.inkSoft}
              accessibilityLabel="Search style words, photo captions, and style quotes"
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
        <StyleChips selected={selected} onChange={setSelected} showAll={showAllStyles} onShowAll={setShowAllStyles} />
        <View accessibilityRole="radiogroup" accessibilityLabel="View" style={styles.segment}>
          {views.map((option) => {
            const on = option.id === view;
            return (
              <Pressable
                key={option.id}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                onPress={() => data.setAestheticView(option.id)}
                style={[styles.segmentItem, on ? styles.segmentOn : null]}
              >
                <Text style={[styles.segmentText, on ? styles.segmentTextOn : null]}>{option.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.results}>
        {blocked ? (
          <View style={styles.notice} accessibilityLiveRegion="polite">
            <Text style={styles.noticeStar}>✦</Text>
            <Text style={styles.noticeText}>
              Aesthetic searches chosen style, not bodies or backgrounds. Try a style word like Minimalist, Tailored, or Outdoorsy.
            </Text>
            {clearButtons}
          </View>
        ) : current === undefined ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText} accessibilityLiveRegion="polite">
              {searching ? `Nobody here describes their style as “${typed.trim()}” yet.` : 'Nobody nearby has picked these styles yet.'}
            </Text>
            {clearButtons}
          </View>
        ) : view === 'spotlight' ? (
          <View style={styles.frame}>
            <View style={styles.pager}>
              <Pressable accessibilityRole="button" accessibilityLabel="Previous person" hitSlop={8} onPress={() => step(-1)} style={styles.pagerButton}>
                <Text style={styles.pagerArrow}>‹</Text>
              </Pressable>
              <Text style={styles.pagerText} accessibilityLiveRegion="polite">{`${position + 1} of ${ranked.length}`}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Next person" hitSlop={8} onPress={() => step(1)} style={styles.pagerButton}>
                <Text style={styles.pagerArrow}>›</Text>
              </Pressable>
            </View>
            <Animated.View style={{ opacity: fade }}>
              <LookCard
                key={current.profile.id}
                match={current}
                picked={selected}
                hidden={!photosRevealed(data, current.profile.id)}
                onOpen={() => data.openPerson(current.profile.id)}
              />
            </Animated.View>
          </View>
        ) : (
          <View style={styles.gridWrap}>
            <Text style={styles.count} accessibilityLiveRegion="polite">
              {`${ranked.length} ${ranked.length === 1 ? 'person' : 'people'}`}
            </Text>
            <View style={styles.grid} onLayout={(event) => setGridWidth(Math.floor(event.nativeEvent.layout.width))}>
              {tileWidth > 0
                ? ranked.map((match) => (
                    <LookTile
                      key={match.profile.id}
                      match={match}
                      picked={selected}
                      hidden={!photosRevealed(data, match.profile.id)}
                      width={tileWidth}
                      onOpen={() => data.openPerson(match.profile.id)}
                    />
                  ))
                : null}
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const useStyles = makeStyles(({ colors, type }) =>
  StyleSheet.create({
    screen: {
      flex: 1,
    },
    content: {
      paddingBottom: spacing.xxl,
    },
    header: {
      alignItems: 'center',
      gap: spacing.sm,
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.lg,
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
    rule: {
      alignSelf: 'stretch',
      height: 3,
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderTopColor: colors.ink,
      borderBottomColor: colors.gold,
      marginTop: spacing.sm,
    },
    // Docks under the status strip when you scroll, so search, chips, and the view switch stay in reach.
    controls: {
      backgroundColor: colors.sky,
      gap: spacing.md,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.hairline,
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
    segment: {
      flexDirection: 'row',
      alignSelf: 'flex-start',
      borderWidth: 1,
      borderColor: colors.ink,
      padding: 3,
      backgroundColor: colors.parchment,
    },
    segmentItem: {
      minHeight: 38,
      minWidth: 96,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: spacing.md,
    },
    segmentOn: {
      backgroundColor: colors.ink,
    },
    segmentText: {
      ...type.body,
      fontSize: 15,
      color: colors.ink,
    },
    segmentTextOn: {
      color: colors.parchment,
    },
    results: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.lg,
    },
    frame: {
      borderWidth: 1,
      borderColor: colors.ink,
      backgroundColor: colors.parchment,
      padding: spacing.md,
      gap: spacing.sm,
    },
    pager: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: spacing.sm,
    },
    pagerButton: {
      minWidth: 36,
      minHeight: 36,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pagerArrow: {
      ...type.title,
      color: colors.gold,
    },
    pagerText: {
      ...type.body,
      fontSize: 16,
      color: colors.ink,
    },
    gridWrap: {
      gap: spacing.md,
    },
    count: {
      ...type.label,
      color: colors.gold,
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: spacing.lg,
      rowGap: spacing.xl,
    },
    notice: {
      borderWidth: 1.5,
      borderColor: colors.gold,
      backgroundColor: colors.parchment,
      padding: spacing.lg,
      gap: spacing.md,
      alignItems: 'center',
    },
    noticeStar: {
      ...type.title,
      color: colors.gold,
    },
    noticeText: {
      ...type.body,
      textAlign: 'center',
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
