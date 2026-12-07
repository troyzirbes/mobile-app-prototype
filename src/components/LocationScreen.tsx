import { anyTime } from '../data/limitedTime';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { approximateArea, landmarks, milesFrom } from '../data/cityMap';
import { discoverProfiles, photosRevealed } from '../store/demoState';
import { useAppStore } from '../store/useAppStore';
import type { MockProfile } from '../types/demo';
import { fonts, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';
import { DrawerToggle } from './DrawerToggle';
import { activityChips, commonalityChips, LocationFilterPanel } from './LocationFilterPanel';
import { LimitedTimersDrawer } from './LimitedTimersDrawer';
import { LocationStatusPanel } from './LocationStatusPanel';
import { MapQuickView } from './MapQuickView';
import { ScreenHeading } from './ScreenHeading';
import { SketchMap, type MapPerson } from './SketchMap';
import { WheelIcon } from './WheelIcon';

function matchesFilters(profile: MockProfile, selected: string[], statusQuery: string): boolean {
  const chipFit =
    selected.length === 0 ||
    selected.some((chip) => {
      if (commonalityChips.includes(chip)) {
        return profile.interests.includes(chip);
      }
      const activity = activityChips.find((item) => item.label === chip);
      const bounty = profile.bounty.toLowerCase();
      return activity ? activity.words.some((word) => bounty.includes(word)) : false;
    });
  const query = statusQuery.trim().toLowerCase();
  const statusFit = query.length === 0 || (profile.vibe ?? '').toLowerCase().includes(query);
  return chipFit && statusFit;
}

// Wireframes 7a–7c: a map you can drag and zoom, people as soft circles, a quick view on tap,
// and the full profile one tap further (it opens over this screen, so the map stays as you left it).
export function LocationScreen() {
  const { type } = useTheme();
  const styles = useStyles();
  const data = useAppStore();
  const [panel, setPanel] = useState<'none' | 'status' | 'filters'>('none');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const picks = data.trackPicks.Location ?? { selected: [], typed: '' };
  const hidden = (profileId: string) => !photosRevealed(data, profileId);

  const locals = discoverProfiles({ ...data, activeTrack: 'Common Ground' }).filter((profile) =>
    matchesFilters(profile, picks.selected, picks.typed),
  );
  const explorers = data.locationLocalOnly
    ? []
    : // No dates picked means any time: everyone visiting soon.
      discoverProfiles({ ...data, activeTrack: 'Location', explorerDateRange: data.explorerDateRange ?? anyTime() }).filter((profile) =>
        matchesFilters(profile, picks.selected, picks.typed),
      );

  const people: MapPerson[] = locals.map((profile) => ({
    profile,
    ...approximateArea(profile.id),
    hidden: hidden(profile.id),
    status: profile.vibe ?? null,
  }));

  const selectedLocal = people.find((person) => person.profile.id === selectedId);
  const selectedExplorer = explorers.find((profile) => profile.id === selectedId);
  const selected = selectedLocal?.profile ?? selectedExplorer ?? null;
  const distance = selectedLocal
    ? `About ${milesFrom(selectedLocal)} mi away`
    : selectedExplorer
      ? `Limited Time · ${selectedExplorer.explorerDates ?? 'soon'}`
      : '';

  const yourLandmark = data.statusPlace === 'landmark' ? (landmarks.find((item) => item.id === data.statusLandmark) ?? null) : null;
  const filterCount = picks.selected.length + (picks.typed.trim() ? 1 : 0) + (data.locationLocalOnly ? 1 : 0);

  const togglePick = (chip: string) => {
    const next = picks.selected.includes(chip) ? picks.selected.filter((item) => item !== chip) : [...picks.selected, chip];
    data.setTrackPicks('Location', { selected: next });
  };

  return (
    <View style={styles.screen}>
      <View style={styles.top}>
        <ScreenHeading
          title={`Looking for now or later, ${data.userName}?`}
          detail="Drag and pinch to explore. Circles are approximate areas, never exact spots. Limited-Timers stay in their own drawer."
          mark={<WheelIcon track="Location" size={32} />}
        />
        {data.locationStatus ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Edit your status" onPress={() => setPanel('status')} style={styles.status}>
            <Text style={styles.statusText} numberOfLines={1}>
              ✦ {data.locationStatus}
              {yourLandmark ? ` · ${yourLandmark.name}` : ''}
            </Text>
          </Pressable>
        ) : null}
        <View style={styles.actions}>
          <DrawerToggle
            label={data.locationStatus ? 'Edit status' : 'Add a status'}
            open={panel === 'status'}
            onPress={() => setPanel(panel === 'status' ? 'none' : 'status')}
          />
          <DrawerToggle
            label={filterCount > 0 ? `Filters · ${filterCount}` : 'Filters'}
            open={panel === 'filters'}
            onPress={() => setPanel(panel === 'filters' ? 'none' : 'filters')}
          />
        </View>
      </View>

      <View style={styles.mapArea}>
        {data.locationEnabled ? (
          <>
            <SketchMap
              people={people}
              selectedId={selectedId}
              onSelect={setSelectedId}
              yourStatus={data.statusPlace === 'none' ? null : data.locationStatus || null}
              yourLandmark={yourLandmark}
              showYou
            />
            {people.length === 0 ? (
              <View style={styles.empty}>
                <Text style={styles.emptyText}>No one nearby matches these filters.</Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => data.setTrackPicks('Location', { selected: [], typed: '' })}
                >
                  <Text style={styles.emptyLink}>Clear filters</Text>
                </Pressable>
              </View>
            ) : null}
            {selected ? (
              <MapQuickView
                profile={selected}
                hidden={hidden(selected.id)}
                status={selected.vibe ?? null}
                distance={distance}
                onClose={() => setSelectedId(null)}
                onLike={() => {
                  if (data.sendLike(selected.id, null)) {
                    setSelectedId(null);
                  }
                }}
                onOpen={() => data.openPerson(selected.id)}
              />
            ) : data.locationLocalOnly ? null : (
              <LimitedTimersDrawer
                limitedTimers={explorers}
                isHidden={hidden}
                hasDates={data.explorerDateRange !== null}
                onSelect={setSelectedId}
              />
            )}
          </>
        ) : (
          <View style={styles.off}>
            <Text style={type.heading}>Your location is off</Text>
            <Text style={type.bodySoft}>While it's off, nobody sees you on the map, and the map stays hidden for you too.</Text>
            <Pressable accessibilityRole="button" onPress={() => data.setSafety({ locationEnabled: true })} style={styles.offButton}>
              <Text style={styles.offButtonText}>Turn location on</Text>
            </Pressable>
          </View>
        )}

        {panel === 'status' ? (
          <LocationStatusPanel
            status={data.locationStatus}
            place={data.statusPlace}
            landmark={data.statusLandmark}
            onClose={() => setPanel('none')}
            onSubmit={(status, place, landmark) => {
              data.setLocationStatus(status);
              data.setStatusPlace(place, landmark);
              setPanel('none');
            }}
          />
        ) : null}
        {panel === 'filters' ? (
          <LocationFilterPanel
            localOnly={data.locationLocalOnly}
            selected={picks.selected}
            statusQuery={picks.typed}
            dateStart={data.explorerDateRange?.startDate ?? null}
            onLocalOnly={data.setLocationLocalOnly}
            onToggle={togglePick}
            onStatusQuery={(typed) => data.setTrackPicks('Location', { typed })}
            onDates={data.setExplorerDateRange}
            onClear={() => {
              data.setTrackPicks('Location', { selected: [], typed: '' });
              data.setLocationLocalOnly(false);
            }}
            onClose={() => setPanel('none')}
          />
        ) : null}
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ colors }) =>
  StyleSheet.create({
  screen: {
    flex: 1,
    minHeight: 0,
  },
  top: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
  },
  status: {
    alignSelf: 'flex-start',
    maxWidth: '100%',
    borderWidth: 1,
    borderColor: colors.goldCore,
    backgroundColor: colors.parchment,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: 2,
  },
  statusText: {
    fontFamily: fonts.bodyMedium,
    color: colors.ink,
    fontSize: 13,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.xl,
  },
  mapArea: {
    flex: 1,
    minHeight: 0,
    borderTopWidth: 1,
    borderTopColor: colors.hairline,
  },
  empty: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.md,
    right: 64,
    backgroundColor: colors.inverse,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  emptyText: {
    fontFamily: fonts.body,
    color: colors.onInverse,
    fontSize: 13,
    flexShrink: 1,
  },
  emptyLink: {
    fontFamily: fonts.bodyBold,
    color: colors.goldLight,
    fontSize: 13,
  },
  off: {
    flex: 1,
    padding: spacing.xl,
    gap: spacing.md,
    justifyContent: 'center',
  },
  offButton: {
    alignSelf: 'flex-start',
    backgroundColor: colors.sapphire,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: 2,
  },
  offButtonText: {
    fontFamily: fonts.bodyBold,
    color: colors.onAccent,
  },
  }),
);
