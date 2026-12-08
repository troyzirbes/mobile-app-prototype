import { Pressable, StyleSheet, Text, View } from 'react-native';
import { searchTrackMeta } from '../navigation/tracks';
import type { SearchTrack } from '../types/demo';
import { radii, spacing } from '../theme';
import { makeStyles } from '../useTheme';
import { WheelIcon } from './WheelIcon';

type Props = {
  // The style used last, marked so coming back to Home shows where you were.
  track: SearchTrack;
  onEnter: (track: SearchTrack) => void;
};

// The four search styles as four cards. One tap opens a style: no picking first, no dial.
export function SearchStyleGrid({ track, onEnter }: Props) {
  const styles = useStyles();

  return (
    <View style={styles.grid}>
      {searchTrackMeta.map((meta) => {
        const last = meta.id === track;
        return (
          <Pressable
            key={meta.id}
            accessibilityRole="button"
            accessibilityLabel={`Open ${meta.id}. ${meta.blurb}${last ? ' You used this last.' : ''}`}
            onPress={() => onEnter(meta.id)}
            style={({ pressed }) => [styles.card, last ? styles.cardLast : null, pressed ? styles.cardPressed : null]}
          >
            <WheelIcon track={meta.id} size={44} />
            <Text style={styles.name}>{meta.id}</Text>
            <Text style={styles.blurb}>{meta.blurb}</Text>
            <Text style={styles.open}>{last ? 'Last used · Open →' : 'Open →'}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles(({ colors, type, shadow }) =>
  StyleSheet.create({
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
    },
    card: {
      ...shadow,
      // Two across; the cards stack to one column if display size leaves too little room.
      flexGrow: 1,
      flexBasis: '46%',
      minWidth: 140,
      backgroundColor: colors.parchment,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radii.card,
      padding: spacing.md,
      gap: spacing.xs,
    },
    cardLast: {
      borderWidth: 1.5,
      borderColor: colors.gold,
    },
    cardPressed: {
      backgroundColor: colors.parchmentStrong,
    },
    name: {
      ...type.button,
      color: colors.sapphireDeep,
      fontSize: 17,
    },
    blurb: {
      ...type.body,
      fontSize: 14,
      lineHeight: 20,
      flexGrow: 1,
    },
    open: {
      ...type.label,
      color: colors.gold,
      marginTop: spacing.xs,
    },
  }),
);
