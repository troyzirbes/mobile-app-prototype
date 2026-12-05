import { Pressable, StyleSheet, Text, View } from 'react-native';
import { demoUser } from '../data/mockData';
import { ENERGY_LIKE } from '../store/energy';
import type { MockProfile } from '../types/demo';
import { fonts, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';
import { Avatar } from './Avatar';

type Props = {
  profile: MockProfile;
  hidden: boolean;
  status: string | null;
  distance: string;
  onClose: () => void;
  onLike: () => void;
  onOpen: () => void;
};

// Tapping someone on the map shows this card first; the full profile is one tap further.
export function MapQuickView({ profile, hidden, status, distance, onClose, onLike, onOpen }: Props) {
  const { colors, type } = useTheme();
  const styles = useStyles();
  const first = profile.name.split(' ')[0] ?? profile.name;
  const shared = profile.interests.filter((interest) => demoUser.interests.includes(interest));
  return (
    <View style={styles.card} accessibilityLabel={`Quick view of ${first}`}>
      <Pressable accessibilityRole="button" accessibilityLabel="Close quick view" hitSlop={10} onPress={onClose} style={styles.close}>
        <Text style={styles.closeText}>✕</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={`Open ${first}'s full profile`} onPress={onOpen} style={styles.top}>
        <Avatar name={profile.name} profileId={profile.id} color={profile.photos[0] ?? colors.pass} hidden={hidden} size={72} />
        <View style={styles.text}>
          <Text style={type.heading}>
            {first}, {profile.age}
          </Text>
          <Text style={[type.label, styles.gold]}>
            {distance}
            {shared.length > 0 ? ` · ${shared.length} in common` : ''}
          </Text>
          {status ? (
            <Text style={styles.status} numberOfLines={2}>
              “{status}”
            </Text>
          ) : (
            <Text style={styles.bio} numberOfLines={2}>
              {profile.bio}
            </Text>
          )}
        </View>
      </Pressable>
      <View style={styles.row}>
        <Pressable accessibilityRole="button" onPress={onLike} style={[styles.button, styles.quiet]}>
          <Text style={styles.quietText}>✦ Like · {ENERGY_LIKE}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={onOpen} style={[styles.button, styles.primary]}>
          <Text style={styles.primaryText}>Full profile</Text>
        </Pressable>
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ colors, type }) =>
  StyleSheet.create({
  card: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: spacing.md,
    backgroundColor: colors.parchment,
    borderWidth: 1,
    borderColor: colors.border,
    borderTopWidth: 2,
    borderTopColor: colors.gold,
    borderRadius: 2,
    padding: spacing.md,
    gap: spacing.md,
    shadowColor: colors.ink,
    shadowOpacity: 0.18,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
  },
  close: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    zIndex: 1,
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    fontFamily: fonts.bodyBold,
    color: colors.inkSoft,
    fontSize: 15,
  },
  top: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingRight: spacing.xl,
  },
  text: {
    flex: 1,
    gap: 3,
  },
  gold: {
    color: colors.gold,
  },
  status: {
    fontFamily: fonts.displayItalic,
    color: colors.ink,
    fontSize: 15,
    lineHeight: 21,
  },
  bio: {
    ...type.bodySoft,
    fontSize: 13,
    lineHeight: 18,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  button: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderRadius: 2,
  },
  quiet: {
    borderWidth: 1,
    borderColor: colors.sapphire,
  },
  quietText: {
    fontFamily: fonts.bodyBold,
    color: colors.sapphire,
  },
  primary: {
    backgroundColor: colors.sapphire,
  },
  primaryText: {
    fontFamily: fonts.bodyBold,
    color: colors.onAccent,
  },
  }),
);
