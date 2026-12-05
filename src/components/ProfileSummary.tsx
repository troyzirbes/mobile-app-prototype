import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { MockProfile } from '../types/demo';
import { colors, fonts, radii, spacing } from '../theme';
import { Avatar } from './Avatar';
import { VoiceNotes } from './VoiceNotes';

type Props = {
  profile: MockProfile;
  hiddenPhoto: boolean;
  verified: boolean;
  mystery: boolean;
  overlap: number | null;
  showBounty: boolean;
  onHeard: () => void;
  children?: ReactNode;
};

export function ProfileSummary({
  profile,
  hiddenPhoto,
  verified,
  mystery,
  overlap,
  showBounty,
  onHeard,
  children,
}: Props) {
  const name = mystery ? 'Wildcard' : `${profile.name}, ${profile.age}`;
  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <Avatar name={profile.name} profileId={profile.id} color={profile.photos[0] ?? colors.pass} hidden={hiddenPhoto || mystery} />
        <View style={styles.meta}>
          <Text style={styles.name}>{name}</Text>
          <Text style={styles.rate}>{profile.responseRate}</Text>
          <Text style={styles.style}>{(profile.styleCategories ?? [profile.styleCategory]).join(' · ')}</Text>
          {verified ? <Text style={styles.verified}>Recently Verified</Text> : null}
          {profile.vibe ? <Text style={styles.vibe}>{profile.vibe}</Text> : null}
        </View>
      </View>
      {overlap !== null ? <Text style={styles.overlap}>{overlap}% lifestyle overlap</Text> : null}
      {showBounty ? <Text style={styles.bounty}>Date bounty · {profile.bounty}</Text> : null}
      {profile.isExplorer && profile.explorerDates ? (
        <Text style={styles.explorer}>Limited Time · {profile.explorerDates}. Not a local resident.</Text>
      ) : null}
      {mystery ? (
        <Text style={styles.bio}>Their name stays hidden until you reveal this wildcard.</Text>
      ) : (
        <Text style={styles.bio}>{profile.bio}</Text>
      )}
      {hiddenPhoto && !mystery ? (
        <Text style={styles.hidden}>Photos stay hidden until a voice note or co-op scenario.</Text>
      ) : null}
      <VoiceNotes prompts={profile.audioPrompts} onHeard={onHeard} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.lg,
    gap: spacing.md,
  },
  top: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  meta: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontFamily: fonts.display,
    color: colors.ink,
    fontSize: 22,
  },
  rate: {
    fontFamily: fonts.bodyBold,
    color: colors.coralDeep,
    fontSize: 13,
  },
  style: {
    fontFamily: fonts.body,
    color: colors.muted,
    fontSize: 13,
  },
  verified: {
    fontFamily: fonts.bodyBold,
    alignSelf: 'flex-start',
    marginTop: spacing.xs,
    backgroundColor: colors.likeStamp,
    color: colors.white,
    overflow: 'hidden',
    borderRadius: radii.chip,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    fontSize: 12,
  },
  vibe: {
    fontFamily: fonts.body,
    color: colors.ink,
    fontSize: 13,
    marginTop: spacing.xs,
  },
  overlap: {
    fontFamily: fonts.bodyBold,
    color: colors.ink,
  },
  bounty: {
    fontFamily: fonts.bodyBold,
    color: colors.ink,
  },
  explorer: {
    fontFamily: fonts.bodyBold,
    color: colors.pass,
  },
  bio: {
    fontFamily: fonts.body,
    color: colors.ink,
    fontSize: 15,
    lineHeight: 21,
  },
  hidden: {
    fontFamily: fonts.body,
    color: colors.muted,
    fontSize: 13,
  },
});
