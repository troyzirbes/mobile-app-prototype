import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { searchTrackMeta } from '../navigation/tracks';
import { discoverProfiles, photosRevealed } from '../store/demoState';
import { commonGroundHobbies, matchesText, profileStyles, sharesGround } from '../store/matching';
import { useAppStore } from '../store/useAppStore';
import type { MockProfile, SearchTrack, StyleCategory } from '../types/demo';
import { fonts, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';
import { ChoiceSquares } from './ChoiceSquares';
import { DrawerToggle } from './DrawerToggle';
import { OverlapMap } from './OverlapMap';
import { ScreenHeading } from './ScreenHeading';
import { SketchField } from './SketchField';
import { WheelIcon } from './WheelIcon';

const MAX_CIRCLES = 3;

const styleChips: StyleCategory[] = ['Athletic', 'Alternative', 'Minimalist', 'High-Fashion', 'Outdoorsy'];

function chipsFor(track: SearchTrack): string[] {
  return track === 'Aesthetic' ? styleChips : commonGroundHobbies;
}

function matchesTag(profile: MockProfile, tag: string, track: SearchTrack): boolean {
  if (track === 'Aesthetic') {
    return profileStyles(profile).some((style) => style === tag);
  }
  // Common Ground: a shared hobby, or a date bounty (an outing someone is already up for) tagged with it.
  return sharesGround(profile, tag);
}

export function TrackScreen() {
  const styles = useStyles();
  const { colors } = useTheme();
  const circleTones = [colors.sapphire, colors.goldLight, colors.twilightInk];
  const data = useAppStore();
  const [filtersOpen, setFiltersOpen] = useState(true);
  const [promptOpen, setPromptOpen] = useState(true);
  const [titleInset, setTitleInset] = useState(0);
  const track = data.activeScreen;
  // Picks are remembered per search style, so switching styles and coming back keeps them.
  const pickTrack = track === 'Aesthetic' || track === 'Common Ground' ? track : null;
  const picks = pickTrack ? data.trackPicks[pickTrack] : undefined;
  const selected = picks?.selected ?? [];
  const typed = picks?.typed ?? '';
  const setSelected = (next: string[]) => {
    if (pickTrack) {
      data.setTrackPicks(pickTrack, { selected: next });
    }
  };
  const setTyped = (next: string) => {
    if (pickTrack) {
      data.setTrackPicks(pickTrack, { typed: next });
    }
  };
  useEffect(() => {
    setPromptOpen(true);
    setFiltersOpen(true);
  }, [track]);
  if (track !== 'Aesthetic' && track !== 'Common Ground') {
    return null;
  }
  const meta = searchTrackMeta.find((item) => item.id === track);
  const query = typed.trim();
  // Typing alone searches too: with no tags picked, the typed words are the only filter.
  const typingOnly = selected.length === 0 && query.length > 0;
  const pool =
    selected.length === 0 && !typingOnly
      ? []
      : discoverProfiles(data).filter(
          (profile) =>
            (typingOnly || selected.some((tag) => matchesTag(profile, tag, track))) && matchesText(profile, query),
        );
  // The overlap map draws one circle per tag; typed words alone get one circle of their own.
  const mapTags = typingOnly ? [query] : selected;
  const mapMatches = (profile: MockProfile, tag: string) =>
    typingOnly ? matchesText(profile, tag) : matchesTag(profile, tag, track);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <ScreenHeading
        title={`${meta?.line ?? track},\n${data.userName}?`}
        detail={meta?.detail ?? ''}
        mark={<WheelIcon track={track} size={32} />}
        onTitleInset={setTitleInset}
      />
      <DrawerToggle
        label={track === 'Aesthetic' ? 'Aesthetics' : 'Filters'}
        open={filtersOpen}
        onPress={() => setFiltersOpen((value) => !value)}
        arrowSide="end"
        inset={titleInset}
      />
      {filtersOpen ? (
        <ChoiceSquares
          options={chipsFor(track)}
          selected={selected}
          tones={circleTones}
          maxSelected={MAX_CIRCLES}
          onToggle={(chip) => {
            if (selected.includes(chip)) {
              const next = selected.filter((item) => item !== chip);
              setSelected(next);
              if (next.length === 0) {
                setPromptOpen(true);
              }
              return;
            }
            if (selected.length >= MAX_CIRCLES) {
              return;
            }
            setSelected([...selected, chip]);
            // Tuck an empty field away to make room for results; never hide words you've typed.
            if (!typed.trim()) {
              setPromptOpen(false);
            }
          }}
        />
      ) : null}
      <SketchField
        value={typed}
        onChangeText={setTyped}
        align="start"
        labelInset={titleInset}
        open={promptOpen}
        onToggle={() => setPromptOpen((value) => !value)}
      />
      {typingOnly && pool.length > 0 ? (
        <Text style={styles.help}>{`${pool.length} ${pool.length === 1 ? 'match' : 'matches'} for “${query}”`}</Text>
      ) : null}
      {selected.length === 0 && !typingOnly ? null : pool.length === 0 ? (
        <Text style={styles.help}>
          {typingOnly ? `Nobody here mentions “${query}” yet. Try another word, or pick a tag above.` : 'Nobody in this track fits those filters and the mutual age and identity rules.'}
        </Text>
      ) : (
        <OverlapMap
          tags={mapTags}
          profiles={pool}
          matches={mapMatches}
          hidden={(profile) => !photosRevealed(data, profile.id)}
          onOpen={data.openPerson}
        />
      )}
    </ScrollView>
  );
}

const useStyles = makeStyles(({ colors }) =>
  StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  help: {
    fontFamily: fonts.body,
    color: colors.muted,
    lineHeight: 20,
  },
  }),
);
