import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { activityMeta } from '../data/exploreGames';
import { useAppStore } from '../store/useAppStore';
import type { ExploreActivity, MockProfile, RoundAnswer } from '../types/demo';
import { fonts, radii, spacing } from '../theme';
import { makeStyles } from '../useTheme';
import { CoOpModal } from './CoOpModal';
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
  const [coOpOpen, setCoOpOpen] = useState(activity === 'coop');
  const [coOpDone, setCoOpDone] = useState(false);

  const finish = (answers: RoundAnswer[] = []) => {
    finishRound(profile.id, activity, answers);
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
        <QuestionGame profile={profile} mode={activity} onFinish={finish} />
      ) : null}
      {activity === 'voice' ? <VoiceQA profile={profile} onFinish={() => finish()} /> : null}
      {activity === 'coop' ? (
        <View style={styles.card}>
          <Text style={styles.body}>
            {coOpDone ? `You and ${firstName} finished the scene.` : `A short scene you and ${firstName} solve one move at a time.`}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => (coOpDone ? finish() : setCoOpOpen(true))}
            style={styles.primary}
          >
            <Text style={styles.primaryText}>{coOpDone ? 'What do you think? →' : 'Open the scene'}</Text>
          </Pressable>
        </View>
      ) : null}
      <CoOpModal
        profile={coOpOpen ? profile : null}
        onClose={() => setCoOpOpen(false)}
        onComplete={() => setCoOpDone(true)}
      />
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
