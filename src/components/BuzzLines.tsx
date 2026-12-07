import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { hubNews } from '../store/demoState';
import { useAppStore } from '../store/useAppStore';
import type { LikesTab, MockProfile } from '../types/demo';
import { fonts, radii, spacing } from '../theme';
import { makeStyles } from '../useTheme';

function firstNames(people: MockProfile[], max = 2): string {
  const names = people.map((person) => person.name.split(' ')[0] ?? person.name);
  if (names.length <= max) {
    return names.length === 2 ? `${names[0]} and ${names[1]}` : (names[0] ?? '');
  }
  return `${names.slice(0, max).join(', ')} and ${names.length - max} more`;
}

type Line = { tab: LikesTab; label: string; text: string; waiting: boolean };

type Props = {
  news: ReturnType<typeof hubNews>;
  // The hub adds a note about the glowing icons; Home leaves it off.
  footnote?: boolean;
};

// What's buzzing, as three plain lines: who's interested, whose turn it is, who wrote.
// Each line opens the place it's about. Shown on the Likes & Connections hub and on Home.
export function BuzzLines({ news, footnote = false }: Props) {
  const styles = useStyles();
  const goTo = useAppStore((state) => state.goTo);

  const lines: Line[] = [
    {
      tab: 'Interested',
      label: 'Interested',
      waiting: news.waitingLikes > 0,
      text:
        news.newLikes.length > 0
          ? `${news.newLikes.length} new ${news.newLikes.length === 1 ? 'person' : 'people'} showed interest: ${firstNames(news.newLikes)}.`
          : news.waitingLikes > 0
            ? `No new likes since your last visit. ${news.waitingLikes} still waiting on a Nope or Yeah.`
            : 'No likes waiting right now.',
    },
    {
      tab: 'Exploring',
      label: 'Exploring',
      waiting: news.turns.length > 0,
      text:
        news.turns.length > 0
          ? `It's your turn with ${firstNames(news.turns)}.`
          : "Nobody's waiting on you. Start something with someone in Exploring.",
    },
    {
      tab: 'Connections',
      label: 'Connections',
      waiting: news.replies.length > 0,
      text:
        news.replies.length > 0
          ? `${firstNames(news.replies.map((chat) => chat.profile))} sent you a message.`
          : "You're caught up with your connections.",
    },
  ];

  return (
    <View style={styles.box}>
      {lines.map((line) => (
        <Pressable
          key={line.tab}
          accessibilityRole="button"
          accessibilityLabel={`${line.label}. ${line.text}`}
          onPress={() => goTo('LikesHub', line.tab)}
          style={styles.line}
        >
          <View style={styles.lineHead}>
            <View style={[styles.dot, line.waiting ? styles.dotOn : null]} />
            <Text style={styles.label}>{line.label}</Text>
            <Text style={styles.arrow}>→</Text>
          </View>
          <Text style={styles.text}>{line.text}</Text>
        </Pressable>
      ))}
      {footnote ? (
        <Text style={styles.footnote}>Glowing icons in the bar below mean something is waiting for you.</Text>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles(({ colors }) =>
  StyleSheet.create({
    box: {
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.card,
      borderRadius: radii.card,
      padding: spacing.lg,
      gap: spacing.md,
    },
    line: {
      gap: 2,
    },
    lineHead: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    dot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      borderWidth: 1,
      borderColor: colors.gold,
    },
    dotOn: {
      backgroundColor: colors.goldLight,
      borderColor: colors.goldCore,
    },
    label: {
      flex: 1,
      fontFamily: fonts.mono,
      fontSize: 11,
      color: colors.muted,
      textTransform: 'uppercase',
    },
    arrow: {
      fontFamily: fonts.bodyBold,
      color: colors.sapphire,
    },
    text: {
      fontFamily: fonts.body,
      fontSize: 15,
      lineHeight: 22,
      color: colors.ink,
    },
    footnote: {
      fontFamily: fonts.body,
      fontSize: 13,
      lineHeight: 19,
      color: colors.muted,
      borderTopWidth: 1,
      borderTopColor: colors.hairline,
      paddingTop: spacing.md,
    },
  }),
);
