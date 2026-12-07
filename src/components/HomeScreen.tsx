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
import { SketchField } from './SketchField';
import { AstrolabeDial } from './AstrolabeDial';
import { StyleFocusCard } from './StyleFocusCard';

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
      <Text style={styles.sectionLabel}>Or find someone new</Text>
      {/* Opens on the last style you used; picking another on the dial remembers it. */}
      <StyleFocusCard track={data.activeTrack} onPick={data.setTrack} onEnter={data.goTo} />
      <AstrolabeDial track={data.activeTrack} onPick={data.setTrack} />
      <SketchField
        value={draft}
        onChangeText={setDraft}
        label="Or find your guild"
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
        <Text style={styles.help}>Your guild is the five people nearby who best fit what you describe.</Text>
      )}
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
