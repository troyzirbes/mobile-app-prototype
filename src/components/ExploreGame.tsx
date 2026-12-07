import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { activityMeta } from '../data/exploreGames';
import { explorationFor } from '../store/demoState';
import { stageRound } from '../store/stagedRound';
import { useAppStore } from '../store/useAppStore';
import type { ExploreActivity, MockProfile, RoundRecord } from '../types/demo';
import { fonts, spacing } from '../theme';
import { makeStyles } from '../useTheme';
import { StagedPlayer } from './StagedPlayer';

type Props = {
  profile: MockProfile;
  activity: ExploreActivity;
  onBack: () => void;
  onDone: () => void;
};

// Plays the activity picked on 10bd as a staged round, then hands off to "What do you think?" (10be).
export function ExploreGame({ profile, activity, onBack, onDone }: Props) {
  const styles = useStyles();
  const finishRound = useAppStore((state) => state.finishRound);
  const meta = activityMeta(activity);
  const firstName = profile.name.split(' ')[0] ?? profile.name;
  const rounds = useAppStore((state) => explorationFor(state, profile.id).rounds);

  const staged = useMemo(() => stageRound(activity, profile, rounds), [activity, profile, rounds]);

  const finish = (round: RoundRecord) => {
    finishRound(profile.id, activity, round);
    onDone();
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Pressable accessibilityRole="button" onPress={onBack} hitSlop={8} style={styles.back}>
        <Text style={styles.link}>← Stop and go back</Text>
      </Pressable>
      <View style={styles.head}>
        <Text style={styles.kicker}>With {firstName}</Text>
        <Text style={styles.title}>{meta.label}</Text>
        <Text style={styles.rule}>{meta.rule}</Text>
      </View>
      <StagedPlayer beats={staged.beats} theirName={firstName} onDone={() => finish(staged.record)} />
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
      gap: spacing.lg,
      paddingBottom: spacing.xxl,
    },
    back: {
      alignSelf: 'flex-start',
    },
    link: {
      fontFamily: fonts.bodyBold,
      color: colors.sapphire,
    },
    head: {
      gap: spacing.xs,
    },
    kicker: {
      fontFamily: fonts.mono,
      fontSize: 11,
      color: colors.muted,
      textTransform: 'uppercase',
    },
    title: {
      fontFamily: fonts.display,
      fontSize: 26,
      lineHeight: 32,
      color: colors.ink,
    },
    rule: {
      fontFamily: fonts.body,
      fontSize: 14,
      lineHeight: 20,
      color: colors.muted,
    },
  }),
);
