import { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { demoUser } from '../data/mockData';
import { discoverProfiles, hubNews, photosRevealed } from '../store/demoState';
import { findYourGuild } from '../store/matchmaker';
import { useAppStore } from '../store/useAppStore';
import { fonts, spacing } from '../theme';
import { makeStyles } from '../useTheme';
import { BuzzLines } from './BuzzLines';
import { GuildList } from './GuildList';
import { SearchStyleGrid } from './SearchStyleGrid';
import { SketchField } from './SketchField';

export function HomeScreen() {
  const styles = useStyles();
  const data = useAppStore();
  const [draft, setDraft] = useState(data.guildRequest);

  // Locals only: Limited-Timers have their own drawer on the map. Liked, skipped, and blocked people drop out.
  const pool = discoverProfiles({ ...data, activeTrack: 'Common Ground' });
  const guild = data.guildRequest ? findYourGuild(data.guildRequest, pool, demoUser) : null;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.title} accessibilityRole="header">
        Where should we look <Text style={styles.titleAccent}>tonight</Text>, {data.userName}?
      </Text>
      {/* What's waiting for you, so the first screen answers "what do I do here?" */}
      <Text style={styles.sectionLabel}>What's buzzing</Text>
      <BuzzLines news={hubNews(data)} />
      {/* Lead with describing who you hope to meet; browsing by search style is the manual way. */}
      <SketchField
        align="start"
        value={draft}
        onChangeText={setDraft}
        label="Tell us who you hope to meet"
        placeholder="Describe who you’d want in your guild"
        onSubmit={() => data.setGuildRequest(draft)}
      />
      {guild ? (
        <GuildList
          request={data.guildRequest}
          result={guild}
          isHidden={(profileId) => !photosRevealed(data, profileId)}
          onOpen={data.openPerson}
          onClear={() => {
            setDraft('');
            data.setGuildRequest('');
          }}
        />
      ) : (
        <Text style={styles.help}>We'll find your guild: the five people nearby who best fit what you describe.</Text>
      )}
      <Text style={styles.sectionLabel}>Or browse by search style</Text>
      {/* One tap opens a style; the one you used last is marked. */}
      <SearchStyleGrid track={data.activeTrack} onEnter={data.goTo} />
    </ScrollView>
  );
}

const useStyles = makeStyles(({ colors, type }) =>
  StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  title: {
    ...type.title,
  },
  titleAccent: {
    fontFamily: fonts.displayItalic,
    color: colors.sapphireDeep,
  },
  sectionLabel: {
    ...type.label,
    color: colors.gold,
    marginTop: spacing.xs,
  },
  help: {
    color: colors.muted,
    lineHeight: 20,
    textAlign: 'center',
  },
  }),
);
