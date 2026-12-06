import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { discoverProfiles, photosRevealed } from '../store/demoState';
import { limitedUntil, rankScenes } from '../store/scenes';
import { useAppStore } from '../store/useAppStore';
import { fonts, spacing } from '../theme';
import { makeStyles } from '../useTheme';
import { SceneBuilder } from './SceneBuilder';
import { SceneCard } from './SceneCard';
import { WheelIcon } from './WheelIcon';

// Make a Scene (replaced Aesthetic, Dec 6, 2026): build your dream date moment,
// then browse other people's as Scene Cards. The scene leads, not the look.
export function MakeASceneScreen() {
  const styles = useStyles();
  const data = useAppStore();
  const mine = data.myScene;
  const [editing, setEditing] = useState(false);
  const building = mine === null || editing;

  // Locals only. Liked, skipped, and blocked people drop out.
  const pool = discoverProfiles({ ...data, activeTrack: 'Make a Scene' });
  const ranked = rankScenes(pool, mine);
  const sameSetting = ranked.filter((match) => match.sharesSetting).length;
  const myUntil = mine ? limitedUntil(mine.setting) : null;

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

      {building ? (
        <SceneBuilder
          initial={mine}
          onSave={(scene) => {
            data.setMyScene(scene);
            setEditing(false);
          }}
          onCancel={mine ? () => setEditing(false) : undefined}
        />
      ) : mine ? (
        <View style={styles.mine}>
          <Text style={styles.mineLabel}>Your scene</Text>
          <Text style={styles.mineScene}>{`${mine.setting} · ${mine.mood}`}</Text>
          {mine.line ? <Text style={styles.mineLine}>{`“${mine.line}”`}</Text> : null}
          {myUntil ? <Text style={styles.mineNote}>{`✦ Limited time · ${myUntil.replace(/ /g, '\u00a0')}`}</Text> : null}
          <Pressable accessibilityRole="button" onPress={() => setEditing(true)} style={styles.edit}>
            <Text style={styles.editText}>Edit my scene</Text>
          </Pressable>
        </View>
      ) : null}

      {ranked.length === 0 ? (
        <Text style={styles.empty}>No scenes nearby right now. Check back after the next new scene drops.</Text>
      ) : (
        <View style={styles.feed}>
          <Text style={styles.count} accessibilityLiveRegion="polite">
            {mine
              ? `${ranked.length} ${ranked.length === 1 ? 'scene' : 'scenes'} · ${sameSetting} in your setting`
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
    mine: {
      backgroundColor: colors.inverse,
      borderWidth: 1,
      borderColor: colors.goldCore,
      padding: spacing.lg,
      gap: spacing.sm,
      alignItems: 'flex-start',
    },
    mineLabel: {
      ...type.label,
      color: colors.goldLight,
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
