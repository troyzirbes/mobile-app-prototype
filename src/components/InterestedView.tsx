import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { demoUser } from '../data/mockData';
import { photosRevealed } from '../store/demoState';
import { overlapScore } from '../store/matching';
import { useAppStore } from '../store/useAppStore';
import { fonts, spacing } from '../theme';
import { makeStyles } from '../useTheme';
import { FilterRow } from './FilterRow';
import { PersonTile } from './PersonTile';
import { ReplyBar } from './ReplyBar';
import { ScreenHeading } from './ScreenHeading';

type Filter = 'Newest' | 'Most in common' | 'Free now';
const filters: Filter[] = ['Newest', 'Most in common', 'Free now'];

// Wireframe 10ba: everyone who liked you in a grid. Tap a portrait to pick them,
// then Nope or Yeah. "See profile" opens the full profile (10bb) over this screen.
export function InterestedView() {
  const styles = useStyles();
  const data = useAppStore();
  const [filter, setFilter] = useState<Filter>('Newest');
  const [pickedId, setPickedId] = useState<string | null>(null);

  const people = (() => {
    const newestFirst = [...data.incomingLikes].reverse();
    if (filter === 'Most in common') {
      return [...newestFirst].sort(
        (a, b) => overlapScore(demoUser.interests, b.interests) - overlapScore(demoUser.interests, a.interests),
      );
    }
    if (filter === 'Free now') {
      return newestFirst.filter((person) => Boolean(person.vibe));
    }
    return newestFirst;
  })();
  const picked = people.find((person) => person.id === pickedId) ?? people[0];
  const firstName = picked ? (picked.name.split(' ')[0] ?? picked.name) : '';

  // After Nope or Yeah, pick whoever is next in the same spot so you can keep going.
  const answer = (reply: 'nope' | 'yeah') => {
    if (!picked) {
      return;
    }
    const index = people.findIndex((person) => person.id === picked.id);
    const next = people[index + 1] ?? people[index - 1];
    if (reply === 'nope') {
      data.passIncoming(picked.id);
    } else {
      data.reciprocateLike(picked.id);
    }
    setPickedId(next?.id ?? null);
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <ScreenHeading
        title={`Here's who has expressed interest, ${data.userName}.`}
        detail={
          data.likePlusExploration
            ? 'Yeah likes them back for free and moves you both into Exploring. Nope quietly takes them off this list.'
            : 'Yeah likes them back for free and, with Direct contact, opens a chat. Nope quietly takes them off this list.'
        }
      />
      {data.incomingLikes.length === 0 ? (
        <Text style={styles.empty}>Nobody is waiting right now. When someone likes you, they show up here.</Text>
      ) : (
        <>
          {picked ? (
            <View style={styles.pickedBlock}>
              <ReplyBar firstName={firstName} onNope={() => answer('nope')} onYeah={() => answer('yeah')} />
              <Text style={styles.picked}>
                {picked.name}, {picked.age}
                {picked.vibe ? ` · Free now: ${picked.vibe}` : ''}
              </Text>
              <Pressable accessibilityRole="button" onPress={() => data.openPerson(picked.id)} hitSlop={8}>
                <Text style={styles.link}>See {firstName}'s profile →</Text>
              </Pressable>
            </View>
          ) : null}
          <FilterRow options={filters} value={filter} onChange={setFilter} />
          {people.length === 0 ? (
            <Text style={styles.empty}>Nobody who liked you is free right now. Try another filter.</Text>
          ) : (
            <View style={styles.grid}>
              {people.map((person) => (
                <PersonTile
                  key={person.id}
                  profile={person}
                  hidden={!photosRevealed(data, person.id)}
                  size={64}
                  selected={person.id === picked?.id}
                  accessibilityLabel={`Pick ${person.name}`}
                  onPress={() => setPickedId(person.id)}
                />
              ))}
            </View>
          )}
        </>
      )}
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
    empty: {
      fontFamily: fonts.body,
      fontSize: 15,
      lineHeight: 22,
      color: colors.muted,
      textAlign: 'center',
    },
    pickedBlock: {
      alignItems: 'center',
      gap: spacing.xs,
    },
    picked: {
      fontFamily: fonts.display,
      fontSize: 18,
      color: colors.ink,
      textAlign: 'center',
    },
    link: {
      fontFamily: fonts.bodyBold,
      color: colors.sapphire,
      paddingVertical: spacing.xs,
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      columnGap: spacing.md,
      rowGap: spacing.md,
    },
  }),
);
