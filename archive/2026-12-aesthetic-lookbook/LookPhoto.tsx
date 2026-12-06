import { StyleSheet, Text, View } from 'react-native';
import type { MockProfile } from '../types/demo';
import { fonts, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';
import { Avatar } from './Avatar';

type Props = {
  profile: MockProfile;
  // Speed Running: their photo stays hidden until a voice note or co-op scene.
  hidden: boolean;
  size: number;
  // Grid tiles leave out the caption badge and the quote.
  compact?: boolean;
};

// What a screen reader hears for someone's photo: their own caption and words, never a description of their body.
export function lookPhotoLabel(profile: MockProfile, hidden: boolean): string {
  const words = profile.styleWords.join(', ');
  if (hidden) {
    return `Photo hidden until a voice note or co-op scene. Their style: ${words}.${profile.styleQuote ? ` “${profile.styleQuote}”` : ''}`;
  }
  return [profile.photoPrompt ? `Photo: ${profile.photoPrompt.toLowerCase()}` : 'Photo', profile.styleQuote ? `“${profile.styleQuote}”` : null]
    .filter(Boolean)
    .join('. ');
}

// A square, gold-edged look-book photo. With Speed Running on, a Style Crest stands in:
// their own style words and quote, so they're seen for the look they chose before any photo.
export function LookPhoto({ profile, hidden, size, compact = false }: Props) {
  const styles = useStyles();
  const { colors } = useTheme();
  const label = lookPhotoLabel(profile, hidden);

  if (hidden) {
    return (
      <View accessible accessibilityRole="image" accessibilityLabel={label} style={[styles.crest, { width: size, height: size }]}>
        <View style={styles.crestInner}>
          <Text style={[styles.crestStar, { fontSize: compact ? 22 : 34, lineHeight: compact ? 28 : 42 }]}>✦</Text>
          <Text style={styles.crestKicker}>{compact ? 'Style first' : 'Style-First Reveal'}</Text>
          {!compact && profile.styleQuote ? <Text style={styles.crestQuote}>{`“${profile.styleQuote}”`}</Text> : null}
          <Text style={[styles.crestWords, compact ? styles.crestWordsSmall : null]} numberOfLines={compact ? 2 : 3}>
            {profile.styleWords.slice(0, compact ? 2 : 3).join(' · ')}
          </Text>
          {!compact ? <Text style={styles.crestNote}>Photos after a voice note or co-op</Text> : null}
        </View>
      </View>
    );
  }

  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} style={{ width: size, height: size }}>
      <Avatar name={profile.name} profileId={profile.id} color={profile.photos[0] ?? colors.border} hidden={false} size={size} />
      <View style={styles.innerEdge} pointerEvents="none" />
      {!compact && profile.photoPrompt ? (
        <View style={styles.badge} pointerEvents="none">
          <Text style={styles.badgeText}>{profile.photoPrompt}</Text>
        </View>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles(({ colors, type }) =>
  StyleSheet.create({
    innerEdge: {
      ...StyleSheet.absoluteFill,
      margin: 8,
      borderWidth: 1,
      borderColor: colors.goldCore,
      opacity: 0.8,
    },
    badge: {
      position: 'absolute',
      top: 14,
      right: 14,
      maxWidth: '70%',
      backgroundColor: colors.parchment,
      borderWidth: 1,
      borderColor: colors.gold,
      paddingHorizontal: spacing.sm,
      paddingVertical: 3,
    },
    badgeText: {
      ...type.label,
      color: colors.ink,
    },
    crest: {
      backgroundColor: colors.inverse,
      borderWidth: 1.5,
      borderColor: colors.goldCore,
      padding: 5,
    },
    crestInner: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.sm,
      borderWidth: 0.75,
      borderColor: colors.goldLight,
      padding: spacing.md,
    },
    crestStar: {
      color: colors.goldLight,
    },
    crestKicker: {
      ...type.label,
      color: colors.goldLight,
      textAlign: 'center',
    },
    crestQuote: {
      fontFamily: fonts.displayItalic,
      fontSize: 19,
      lineHeight: 26,
      color: colors.onInverse,
      textAlign: 'center',
    },
    crestWords: {
      ...type.body,
      fontSize: 15,
      lineHeight: 21,
      color: colors.onInverse,
      textAlign: 'center',
    },
    crestWordsSmall: {
      fontSize: 13,
      lineHeight: 18,
    },
    crestNote: {
      ...type.bodySoft,
      fontSize: 12,
      lineHeight: 16,
      color: colors.onInverseSoft,
      textAlign: 'center',
    },
  }),
);
