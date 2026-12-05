import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { MockProfile } from '../types/demo';
import { fonts, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';
import { Avatar } from './Avatar';

type Props = {
  profile: MockProfile;
  hidden: boolean;
  size: number;
  selected?: boolean;
  // A short tag under the name, like "Online" or "Read the Room".
  tag?: string;
  accessibilityLabel: string;
  onPress: () => void;
};

// One portrait in the Likes & Connections grids, with the first name underneath.
export function PersonTile({ profile, hidden, size, selected = false, tag, accessibilityLabel, onPress }: Props) {
  const { colors } = useTheme();
  const styles = useStyles();
  const first = profile.name.split(' ')[0] ?? profile.name;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.tile, { width: size + 8 }]}
    >
      <View style={[styles.ring, selected ? styles.ringOn : null]}>
        <Avatar name={profile.name} profileId={profile.id} color={profile.photos[0] ?? colors.pass} hidden={hidden} size={size} />
      </View>
      <Text style={[styles.name, selected ? styles.nameOn : null]} numberOfLines={1}>
        {first}
      </Text>
      {tag ? (
        <Text style={styles.tag} numberOfLines={1}>
          {tag}
        </Text>
      ) : null}
    </Pressable>
  );
}

const useStyles = makeStyles(({ colors }) =>
  StyleSheet.create({
    tile: {
      alignItems: 'center',
      gap: 2,
    },
    ring: {
      padding: 2,
      borderWidth: 2,
      borderColor: 'transparent',
      borderRadius: 4,
    },
    ringOn: {
      borderColor: colors.sapphire,
    },
    name: {
      fontFamily: fonts.bodyBold,
      fontSize: 13,
      color: colors.ink,
      marginTop: spacing.xs,
    },
    nameOn: {
      color: colors.sapphire,
    },
    tag: {
      fontFamily: fonts.mono,
      fontSize: 9,
      color: colors.muted,
      textTransform: 'uppercase',
    },
  }),
);
