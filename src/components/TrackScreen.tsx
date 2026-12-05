import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { searchTrackMeta } from '../navigation/tracks';
import { discoverProfiles, photosRevealed } from '../store/demoState';
import { profileStyles } from '../store/matching';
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
const interestChips = ['climbing', 'cooking', 'live music', 'night markets', 'museums'];

function chipsFor(track: SearchTrack): string[] {
  return track === 'Aesthetic' ? styleChips : interestChips;
}

function matchesTag(profile: MockProfile, tag: string, track: SearchTrack): boolean {
  if (track === 'Aesthetic') {
    return profileStyles(profile).some((style) => style === tag);
  }
  if (track === 'Activities') {
    return profile.interests.includes(tag) || profile.bounty.toLowerCase().includes(tag);
  }
  return profile.interests.includes(tag);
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
  const pickTrack = track === 'Aesthetic' || track === 'Commonalities' || track === 'Activities' ? track : null;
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
  if (track !== 'Aesthetic' && track !== 'Commonalities' && track !== 'Activities') {
    return null;
  }
  const chipsEngaged = selected.length > 0;
  const meta = searchTrackMeta.find((item) => item.id === track);
  const pool =
    selected.length === 0
      ? []
      : discoverProfiles(data).filter((profile) => {
          const tagFit = selected.some((tag) => matchesTag(profile, tag, track));
          const query = typed.trim().toLowerCase();
          const textFit =
            query.length === 0 ||
            profile.name.toLowerCase().includes(query) ||
            profile.bio.toLowerCase().includes(query) ||
            profile.styleCategory.toLowerCase().includes(query) ||
            profile.interests.some((interest) => interest.includes(query)) ||
            profile.bounty.toLowerCase().includes(query);
          return tagFit && textFit;
        });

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
            setPromptOpen(false);
          }}
        />
      ) : null}
      <SketchField
        value={typed}
        onChangeText={setTyped}
        align="start"
        labelInset={titleInset}
        open={!chipsEngaged && promptOpen}
        onToggle={() => {
          if (chipsEngaged) {
            return;
          }
          setPromptOpen((value) => !value);
        }}
      />
      {selected.length === 0 ? null : pool.length === 0 ? (
        <Text style={styles.help}>Nobody in this track fits those filters and the mutual age and identity rules.</Text>
      ) : (
        <OverlapMap
          tags={selected}
          profiles={pool}
          matches={(profile, tag) => matchesTag(profile, tag, track)}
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
