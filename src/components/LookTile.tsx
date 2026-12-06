import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { StyleMatch } from '../store/aesthetic';
import type { StyleWord } from '../types/demo';
import { spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';
import { LookPhoto, lookPhotoLabel } from './LookPhoto';
import { StylePills } from './StylePills';

type Props = {
  match: StyleMatch;
  picked: StyleWord[];
  hidden: boolean;
  width: number;
  onOpen: () => void;
};

// Grid: a minimal look-book tile. Photo, name, match dots, and up to two style words.
export function LookTile({ match, picked, hidden, width, onOpen }: Props) {
  const { colors } = useTheme();
  const styles = useStyles();
  const { profile, shared } = match;
  const slotColors = [colors.slot1, colors.slot2, colors.slot3];
  const first = profile.name.split(' ')[0] ?? profile.name;
  const label = [
    `${first}, ${profile.age}`,
    picked.length > 0 ? `Shares ${shared.length} of ${picked.length} picked styles` : null,
    `Style: ${profile.styleWords.join(', ')}`,
    lookPhotoLabel(profile, hidden),
  ]
    .filter(Boolean)
    .join('. ');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint="Opens their dossier"
      onPress={onOpen}
      style={({ pressed }) => [styles.tile, { width }, pressed ? styles.pressed : null]}
    >
      <LookPhoto profile={profile} hidden={hidden} size={width} compact />
      <View style={styles.nameRow}>
        <Text style={styles.name} numberOfLines={1}>{`${first}, ${profile.age}`}</Text>
        {picked.length > 0 ? (
          <View style={styles.dots}>
            {picked.map((word, slot) =>
              shared.includes(word) ? <View key={word} style={[styles.dot, { backgroundColor: slotColors[slot] }]} /> : null,
            )}
          </View>
        ) : null}
      </View>
      <StylePills words={profile.styleWords} picked={picked} max={2} />
    </Pressable>
  );
}

const useStyles = makeStyles(({ type }) =>
  StyleSheet.create({
    tile: {
      gap: spacing.sm,
    },
    pressed: {
      opacity: 0.85,
    },
    nameRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    name: {
      ...type.heading,
      fontSize: 17,
      lineHeight: 22,
      flexShrink: 1,
    },
    dots: {
      flexDirection: 'row',
      gap: 4,
    },
    dot: {
      width: 9,
      height: 9,
      borderRadius: 5,
    },
  }),
);
