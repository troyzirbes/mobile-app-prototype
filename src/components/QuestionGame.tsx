import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { guessQuestions, neverOptions, neverStatements, speedQuestions, type GameQuestion } from '../data/exploreGames';
import { partnerChoice } from '../store/matching';
import type { MockProfile } from '../types/demo';
import { fonts, radii, spacing } from '../theme';
import { makeStyles } from '../useTheme';

export type QuestionMode = 'speed' | 'guess' | 'never';

const THINKING_MS = 1200;
const SPEED_SECONDS = 10;

const decks: Record<QuestionMode, { questions: GameQuestion[]; offset: number }> = {
  speed: { questions: speedQuestions, offset: 0 },
  guess: { questions: guessQuestions, offset: 10 },
  never: {
    questions: neverStatements.map((statement) => ({ prompt: `Never have I ever ${statement}.`, options: neverOptions })),
    offset: 20,
  },
};

type Phase = 'mine' | 'guess' | 'thinking' | 'reveal' | 'done';

type Props = {
  profile: MockProfile;
  mode: QuestionMode;
  onFinish: () => void;
};

// Speed Question Rounds, Read the Room, and Never Have I Ever share one engine:
// a prompt, your answer (and in Read the Room, your guess at theirs), then both answers side by side.
// Their answers are simulated on this device.
export function QuestionGame({ profile, mode, onFinish }: Props) {
  const styles = useStyles();
  const { questions, offset } = decks[mode];
  const firstName = profile.name.split(' ')[0] ?? profile.name;
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>('mine');
  const [mine, setMine] = useState<number | null>(null);
  const [guess, setGuess] = useState<number | null>(null);
  const [seconds, setSeconds] = useState(SPEED_SECONDS);
  const [matches, setMatches] = useState(0);
  const [rightGuesses, setRightGuesses] = useState(0);
  const question = questions[index];
  const theirs = question ? partnerChoice(profile.id, offset + index, question.options.length) : 0;

  // Speed rounds: a ten-second clock per question. Running out counts as a pass.
  useEffect(() => {
    if (mode !== 'speed' || phase !== 'mine') {
      return undefined;
    }
    const timer = setInterval(() => setSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => clearInterval(timer);
  }, [mode, phase, index]);

  useEffect(() => {
    if (mode === 'speed' && phase === 'mine' && seconds === 0) {
      setPhase('thinking');
    }
  }, [mode, phase, seconds]);

  // Their answer arrives after a short pause.
  useEffect(() => {
    if (phase !== 'thinking') {
      return undefined;
    }
    const wait = setTimeout(() => {
      if (mine === theirs) {
        setMatches((value) => value + 1);
      }
      if (guess === theirs) {
        setRightGuesses((value) => value + 1);
      }
      setPhase('reveal');
    }, THINKING_MS);
    return () => clearTimeout(wait);
  }, [phase, mine, guess, theirs]);

  const next = () => {
    if (index + 1 >= questions.length) {
      setPhase('done');
      return;
    }
    setIndex(index + 1);
    setMine(null);
    setGuess(null);
    setSeconds(SPEED_SECONDS);
    setPhase('mine');
  };

  if (phase === 'done' || !question) {
    return (
      <View style={styles.card}>
        <Text style={styles.prompt}>Round complete</Text>
        <Text style={styles.body}>
          {mode === 'never'
            ? `You and ${firstName} answered the same way ${matches} of ${questions.length} times.`
            : `You matched ${firstName} on ${matches} of ${questions.length}.`}
          {mode === 'guess' ? ` You read the room right ${rightGuesses} of ${questions.length} times.` : ''}
        </Text>
        <Pressable accessibilityRole="button" onPress={onFinish} style={styles.primary}>
          <Text style={styles.primaryText}>What do you think? →</Text>
        </Pressable>
      </View>
    );
  }

  const pickOptions = (onPick: (value: number) => void, selected: number | null) => (
    <View style={styles.options}>
      {question.options.map((option, optionIndex) => {
        const on = selected === optionIndex;
        return (
          <Pressable
            key={option}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            onPress={() => onPick(optionIndex)}
            style={[styles.option, on ? styles.optionOn : null]}
          >
            <Text style={[styles.optionText, on ? styles.optionTextOn : null]}>{option}</Text>
          </Pressable>
        );
      })}
    </View>
  );

  return (
    <View style={styles.card}>
      <View style={styles.meta}>
        <Text style={styles.count}>
          {index + 1} of {questions.length}
        </Text>
        {mode === 'speed' && phase === 'mine' ? (
          <Text style={[styles.count, seconds <= 3 ? styles.hurry : null]} accessibilityLiveRegion="polite">
            {seconds}s
          </Text>
        ) : null}
      </View>
      <Text style={styles.prompt}>{question.prompt}</Text>

      {phase === 'mine' ? (
        <>
          <Text style={styles.ask}>Your answer</Text>
          {pickOptions((value) => {
            setMine(value);
            setPhase(mode === 'guess' ? 'guess' : 'thinking');
          }, mine)}
        </>
      ) : null}

      {phase === 'guess' ? (
        <>
          <Text style={styles.ask}>Now guess: what did {firstName} pick?</Text>
          {pickOptions((value) => {
            setGuess(value);
            setPhase('thinking');
          }, guess)}
        </>
      ) : null}

      {phase === 'thinking' ? <Text style={styles.body}>{firstName} is answering…</Text> : null}

      {phase === 'reveal' ? (
        <View style={styles.reveal}>
          <Text style={styles.body}>
            You: {mine === null ? 'Out of time' : question.options[mine]}
          </Text>
          {mode === 'guess' && guess !== null ? <Text style={styles.body}>Your guess: {question.options[guess]}</Text> : null}
          <Text style={styles.body}>
            {firstName}: {question.options[theirs]}
          </Text>
          <Text style={styles.verdict}>
            {mine === null
              ? `Time ran out. ${firstName} went with their gut.`
              : mode === 'guess'
              ? `${guess === theirs ? 'You read the room.' : 'Not quite. Now you know.'} ${mine === theirs ? 'And you agree.' : ''}`
              : mine === theirs
                ? 'Same answer.'
                : 'Different answers. Something to talk about.'}
          </Text>
          <Pressable accessibilityRole="button" onPress={next} style={styles.primary}>
            <Text style={styles.primaryText}>{index + 1 >= questions.length ? 'Finish' : 'Next'}</Text>
          </Pressable>
        </View>
      ) : null}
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
      gap: spacing.md,
    },
    meta: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    count: {
      fontFamily: fonts.mono,
      fontSize: 11,
      color: colors.muted,
      textTransform: 'uppercase',
    },
    hurry: {
      color: colors.emberDeep,
    },
    prompt: {
      fontFamily: fonts.display,
      fontSize: 20,
      lineHeight: 26,
      color: colors.ink,
    },
    ask: {
      fontFamily: fonts.bodyBold,
      fontSize: 14,
      color: colors.muted,
    },
    options: {
      gap: spacing.sm,
    },
    option: {
      borderWidth: 1,
      borderColor: colors.sapphire,
      borderRadius: radii.button,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      backgroundColor: colors.card,
    },
    optionOn: {
      backgroundColor: colors.sapphire,
    },
    optionText: {
      fontFamily: fonts.bodyBold,
      color: colors.ink,
    },
    optionTextOn: {
      color: colors.onAccent,
    },
    body: {
      fontFamily: fonts.body,
      fontSize: 15,
      lineHeight: 22,
      color: colors.ink,
    },
    reveal: {
      gap: spacing.xs,
    },
    verdict: {
      fontFamily: fonts.displayItalic,
      fontSize: 16,
      color: colors.gold,
      marginTop: spacing.xs,
    },
    primary: {
      alignSelf: 'flex-start',
      backgroundColor: colors.verdant,
      borderRadius: radii.button,
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.md,
      marginTop: spacing.sm,
    },
    primaryText: {
      fontFamily: fonts.bodyBold,
      color: colors.onAccent,
    },
  }),
);
