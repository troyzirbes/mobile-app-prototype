import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { discoverProfiles } from '../store/demoState';
import { useAppStore } from '../store/useAppStore';
import type { ConnectIntent, MockProfile } from '../types/demo';
import { fonts, radii, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';
import { ScreenHeading } from './ScreenHeading';
import { SketchButton } from './SketchButton';
import { SketchFrame } from './SketchFrame';

const prompts = [
  'What is a plan that stays easy to leave?',
  'What would you do with an extra hour tonight?',
  'Which part of a night out do you skip on purpose?',
];

const rules = [
  'One prompt, then you choose whether to continue.',
  'Chat, Dates, and IRL Friends save an intent in Exploring.',
  'A direct message opens only after you express consent.',
  'Parting ways leaves you as strangers.',
];

export function AdventureScreen() {
  const { colors } = useTheme();
  const styles = useStyles();
  const data = useAppStore();
  const [phase, setPhase] = useState<'rules' | 'prompt' | 'decision'>('rules');
  const [round, setRound] = useState(0);
  const [answer, setAnswer] = useState('');
  const [seconds, setSeconds] = useState(20);
  const [person, setPerson] = useState<MockProfile | null>(null);
  useEffect(() => {
    if (phase !== 'prompt' || seconds <= 0) {
      return;
    }
    const timer = setTimeout(() => setSeconds((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [phase, seconds]);

  useEffect(() => {
    if (phase === 'prompt' && seconds <= 0) {
      setPhase('decision');
    }
  }, [phase, seconds]);

  const start = (nextRound = round) => {
    const pool = discoverProfiles(data);
    const next = pool[nextRound % Math.max(pool.length, 1)] ?? null;
    setPerson(next);
    setAnswer('');
    setSeconds(20);
    setPhase(next ? 'prompt' : 'rules');
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <ScreenHeading
        title={`Looking for low-stakes excitement, ${data.userName}?`}
        detail="Adventure is the wildcard track. It stays opt-in, and it does not open a chat by itself."
      />
      {!data.adventureEnabled ? (
        <Pressable accessibilityRole="button" onPress={() => data.setSafety({ adventureEnabled: true })} style={styles.button}>
          <Text style={styles.buttonText}>Turn Adventure on</Text>
        </Pressable>
      ) : null}
      {data.adventureEnabled && phase === 'rules' ? (
        <SketchFrame fill={colors.card} seed={5} style={styles.stretch}>
          <View style={styles.stack}>
            <Text style={styles.heading}>Rules of engagement</Text>
            {rules.map((rule) => (
              <Text key={rule} style={styles.item}>
                - {rule}
              </Text>
            ))}
            <SketchButton label="Let's go!" seed={8} onPress={() => start()} />
          </View>
        </SketchFrame>
      ) : null}
      {data.adventureEnabled && phase === 'prompt' && person ? (
        <View style={styles.card}>
          <Text style={styles.heading}>Let's have a kiki, {data.userName}!</Text>
          <Text style={styles.body}>{prompts[round % prompts.length]}</Text>
          <Text style={styles.timer}>{seconds > 0 ? `${seconds}s left` : "Time's almost up"}</Text>
          <TextInput
            value={answer}
            onChangeText={setAnswer}
            placeholder="Answer"
            placeholderTextColor={colors.muted}
            style={styles.input}
          />
          <Pressable
            accessibilityRole="button"
            onPress={() => setPhase('decision')}
            style={styles.button}
          >
            <Text style={styles.buttonText}>Submit</Text>
          </Pressable>
        </View>
      ) : null}
      {data.adventureEnabled && phase === 'decision' && person ? (
        <View style={styles.card}>
          <Text style={styles.heading}>What do you think, {data.userName}?</Text>
          <Text style={styles.body}>Do you want to continue with {person.name}?</Text>
          <View style={styles.row}>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                const nextRound = round + 1;
                setRound(nextRound);
                start(nextRound);
              }}
              style={styles.secondary}
            >
              <Text style={styles.secondaryText}>Propose Another Round</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setPerson(null);
                setPhase('rules');
              }}
              style={styles.secondary}
            >
              <Text style={styles.secondaryText}>Thanks, but no further action</Text>
            </Pressable>
          </View>
          <Text style={styles.heading}>Or connect with intent</Text>
          <View style={styles.row}>
            {(['Chat', 'Dates', 'IRL Friends'] as ConnectIntent[]).map((intent) => (
              <Pressable
                key={intent}
                accessibilityRole="button"
                onPress={() => data.connectWithIntent(person.id, intent)}
                style={styles.secondary}
              >
                <Text style={styles.secondaryText}>{intent}</Text>
              </Pressable>
            ))}
          </View>
          <Pressable accessibilityRole="button" onPress={() => data.blockProfile(person.id)} style={styles.danger}>
            <Text style={styles.dangerText}>Report & Block</Text>
          </Pressable>
        </View>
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
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  stretch: {
    alignSelf: 'stretch',
  },
  stack: {
    gap: spacing.sm,
  },
  top: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  prompt: {
    fontFamily: fonts.display,
    flex: 1,
    color: colors.ink,
    fontSize: 22,
    lineHeight: 28,
  },
  info: {
    fontFamily: fonts.bodyBold,
    width: 22,
    height: 22,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.muted,
    color: colors.muted,
    textAlign: 'center',
    overflow: 'hidden',
  },
  help: {
    fontFamily: fonts.body,
    color: colors.muted,
    lineHeight: 20,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  heading: {
    fontFamily: fonts.bodyBold,
    color: colors.ink,
    fontSize: 16,
  },
  body: {
    fontFamily: fonts.body,
    color: colors.ink,
    lineHeight: 20,
  },
  item: {
    fontFamily: fonts.body,
    color: colors.ink,
    lineHeight: 20,
  },
  timer: {
    fontFamily: fonts.bodyBold,
    color: colors.coralDeep,
  },
  input: {
    fontFamily: fonts.body,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.stamp,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    color: colors.ink,
    fontSize: 16,
    lineHeight: 22,
    userSelect: 'text',
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  button: {
    alignSelf: 'flex-start',
    backgroundColor: colors.likeStamp,
    borderRadius: radii.button,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  buttonText: {
    fontFamily: fonts.bodyBold,
    color: colors.onAccent,
  },
  secondary: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.button,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.card,
  },
  secondaryText: {
    fontFamily: fonts.bodyBold,
    color: colors.ink,
  },
  danger: {
    backgroundColor: colors.passStamp,
    borderRadius: radii.button,
    alignItems: 'center',
    padding: spacing.md,
  },
  dangerText: {
    fontFamily: fonts.bodyBold,
    color: colors.onAccent,
  },
  }),
);
