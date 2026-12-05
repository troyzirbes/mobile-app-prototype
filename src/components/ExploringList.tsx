import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { explorationFor, isYourTurn, photosRevealed } from '../store/demoState';
import { useAppStore } from '../store/useAppStore';
import type { MockProfile } from '../types/demo';
import { fonts, radii, spacing } from '../theme';
import { makeStyles } from '../useTheme';
import { FilterRow } from './FilterRow';
import { PersonTile } from './PersonTile';
import { ScreenHeading } from './ScreenHeading';

type Filter = 'Everyone' | 'Online now';
const filters: Filter[] = ['Everyone', 'Online now'];

type Props = {
  onOpen: (profileId: string) => void;
};

// Wireframe 10bc: people you've both agreed to explore with. "Your turn with" comes first,
// then everyone you could start something with.
export function ExploringList({ onOpen }: Props) {
  const styles = useStyles();
  const data = useAppStore();
  const [filter, setFilter] = useState<Filter>('Everyone');
  const people = data.learningStageQueue.filter((person) => filter === 'Everyone' || Boolean(person.vibe));
  const yourTurn = people.filter((person) => isYourTurn(data, person.id));
  const startable = people.filter((person) => !isYourTurn(data, person.id));

  const tagFor = (person: MockProfile): string => {
    const exploration = explorationFor(data, person.id);
    if (exploration.decide) {
      return 'Your call';
    }
    if (exploration.proposedBy === 'them') {
      return 'Proposed';
    }
    return person.vibe ? 'Online' : '';
  };

  const tiles = (list: MockProfile[], verb: string) => (
    <View style={styles.grid}>
      {list.map((person) => (
        <PersonTile
          key={person.id}
          profile={person}
          hidden={!photosRevealed(data, person.id)}
          size={64}
          tag={tagFor(person)}
          accessibilityLabel={`${verb} ${person.name}`}
          onPress={() => onOpen(person.id)}
        />
      ))}
    </View>
  );

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <ScreenHeading
        title={`Folks you've given consent to explore with, ${data.userName}.`}
        detail="You both said yes to getting to know each other. Play something together before any messages open. Nothing here costs charisma."
      />
      {!data.likePlusExploration ? (
        <View style={styles.notice}>
          <Text style={styles.noticeText}>
            After a like is set to Direct contact, so new likes open a chat and skip Exploring. People already here can
            still explore. You can change this on My Profile.
          </Text>
          <Pressable accessibilityRole="button" onPress={() => data.goTo('Profile')} hitSlop={8}>
            <Text style={styles.link}>Open My Profile →</Text>
          </Pressable>
        </View>
      ) : null}
      <FilterRow options={filters} value={filter} onChange={setFilter} />
      {data.learningStageQueue.length === 0 ? (
        <Text style={styles.empty}>
          Nobody's here yet. Say Yeah to someone in Interested, or like someone from a search style.
        </Text>
      ) : people.length === 0 ? (
        <Text style={styles.empty}>Nobody in Exploring is online right now.</Text>
      ) : (
        <>
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Your turn with:</Text>
            {yourTurn.length > 0 ? tiles(yourTurn, 'Your turn with') : <Text style={styles.quiet}>Nobody's waiting on you.</Text>}
          </View>
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Start something with:</Text>
            {startable.length > 0 ? tiles(startable, 'Start something with') : <Text style={styles.quiet}>Everyone here is waiting on you above.</Text>}
          </View>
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
    notice: {
      borderLeftWidth: 2,
      borderLeftColor: colors.gold,
      paddingLeft: spacing.md,
      gap: spacing.xs,
    },
    noticeText: {
      fontFamily: fonts.body,
      fontSize: 14,
      lineHeight: 20,
      color: colors.ink,
    },
    link: {
      fontFamily: fonts.bodyBold,
      color: colors.sapphire,
    },
    empty: {
      fontFamily: fonts.body,
      fontSize: 15,
      lineHeight: 22,
      color: colors.muted,
      textAlign: 'center',
    },
    section: {
      gap: spacing.md,
      borderTopWidth: 1,
      borderTopColor: colors.hairline,
      paddingTop: spacing.md,
      borderRadius: radii.card,
    },
    sectionLabel: {
      fontFamily: fonts.bodyBold,
      fontSize: 15,
      color: colors.ink,
    },
    quiet: {
      fontFamily: fonts.body,
      fontSize: 14,
      color: colors.muted,
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: spacing.md,
      rowGap: spacing.md,
    },
  }),
);
