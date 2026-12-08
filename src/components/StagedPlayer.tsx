import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Beat } from '../store/stagedRound';
import { useAppStore } from '../store/useAppStore';
import { fonts, radii, spacing } from '../theme';
import { makeStyles } from '../useTheme';

// A new line of the script appears this often. With Reduce motion on, the whole round shows at once.
const BEAT_MS = 1100;

type Props = {
  beats: Beat[];
  // The other person's first name, shown on their lines.
  theirName: string;
  onDone: () => void;
  // What the banner says, when this isn't a round you'd play (like the private line).
  intro?: string;
  doneLabel?: string;
};

// The demo's rounds (Exploring activities, Adventure) are staged: a short script plays out line by line,
// clearly labeled, so you see how it works without playing both sides. Give it a key per round.
export function StagedPlayer({ beats, theirName, onDone, intro, doneLabel = 'See how it went →' }: Props) {
  const styles = useStyles();
  const reduceMotion = useAppStore((state) => state.reduceMotion);
  const total = beats.length;
  const [shown, setShown] = useState(reduceMotion ? total : 1);
  const done = shown >= total;

  useEffect(() => {
    if (done) {
      return undefined;
    }
    const wait = setTimeout(() => setShown((value) => value + 1), BEAT_MS);
    return () => clearTimeout(wait);
  }, [done, shown]);

  return (
    <View style={styles.wrap}>
      <View style={styles.banner}>
        <Text style={styles.bannerKicker}>Staged demo</Text>
        <Text style={styles.bannerText}>
          {intro ?? "This round plays itself so you can see how it works. With a real match, you'd each play your own side."}
        </Text>
      </View>

      <View style={styles.script} accessibilityLiveRegion="polite">
        {beats.slice(0, shown).map((beat, index) =>
          beat.who === 'note' ? (
            <Text key={`${index}-${beat.text}`} style={[styles.note, index > 0 ? styles.noteGap : null]}>
              {beat.text}
            </Text>
          ) : (
            <View key={`${index}-${beat.text}`} style={styles.beat}>
              <Text style={[styles.who, beat.who === 'them' ? styles.whoThem : null]}>
                {beat.who === 'you' ? 'You' : theirName}
              </Text>
              <Text style={styles.text}>{beat.text}</Text>
              {beat.tag ? (
                <Text style={[styles.tag, beat.tag === 'Same' || beat.tag === 'Right' || beat.tag === 'Close' ? styles.tagGood : null]}>
                  {beat.tag}
                </Text>
              ) : null}
            </View>
          ),
        )}
      </View>

      {done ? (
        <Pressable accessibilityRole="button" onPress={onDone} style={styles.primary}>
          <Text style={styles.primaryText}>{doneLabel}</Text>
        </Pressable>
      ) : (
        <Pressable accessibilityRole="button" onPress={() => setShown(total)} style={styles.secondary}>
          <Text style={styles.secondaryText}>Show the whole round</Text>
        </Pressable>
      )}
    </View>
  );
}

const useStyles = makeStyles(({ colors }) =>
  StyleSheet.create({
    wrap: {
      gap: spacing.lg,
    },
    banner: {
      borderLeftWidth: 3,
      borderLeftColor: colors.gold,
      paddingLeft: spacing.md,
      gap: 2,
    },
    bannerKicker: {
      fontFamily: fonts.mono,
      fontSize: 11,
      textTransform: 'uppercase',
      color: colors.gold,
    },
    bannerText: {
      fontFamily: fonts.body,
      fontSize: 14,
      lineHeight: 20,
      color: colors.ink,
    },
    script: {
      gap: spacing.sm,
    },
    note: {
      fontFamily: fonts.display,
      fontSize: 18,
      lineHeight: 24,
      color: colors.ink,
    },
    noteGap: {
      marginTop: spacing.sm,
    },
    beat: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: spacing.sm,
    },
    who: {
      width: 64,
      fontFamily: fonts.mono,
      fontSize: 11,
      textTransform: 'uppercase',
      color: colors.sapphire,
    },
    whoThem: {
      color: colors.gold,
    },
    text: {
      flex: 1,
      minWidth: 0,
      fontFamily: fonts.body,
      fontSize: 15,
      lineHeight: 21,
      color: colors.ink,
    },
    tag: {
      fontFamily: fonts.bodyBold,
      fontSize: 13,
      color: colors.muted,
    },
    tagGood: {
      color: colors.likeStamp,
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
