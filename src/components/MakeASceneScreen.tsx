import { useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { discoverProfiles, photosRevealed } from '../store/demoState';
import { rankScenes, sceneSuggestions } from '../store/scenes';
import { useAppStore } from '../store/useAppStore';
import { spacing } from '../theme';
import { makeStyles } from '../useTheme';
import { MyScenesList } from './MyScenesList';
import { SceneBuilder } from './SceneBuilder';
import { SceneChooser } from './SceneChooser';
import { SceneCard } from './SceneCard';
import { SceneNudge } from './SceneNudge';
import { WheelIcon } from './WheelIcon';

// A build opened from the nudge remembers that, so Back returns you there instead of to step 1.
type Step = { kind: 'list' } | { kind: 'choose' } | { kind: 'build'; setting: string; fromList?: boolean };

// Make a Scene (replaced Aesthetic, Dec 6, 2026): make your dream date moments,
// then browse other people's as Scene Cards. The scene leads, not the look.
// Balance: you see others' scenes only for the settings you've made yourself.
// Making one is two steps: choose the scene (limited-time ones first), then its mood and your line.
// Three parts, top to bottom: your scenes (a one-line summary; Manage opens Edit and Delete),
// the people who match them, then a nudge to make more (Dec 7, 2026).
export function MakeASceneScreen() {
  const styles = useStyles();
  const data = useAppStore();
  const mine = data.myScenes;
  const [step, setStep] = useState<Step>({ kind: 'list' });
  const [managing, setManaging] = useState(false);
  const scroller = useRef<ScrollView>(null);
  // From the nudge at the bottom: open the step and bring it into view.
  const openFromNudge = (next: Step) => {
    setStep(next);
    scroller.current?.scrollTo({ y: 0, animated: !data.reduceMotion });
  };
  // With no scenes yet, the track opens on step 1.
  const current: Step = step.kind === 'list' && mine.length === 0 ? { kind: 'choose' } : step;
  const editing = current.kind === 'build' ? (mine.find((scene) => scene.setting === current.setting) ?? null) : null;

  // Locals only. Liked, skipped, and blocked people drop out.
  const pool = discoverProfiles({ ...data, activeTrack: 'Make a Scene' });
  const groups = rankScenes(pool, mine);
  const waiting = pool.filter((profile) => profile.scene).length;
  const suggestions = sceneSuggestions(pool, mine);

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

      {/* Your scenes sit above step 1 too, so you can see what's done while you choose the next one. */}
      {mine.length > 0 && current.kind !== 'build' ? (
        <MyScenesList
          scenes={mine}
          open={managing}
          onToggle={() => setManaging(!managing)}
          onEdit={(setting) => setStep({ kind: 'build', setting })}
          onDelete={data.removeScene}
          onAdd={current.kind === 'list' ? () => setStep({ kind: 'choose' }) : undefined}
        />
      ) : null}

      {current.kind === 'choose' ? (
        <SceneChooser
          created={mine.map((scene) => scene.setting)}
          onChoose={(setting) => setStep({ kind: 'build', setting })}
          onCancel={mine.length > 0 ? () => setStep({ kind: 'list' }) : undefined}
        />
      ) : current.kind === 'build' ? (
        <SceneBuilder
          key={current.setting}
          setting={current.setting}
          initial={editing}
          onSave={(scene) => {
            data.saveScene(scene);
            setStep({ kind: 'list' });
          }}
          onBack={() => setStep(editing || current.fromList ? { kind: 'list' } : { kind: 'choose' })}
          onRemove={
            editing
              ? () => {
                  data.removeScene(current.setting);
                  setStep({ kind: 'list' });
                }
              : undefined
          }
        />
      ) : null}

      {mine.length === 0 ? (
        <View style={styles.locked}>
          <Text style={styles.lockedTitle}>Make a scene, see a scene</Text>
          <Text style={styles.lockedBody}>
            {`You'll see other people's scenes for the ones you make. ${waiting} ${waiting === 1 ? 'person nearby has' : 'people nearby have'} made one.`}
          </Text>
        </View>
      ) : current.kind === 'build' ? null : (
        groups.map((group) => (
          <View key={group.mine.setting} style={styles.feed}>
            <Text style={styles.count} accessibilityRole="header" accessibilityLiveRegion="polite">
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
        ))
      )}
      {current.kind === 'list' && mine.length > 0 && suggestions.length > 0 ? (
        <SceneNudge
          suggestions={suggestions}
          onMake={(setting) => openFromNudge({ kind: 'build', setting, fromList: true })}
          onBrowse={() => openFromNudge({ kind: 'choose' })}
        />
      ) : null}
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
    locked: {
      borderWidth: 1.5,
      borderColor: colors.gold,
      borderStyle: 'dashed',
      padding: spacing.lg,
      gap: spacing.sm,
    },
    lockedTitle: {
      ...type.label,
      fontSize: 14,
      lineHeight: 18,
      color: colors.sapphireDeep,
    },
    lockedBody: {
      ...type.bodySoft,
    },
  }),
);
