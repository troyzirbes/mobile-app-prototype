import { StyleSheet, Text, View } from 'react-native';
import { activityMeta } from '../data/exploreGames';
import { summarizeRound } from '../store/exploreRound';
import type { Exploration } from '../types/demo';
import { fonts, radii, spacing } from '../theme';
import { makeStyles } from '../useTheme';

type Props = {
  exploration: Exploration;
  firstName: string;
};

// The top of "What do you think?": how the round you just played went, so you decide with context.
// Question rounds show each answer side by side; Co-op Board shows what you both kept; Voice Q&A says what you did.
export function RoundResults({ exploration, firstName }: Props) {
  const styles = useStyles();
  const { activity } = exploration;
  if (!activity || exploration.rounds === 0) {
    return null;
  }
  const label = activityMeta(activity).label;
  const kicker = `Round ${exploration.rounds} · ${label}`;
  const answers = exploration.lastRound ?? [];
  const board = exploration.lastBoard;

  if (activity === 'coop' && board) {
    const lockedLine =
      board.lockedBy === 'you'
        ? 'You locked in first, so the board stopped there.'
        : `${firstName} locked in first. That's the boundary, so the board stopped there.`;
    return (
      <View style={styles.card}>
        <Text style={styles.kicker}>{kicker}</Text>
        <Text style={styles.heading} accessibilityRole="header">
          {board.kept.length === 0 ? `Nothing left on "${board.prompt}"` : `${board.prompt}: what you both kept`}
        </Text>
        {board.kept.length > 0 ? <Text style={styles.kept}>{board.kept.join(' · ')}</Text> : null}
        <Text style={styles.body}>{lockedLine}</Text>
        {board.pulledByYou.length > 0 ? (
          <Text style={styles.guess}>You pulled: {board.pulledByYou.join(', ')}</Text>
        ) : null}
        {board.pulledByThem.length > 0 ? (
          <Text style={styles.guess}>
            {firstName} pulled: {board.pulledByThem.join(', ')}
          </Text>
        ) : null}
      </View>
    );
  }

  if (activity === 'voice' || activity === 'coop' || answers.length === 0) {
    const line =
      activity === 'voice'
        ? `You heard ${firstName}'s voice notes and sent one back.`
        : activity === 'coop'
          ? `You and ${firstName} played a Co-op Board.`
          : `You played ${label} with ${firstName}.`;
    return (
      <View style={styles.card}>
        <Text style={styles.kicker}>{kicker}</Text>
        <Text style={styles.heading}>{line}</Text>
      </View>
    );
  }

  const summary = summarizeRound(answers);
  const heading =
    summary.percent === null
      ? 'Time ran out on every question'
      : activity === 'never'
        ? `You answered the same way on ${summary.same} of ${summary.answered}`
        : `You and ${firstName} matched on ${summary.same} of ${summary.answered}`;
  // Never Have I Ever doesn't keep score, so it gets no bar.
  const showBar = summary.percent !== null && activity !== 'never';

  return (
    <View style={styles.card}>
      <Text style={styles.kicker}>{kicker}</Text>
      <Text style={styles.heading} accessibilityRole="header">
        {heading}
      </Text>
      {showBar && summary.percent !== null ? (
        <View
          style={styles.track}
          accessibilityRole="progressbar"
          accessibilityLabel={`${summary.percent}% matched`}
          accessibilityValue={{ min: 0, max: 100, now: summary.percent }}
        >
          <View style={[styles.fill, { width: `${summary.percent}%` }]} />
        </View>
      ) : null}
      {summary.guesses > 0 ? (
        <Text style={styles.body}>
          You read the room right {summary.rightGuesses} of {summary.guesses} {summary.guesses === 1 ? 'time' : 'times'}.
        </Text>
      ) : null}
      {answers.map((row) => {
        const tag = row.mine === null ? 'Skipped' : row.mine === row.theirs ? 'Same' : 'Different';
        return (
          <View key={row.prompt} style={styles.compare}>
            <Text style={styles.prompt}>{row.prompt}</Text>
            <View style={styles.compareRow}>
              <Text style={[styles.body, styles.compareText]}>
                {`You: ${row.mine ?? '—'} · ${firstName}: ${row.theirs}`}
              </Text>
              <Text style={[styles.tag, tag === 'Same' ? styles.tagSame : null]}>{tag}</Text>
            </View>
            {row.guess !== undefined ? (
              <Text style={styles.guess}>
                {row.guess === null
                  ? 'No guess'
                  : `You guessed ${row.guess}${row.guess === row.theirs ? '. Right!' : '.'}`}
              </Text>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles(({ colors }) =>
  StyleSheet.create({
    card: {
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.card,
      borderRadius: radii.card,
      padding: spacing.lg,
      gap: spacing.sm,
    },
    kicker: {
      fontFamily: fonts.mono,
      fontSize: 11,
      color: colors.muted,
      textTransform: 'uppercase',
    },
    heading: {
      fontFamily: fonts.bodyBold,
      fontSize: 16,
      lineHeight: 22,
      color: colors.ink,
    },
    kept: {
      fontFamily: fonts.display,
      fontSize: 18,
      lineHeight: 26,
      color: colors.ink,
    },
    track: {
      height: 10,
      backgroundColor: colors.line,
      overflow: 'hidden',
    },
    fill: {
      height: '100%',
      backgroundColor: colors.likeStamp,
    },
    body: {
      fontFamily: fonts.body,
      fontSize: 14,
      lineHeight: 20,
      color: colors.ink,
    },
    compare: {
      gap: 2,
      paddingTop: spacing.sm,
      borderTopWidth: 1,
      borderTopColor: colors.line,
    },
    prompt: {
      fontFamily: fonts.bodyBold,
      fontSize: 13,
      color: colors.muted,
    },
    compareRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    compareText: {
      flex: 1,
      minWidth: 0,
    },
    tag: {
      fontFamily: fonts.bodyBold,
      fontSize: 13,
      color: colors.muted,
    },
    tagSame: {
      color: colors.likeStamp,
    },
    guess: {
      fontFamily: fonts.body,
      fontSize: 13,
      lineHeight: 18,
      color: colors.muted,
    },
  }),
);
