import { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { searchTrackMeta } from '../navigation/tracks';
import { demoUser } from '../data/mockData';
import { discoverProfiles, photosRevealed } from '../store/demoState';
import { findYourGuild } from '../store/matchmaker';
import { useAppStore } from '../store/useAppStore';
import { colors, spacing } from '../theme';
import { GuildList } from './GuildList';
import { ModeWheel } from './ModeWheel';
import { ScreenHeading } from './ScreenHeading';
import { SketchField } from './SketchField';

export function HomeScreen() {
  const data = useAppStore();
  const [index, setIndex] = useState(0);
  const [draft, setDraft] = useState(data.guildRequest);
  const current = searchTrackMeta[index] ?? searchTrackMeta[0];
  if (!current) {
    return null;
  }

  // Locals only: Limited-Timers have their own drawer on the map. Liked, skipped, and blocked people drop out.
  const pool = discoverProfiles({ ...data, activeTrack: 'Commonalities' });
  const guild = data.guildRequest ? findYourGuild(data.guildRequest, pool, demoUser) : null;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <ScreenHeading
        title={`How do you want to explore today, ${data.userName}?`}
        detail={current.detail}
      />
      {data.accountPaused ? <Text style={styles.help}>Discovery is paused. Profile can turn it back on.</Text> : null}
      <ModeWheel index={index} onChange={setIndex} onOpen={data.goTo} />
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
        <Text style={styles.help}>Say what matters to you and we’ll gather the five people nearby who fit best.</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  help: {
    color: colors.muted,
    lineHeight: 20,
    textAlign: 'center',
  },
});
