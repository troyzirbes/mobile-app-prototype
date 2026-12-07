import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { activityMeta } from '../data/exploreGames';
import { explorationFor } from '../store/demoState';
import { useAppStore } from '../store/useAppStore';
import type { ExploreActivity, MockProfile, RoundRecord } from '../types/demo';
import { fonts, radii, spacing } from '../theme';
import { makeStyles } from '../useTheme';
import { CoOpBoard } from './CoOpBoard';
import { QuestionGame } from './QuestionGame';
import { VoiceQA } from './VoiceQA';

type Props = {
  profile: MockProfile;
  activity: ExploreActivity;
  onBack: () => void;
  onDone: () => void;
};

// Plays the activity picked on 10bd, then hands off to "What do you think?" (10be).
export function ExploreGame({ profile, activity, onBack, onDone }: Props) {
  const styles = useStyles();
  const finishRound = useAppStore((state) => state.finishRound);
  const meta = activityMeta(activity);
  const firstName = profile.name.split(' ')[0] ?? profile.name;
  const rounds = useAppStore((state) => explorationFor(state, profile.id).rounds);

  const finish = (round: RoundRecord = {}) => {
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
      {activity === 'speed' || activity === 'guess' || activity === 'never' ? (
        <QuestionGame profile={profile} mode={activity} onFinish={(answers) => finish({ lastRound: answers })} />
      ) : null}
      {activity === 'voice' ? <VoiceQA profile={profile} onFinish={() => finish()} /> : null}
      {activity === 'coop' ? (
        <CoOpBoard profile={profile} round={rounds} onFinish={(board) => finish({ lastBoard: board })} />
      ) : null}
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
    card: {
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.card,
      borderRadius: radii.card,
      padding: spacing.lg,
      gap: spacing.md,
    },
    body: {
      fontFamily: fonts.body,
      fontSize: 15,
      lineHeight: 22,
      color: colors.ink,
    },
    primary: {
      alignSelf: 'flex-start',
      backgroundColor: colors.verdant,
      borderRadius: radii.button,
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.md,
    },
    primaryText: {
      fontFamily: fonts.bodyBold,
      color: colors.onAccent,
    },
  }),
);
