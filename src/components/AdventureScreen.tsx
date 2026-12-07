import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { stageAdventure, type Comparison } from '../store/adventure';
import { discoverProfiles } from '../store/demoState';
import { useAppStore } from '../store/useAppStore';
import type { ConnectIntent, MockProfile } from '../types/demo';
import { fonts, radii, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';
import { ScreenHeading } from './ScreenHeading';
import { SketchButton } from './SketchButton';
import { SketchFrame } from './SketchFrame';
import { StagedPlayer } from './StagedPlayer';

const comparisonLabel: Record<Comparison, string> = { same: 'Same', close: 'Close', apart: 'Apart', skipped: 'Skipped' };

const rules = [
  'Three quick questions, then you see how you compare and choose whether to continue.',
  'Chat, Dates, and IRL Friends save an intent in Exploring.',
  'A direct message opens only after you express consent.',
  'Parting ways leaves you as strangers.',
];

export function AdventureScreen() {
  const { colors } = useTheme();
  const styles = useStyles();
  const data = useAppStore();
  const [phase, setPhase] = useState<'rules' | 'play' | 'decision'>('rules');
  const [round, setRound] = useState(0);
  const [person, setPerson] = useState<MockProfile | null>(null);
  const first = person ? (person.name.split(' ')[0] ?? person.name) : '';
  // Each round is staged: a scripted round plays out, then the result shows (80% in sync).
  const staged = useMemo(() => stageAdventure(round), [round]);

  const start = (nextRound = round) => {
    const pool = discoverProfiles(data);
    const next = pool[nextRound % Math.max(pool.length, 1)] ?? null;
    setPerson(next);
    setPhase(next ? 'play' : 'rules');
  };

  const result = phase === 'decision' ? staged.result : null;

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
            <SketchButton label="Watch it play" seed={8} onPress={() => start()} />
          </View>
        </SketchFrame>
      ) : null}
      {data.adventureEnabled && phase === 'play' && person ? (
        <View style={styles.card}>
          <Text style={styles.heading}>Let's have a kiki, {data.userName}!</Text>
          <Text style={styles.step}>Three quick questions with {first}</Text>
          <StagedPlayer key={round} beats={staged.beats} theirName={first} onDone={() => setPhase('decision')} />
        </View>
      ) : null}
      {data.adventureEnabled && phase === 'decision' && person && result ? (
        <View style={styles.card}>
          <Text style={styles.heading} accessibilityRole="header">
            {result.percent === null ? `No answers this round` : `You and ${first} are ${result.percent}% in sync`}
          </Text>
          {result.percent === null ? (
            <Text style={styles.body}>The timer ran out on every question. Try another round?</Text>
          ) : (
            <View
              style={styles.track}
              accessibilityRole="progressbar"
              accessibilityLabel={`${result.percent}% in sync`}
              accessibilityValue={{ min: 0, max: 100, now: result.percent }}
            >
              <View style={[styles.fill, { width: `${result.percent}%` }]} />
            </View>
          )}
          {result.items.map((item) => (
            <View key={item.question.prompt} style={styles.compare}>
              <Text style={styles.compareQuestion}>{item.question.prompt}</Text>
              <View style={styles.compareRow}>
                <Text style={[styles.body, styles.compareText]}>
                  {`You: ${item.mine === null ? '—' : (item.question.options[item.mine] ?? '—')} · ${first}: ${item.question.options[item.theirs] ?? '—'}`}
                </Text>
                <Text style={[styles.tag, item.comparison === 'same' ? styles.tagSame : null]}>{comparisonLabel[item.comparison]}</Text>
              </View>
            </View>
          ))}
          <Text style={[styles.heading, styles.ask]}>Do you want to continue with {first}?</Text>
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
              <Text style={styles.secondaryText}>Part ways</Text>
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
  step: {
    fontFamily: fonts.bodyBold,
    color: colors.muted,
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
  compare: {
    gap: 2,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  compareQuestion: {
    fontFamily: fonts.bodyBold,
    color: colors.muted,
    fontSize: 13,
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
    color: colors.muted,
    fontSize: 13,
  },
  tagSame: {
    color: colors.likeStamp,
  },
  ask: {
    marginTop: spacing.sm,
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
