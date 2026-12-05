import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { hubNews } from '../store/demoState';
import { useAppStore } from '../store/useAppStore';
import type { LikesTab, MockProfile } from '../types/demo';
import { fonts, radii, spacing } from '../theme';
import { makeStyles } from '../useTheme';
import { ScreenHeading } from './ScreenHeading';

function firstNames(people: MockProfile[], max = 2): string {
  const names = people.map((person) => person.name.split(' ')[0] ?? person.name);
  if (names.length <= max) {
    return names.length === 2 ? `${names[0]} and ${names[1]}` : (names[0] ?? '');
  }
  return `${names.slice(0, max).join(', ')} and ${names.length - max} more`;
}

type Line = { tab: LikesTab; label: string; text: string; waiting: boolean };

// Wireframe 10a: "Welcome back, [name]. Here's what's buzzing:" A plain summary of what happened
// since your last visit. Each line opens the place it's about; glowing icons below say the same thing.
export function BuzzView() {
  const styles = useStyles();
  const userName = useAppStore((state) => state.userName);
  const goTo = useAppStore((state) => state.goTo);
  const markHubSeen = useAppStore((state) => state.markHubSeen);
  // Read once on arrival, so the summary doesn't change under you while you read it.
  const [news] = useState(() => hubNews(useAppStore.getState()));

  useEffect(() => {
    markHubSeen();
  }, [markHubSeen]);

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
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <ScreenHeading
        title={`Welcome back, ${userName}. Here's what's buzzing:`}
        detail="A summary of what happened since your last visit. Tap a line to go there."
      />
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
        <Text style={styles.footnote}>Glowing icons in the bar below mean something is waiting for you.</Text>
      </View>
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
    box: {
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.card,
      borderRadius: radii.card,
      padding: spacing.lg,
      gap: spacing.lg,
    },
    line: {
      gap: spacing.xs,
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
