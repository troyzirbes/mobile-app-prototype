import { useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { discoverProfiles, photosRevealed } from '../store/demoState';
import { nextScene, rankScenes, scenesToMake } from '../store/scenes';
import { useAppStore } from '../store/useAppStore';
import { spacing } from '../theme';
import { makeStyles } from '../useTheme';
import { MyScenesList } from './MyScenesList';
import { SceneBuilder } from './SceneBuilder';
import { SceneCallout } from './SceneCallout';
import { SceneCard } from './SceneCard';
import { ScenesToMake } from './ScenesToMake';
import { SceneTabs, type SceneTab } from './SceneTabs';
import { WheelIcon } from './WheelIcon';

// Make a Scene (replaced Aesthetic, Dec 6, 2026): make your dream date moments,
// then browse other people's as Scene Cards. The scene leads, not the look.
// Balance: you see others' scenes only for the settings you've made yourself.
// Two tabs (Dec 7, 2026): Your matches (a callout to make one specific scene, then the people),
// and Your scenes (scenes you could make, then the ones you've made, with Edit, Delete, and update prompts).
// Making or editing a scene replaces the tab for a moment; Save or Cancel returns you to that tab.
export function MakeASceneScreen() {
  const styles = useStyles();
  const data = useAppStore();
  const mine = data.myScenes;
  const [tab, setTab] = useState<SceneTab>('matches');
  const [building, setBuilding] = useState<string | null>(null);
  const scroller = useRef<ScrollView>(null);
  const editing = building ? (mine.find((scene) => scene.setting === building) ?? null) : null;

  // Locals only. Liked, skipped, and blocked people drop out.
  const pool = discoverProfiles({ ...data, activeTrack: 'Make a Scene' });
  const groups = rankScenes(pool, mine);
  const matchCount = groups.reduce((total, group) => total + group.matches.length, 0);
  const next = nextScene(pool, mine);

  // Open the builder at the top of the screen, wherever you tapped from.
  const build = (setting: string) => {
    setBuilding(setting);
    scroller.current?.scrollTo({ y: 0, animated: !data.reduceMotion });
  };

  return (
    <ScrollView ref={scroller} style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <View style={styles.eyebrowRow}>
          <Text style={styles.eyebrow}>Make a Scene</Text>
          <WheelIcon track="Make a Scene" size={32} />
        </View>
        <Text style={styles.subtitle}>{'Dream date moments, not looks\nMake a scene to see theirs · Like 1 ✦ · Intro 3 ✦'}</Text>
        <Text style={styles.title} accessibilityRole="header">
          {`Whose scene would you step into, ${data.userName}?`}
        </Text>
      </View>

      {building ? (
        <SceneBuilder
          key={building}
          setting={building}
          initial={editing}
          onSave={(scene) => {
            data.saveScene(scene);
            setBuilding(null);
          }}
          onBack={() => setBuilding(null)}
          onRemove={
            editing
              ? () => {
                  data.removeScene(building);
                  setBuilding(null);
                }
              : undefined
          }
        />
      ) : (
        <>
          <SceneTabs tab={tab} matchCount={matchCount} sceneCount={mine.length} onChange={setTab} />
          {tab === 'matches' ? (
            <>
              {next ? <SceneCallout next={next} first={mine.length === 0} onMake={build} onSeeAll={() => setTab('scenes')} /> : null}
              {mine.length === 0 && !next ? (
                <Text style={styles.empty}>No scenes nearby yet. Make one anyway, and people who make it later will find you.</Text>
              ) : null}
              {groups.map((group) => (
                <View key={group.mine.setting} style={styles.feed}>
                  <Text style={styles.count} accessibilityRole="header">
                    {`${group.mine.setting} · ${group.matches.length === 0 ? 'no one else yet' : `${group.matches.length} ${group.matches.length === 1 ? 'other' : 'others'}`}`}
                  </Text>
                  {group.matches.length === 0 ? (
                    <Text style={styles.empty}>They'll show up here once someone nearby makes this scene too.</Text>
                  ) : (
                    group.matches.map((match) => (
                      <SceneCard
                        key={match.profile.id}
                        match={match}
                        hidden={!photosRevealed(data, match.profile.id)}
                        onOpen={() => data.openPerson(match.profile.id)}
                      />
                    ))
                  )}
                </View>
              ))}
            </>
          ) : (
            <>
              <ScenesToMake scenes={scenesToMake(pool, mine)} onMake={build} />
              <MyScenesList scenes={mine} onEdit={build} onDelete={data.removeScene} />
            </>
          )}
        </>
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
    feed: {
      gap: spacing.lg,
    },
    count: {
      ...type.label,
      color: colors.gold,
    },
    empty: {
      ...type.bodySoft,
    },
  }),
);
