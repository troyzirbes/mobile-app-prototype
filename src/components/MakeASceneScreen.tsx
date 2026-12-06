import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { sceneSettings } from '../data/scenes';
import { discoverProfiles, photosRevealed } from '../store/demoState';
import { limitedUntil, rankScenes } from '../store/scenes';
import { useAppStore } from '../store/useAppStore';
import { fonts, spacing } from '../theme';
import { makeStyles } from '../useTheme';
import { SceneBuilder } from './SceneBuilder';
import { SceneChooser } from './SceneChooser';
import { SceneCard } from './SceneCard';
import { WheelIcon } from './WheelIcon';

type Step = { kind: 'list' } | { kind: 'choose' } | { kind: 'build'; setting: string };

// Make a Scene (replaced Aesthetic, Dec 6, 2026): make your dream date moments,
// then browse other people's as Scene Cards. The scene leads, not the look.
// Making one is two steps: choose the scene (limited-time ones first), then its mood and your line.
export function MakeASceneScreen() {
  const styles = useStyles();
  const data = useAppStore();
  const mine = data.myScenes;
  const [step, setStep] = useState<Step>({ kind: 'list' });
  // With no scenes yet, the track opens on step 1.
  const current: Step = step.kind === 'list' && mine.length === 0 ? { kind: 'choose' } : step;
  const editing = current.kind === 'build' ? (mine.find((scene) => scene.setting === current.setting) ?? null) : null;

  // Locals only. Liked, skipped, and blocked people drop out.
  const pool = discoverProfiles({ ...data, activeTrack: 'Make a Scene' });
  const ranked = rankScenes(pool, mine);
  const sameSetting = ranked.filter((match) => match.sharesSetting).length;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <View style={styles.eyebrowRow}>
          <Text style={styles.eyebrow}>Make a Scene</Text>
          <WheelIcon track="Make a Scene" size={32} />
        </View>
        <Text style={styles.subtitle}>{'Dream date moments, not looks\nBrowsing free · Like 1 ✦ · Intro 3 ✦'}</Text>
        <Text style={styles.title} accessibilityRole="header">
          {`Whose scene would you step into, ${data.userName}?`}
        </Text>
      </View>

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
          onBack={() => setStep(editing ? { kind: 'list' } : { kind: 'choose' })}
          onRemove={
            editing
              ? () => {
                  data.removeScene(current.setting);
                  setStep({ kind: 'list' });
                }
              : undefined
          }
        />
      ) : (
        <View style={styles.mineList}>
          <Text style={styles.mineHeading}>{mine.length === 1 ? 'Your scene' : `Your scenes · ${mine.length}`}</Text>
          {mine.map((scene) => {
            const until = limitedUntil(scene.setting);
            const ended = !until && sceneSettings.some((option) => option.name === scene.setting && option.limited);
            return (
              <View key={scene.setting} style={styles.mine}>
                {until || ended ? (
                  <Text style={styles.mineNote}>{until ? `✦ Limited time · ${until.replace(/ /g, '\u00a0')}` : '✦ Limited time · Ended'}</Text>
                ) : null}
                <Text style={styles.mineScene}>{`${scene.setting} · ${scene.mood}`}</Text>
                {scene.line ? <Text style={styles.mineLine}>{`“${scene.line}”`}</Text> : null}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Edit your ${scene.setting} scene`}
                  onPress={() => setStep({ kind: 'build', setting: scene.setting })}
                  style={styles.edit}
                >
                  <Text style={styles.editText}>Edit</Text>
                </Pressable>
              </View>
            );
          })}
          <Pressable accessibilityRole="button" onPress={() => setStep({ kind: 'choose' })} style={styles.another}>
            <Text style={styles.anotherText}>+ Make another scene</Text>
          </Pressable>
        </View>
      )}

      {ranked.length === 0 ? (
        <Text style={styles.empty}>No scenes nearby right now. Check back after the next new scene drops.</Text>
      ) : (
        <View style={styles.feed}>
          <Text style={styles.count} accessibilityLiveRegion="polite">
            {mine.length > 0
              ? `${ranked.length} ${ranked.length === 1 ? 'scene' : 'scenes'} · ${sameSetting} in your settings`
              : `${ranked.length} ${ranked.length === 1 ? 'scene' : 'scenes'} nearby`}
          </Text>
          {ranked.map((match) => (
            <SceneCard
              key={match.profile.id}
              match={match}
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
    mineList: {
      gap: spacing.md,
    },
    mineHeading: {
      ...type.label,
      color: colors.gold,
    },
    another: {
      minHeight: 44,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderStyle: 'dashed',
      borderColor: colors.gold,
      backgroundColor: colors.parchmentStrong,
    },
    anotherText: {
      ...type.button,
      color: colors.ink,
    },
    mine: {
      backgroundColor: colors.inverse,
      borderWidth: 1,
      borderColor: colors.goldCore,
      padding: spacing.lg,
      gap: spacing.sm,
      alignItems: 'flex-start',
    },
    mineScene: {
      fontFamily: fonts.display,
      fontSize: 22,
      lineHeight: 28,
      color: colors.onInverse,
    },
    mineLine: {
      fontFamily: fonts.displayItalic,
      fontSize: 17,
      lineHeight: 24,
      color: colors.onInverse,
    },
    mineNote: {
      ...type.label,
      color: colors.goldLight,
    },
    edit: {
      minHeight: 44,
      justifyContent: 'center',
      paddingHorizontal: spacing.md,
      borderWidth: 1,
      borderColor: colors.goldCore,
      marginTop: spacing.xs,
    },
    editText: {
      ...type.button,
      color: colors.goldLight,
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
