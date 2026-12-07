import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { COOP_ADD_SECONDS, COOP_MAX_ADDS, COOP_WORD_MAX } from '../data/coopBoards';
import { boardForRound, checkAddition, lockBoard, theirAddition, theirPulls } from '../store/coopBoard';
import type { BoardResult, MockProfile } from '../types/demo';
import { fonts, radii, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';

// How long they take between moves on the board, and when their word arrives in the add round.
const THEIR_MOVE_MS = 3500;
// After their last pull they wait this long before locking in, so you have time to pull your own.
const THEIR_LOCK_MS = 12000;
const THEIR_ADD_AT_SECONDS = 12;

type Phase = 'add' | 'board' | 'locked';

type Props = {
  profile: MockProfile;
  // Rounds already played with this person; picks the board.
  round: number;
  onFinish: (result: BoardResult) => void;
};

// Co-op Board: a prompt with many options. First a timed round where you both add a few words,
// then one shared board where either of you pulls away what you're not comfortable with.
// The first to lock in sets the boundary: the board freezes there. Their moves are simulated on this device.
export function CoOpBoard({ profile, round, onFinish }: Props) {
  const styles = useStyles();
  const { colors } = useTheme();
  const board = boardForRound(round);
  const firstName = profile.name.split(' ')[0] ?? profile.name;
  const [phase, setPhase] = useState<Phase>('add');
  const [seconds, setSeconds] = useState(COOP_ADD_SECONDS);
  const [draft, setDraft] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const [yourAdds, setYourAdds] = useState<string[]>([]);
  const [theirAdd, setTheirAdd] = useState<string | null>(null);
  const [pulled, setPulled] = useState<Record<string, 'you' | 'them'>>({});
  const [theirStep, setTheirStep] = useState(0);
  const [news, setNews] = useState<string | null>(null);
  const [result, setResult] = useState<BoardResult | null>(null);

  const options = useMemo(
    () => [...board.options, ...yourAdds, ...(theirAdd ? [theirAdd] : [])],
    [board.options, yourAdds, theirAdd],
  );
  const plan = useMemo(() => (phase === 'add' ? [] : theirPulls(profile.id, round, options)), [phase, profile.id, round, options]);

  // The add round's clock. Their word arrives partway through.
  useEffect(() => {
    if (phase !== 'add') {
      return undefined;
    }
    const timer = setInterval(() => setSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'add') {
      return;
    }
    if (theirAdd === null && seconds <= COOP_ADD_SECONDS - THEIR_ADD_AT_SECONDS) {
      const word = theirAddition(profile.id, round, [...board.options, ...yourAdds]);
      if (word) {
        setTheirAdd(word);
        setNews(`${firstName} added ${word}.`);
      }
    }
    if (seconds === 0) {
      setPhase('board');
      setNews(null);
      setProblem(null);
    }
  }, [phase, seconds, theirAdd, profile.id, round, board.options, yourAdds, firstName]);

  const lockYours = () => {
    setResult(lockBoard(board.prompt, options, pulled, 'you'));
    setPhase('locked');
  };

  // On the board, they make a move every few seconds: pull their next option, or lock in when done.
  useEffect(() => {
    if (phase !== 'board') {
      return undefined;
    }
    const next = plan.slice(theirStep).find((option) => !pulled[option]);
    const wait = setTimeout(() => {
      if (next) {
        setPulled({ ...pulled, [next]: 'them' });
        setTheirStep(plan.indexOf(next) + 1);
        setNews(`${firstName} pulled ${next}.`);
        return;
      }
      setResult(lockBoard(board.prompt, options, pulled, 'them'));
      setPhase('locked');
    }, next ? THEIR_MOVE_MS : THEIR_LOCK_MS);
    return () => clearTimeout(wait);
  }, [phase, plan, theirStep, pulled, firstName, board.prompt, options]);

  const add = () => {
    const check = checkAddition(draft, options);
    if (!check.ok) {
      setProblem(check.reason);
      return;
    }
    setYourAdds([...yourAdds, check.word]);
    setDraft('');
    setProblem(null);
  };

  const canAdd = yourAdds.length < COOP_MAX_ADDS;

  return (
    <View style={styles.wrap}>
      <View style={styles.meta}>
        <Text style={styles.kicker}>{phase === 'add' ? 'Step 1 · Add words' : phase === 'board' ? 'Step 2 · Pull away' : 'Locked in'}</Text>
        {phase === 'add' ? (
          <Text style={[styles.kicker, seconds <= 5 ? styles.hurry : null]} accessibilityLiveRegion="polite">
            {seconds}s
          </Text>
        ) : null}
      </View>
      <Text style={styles.prompt}>{board.prompt}</Text>
      <Text style={styles.body}>
        {phase === 'add'
          ? `Add up to ${COOP_MAX_ADDS} options of your own. ${firstName} can add too.`
          : phase === 'board'
            ? `Tap anything you're not comfortable with to pull it away, for both of you. Lock in when what's left feels right. The first to lock in sets the boundary.`
            : result?.lockedBy === 'you'
              ? `You locked in first. The board stops here.`
              : `${firstName} locked in first. That's the boundary, so the board stops here.`}
      </Text>

      {phase === 'add' ? (
        <View style={styles.addRow}>
          <TextInput
            value={draft}
            onChangeText={(text) => {
              setDraft(text);
              setProblem(null);
            }}
            onSubmitEditing={add}
            editable={canAdd}
            maxLength={COOP_WORD_MAX}
            placeholder={canAdd ? 'A word or two' : 'That’s your two'}
            placeholderTextColor={colors.muted}
            accessibilityLabel="Add an option"
            style={styles.input}
          />
          <Pressable
            accessibilityRole="button"
            disabled={!canAdd}
            onPress={add}
            style={[styles.addButton, canAdd ? null : styles.disabled]}
          >
            <Text style={styles.addText}>Add</Text>
          </Pressable>
        </View>
      ) : null}
      {problem ? <Text style={styles.problem}>{problem}</Text> : null}

      <View style={styles.chips}>
        {options.map((option) => {
          const by = pulled[option];
          const mine = yourAdds.includes(option);
          const theirs = option === theirAdd;
          const live = phase === 'board' && !by;
          return (
            <Pressable
              key={option}
              accessibilityRole="button"
              accessibilityLabel={
                by ? `${option}, pulled by ${by === 'you' ? 'you' : firstName}` : live ? `Pull away ${option}` : option
              }
              accessibilityState={{ disabled: !live }}
              disabled={!live}
              onPress={() => setPulled({ ...pulled, [option]: 'you' })}
              style={[styles.chip, by ? styles.chipPulled : null, live ? styles.chipLive : null]}
            >
              <Text style={[styles.chipText, by ? styles.chipTextPulled : null]}>{option}</Text>
              {by ? <Text style={styles.chipBy}>{by === 'you' ? 'You' : firstName}</Text> : null}
              {!by && (mine || theirs) ? <Text style={styles.chipBy}>{mine ? 'Added by you' : `Added by ${firstName}`}</Text> : null}
            </Pressable>
          );
        })}
      </View>

      {news && phase !== 'locked' ? (
        <Text style={styles.news} accessibilityLiveRegion="polite">
          {news}
        </Text>
      ) : null}

      {phase === 'add' ? (
        <Pressable accessibilityRole="button" onPress={() => setSeconds(0)} style={styles.secondary}>
          <Text style={styles.secondaryText}>I'm done adding</Text>
        </Pressable>
      ) : null}
      {phase === 'board' ? (
        <Pressable accessibilityRole="button" onPress={lockYours} style={styles.primary}>
          <Text style={styles.primaryText}>Lock in what's left</Text>
        </Pressable>
      ) : null}
      {phase === 'locked' && result ? (
        <Pressable accessibilityRole="button" onPress={() => onFinish(result)} style={styles.primary}>
          <Text style={styles.primaryText}>See where you landed →</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles(({ colors }) =>
  StyleSheet.create({
    wrap: {
      gap: spacing.md,
    },
    meta: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    kicker: {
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
      fontSize: 22,
      lineHeight: 28,
      color: colors.ink,
    },
    body: {
      fontFamily: fonts.body,
      fontSize: 14,
      lineHeight: 20,
      color: colors.ink,
    },
    addRow: {
      flexDirection: 'row',
      gap: spacing.sm,
    },
    input: {
      flex: 1,
      minWidth: 0,
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: radii.button,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      fontFamily: fonts.body,
      fontSize: 15,
      color: colors.ink,
      backgroundColor: colors.card,
    },
    addButton: {
      justifyContent: 'center',
      paddingHorizontal: spacing.lg,
      borderRadius: radii.button,
      backgroundColor: colors.sapphire,
    },
    addText: {
      fontFamily: fonts.bodyBold,
      color: colors.onAccent,
    },
    disabled: {
      opacity: 0.5,
    },
    problem: {
      fontFamily: fonts.body,
      fontSize: 13,
      color: colors.emberDeep,
    },
    chips: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
    },
    chip: {
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: radii.button,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      backgroundColor: colors.card,
      alignItems: 'center',
    },
    chipLive: {
      borderColor: colors.sapphire,
    },
    chipPulled: {
      backgroundColor: 'transparent',
      borderStyle: 'dashed',
    },
    chipText: {
      fontFamily: fonts.bodyBold,
      fontSize: 14,
      color: colors.ink,
    },
    chipTextPulled: {
      color: colors.muted,
      textDecorationLine: 'line-through',
    },
    chipBy: {
      fontFamily: fonts.mono,
      fontSize: 9,
      textTransform: 'uppercase',
      color: colors.muted,
    },
    news: {
      fontFamily: fonts.displayItalic,
      fontSize: 15,
      color: colors.gold,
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
    secondary: {
      alignSelf: 'flex-start',
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: radii.button,
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.md,
    },
    secondaryText: {
      fontFamily: fonts.bodyBold,
      color: colors.sapphire,
    },
  }),
);
