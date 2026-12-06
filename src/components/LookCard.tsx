import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { StyleMatch } from '../store/aesthetic';
import type { StyleWord } from '../types/demo';
import { fonts, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';
import { LookPhoto } from './LookPhoto';
import { StylePills } from './StylePills';

type Props = {
  match: StyleMatch;
  picked: StyleWord[];
  hidden: boolean;
  onOpen: () => void;
};

// Spotlight: one person at a time, as a full-width look-book card.
export function LookCard({ match, picked, hidden, onOpen }: Props) {
  const { colors } = useTheme();
  const styles = useStyles();
  const [width, setWidth] = useState(0);
  const { profile, shared } = match;
  const slotColors = [colors.slot1, colors.slot2, colors.slot3];
  const first = profile.name.split(' ')[0] ?? profile.name;
  const score = picked.length > 0 ? `${shared.length}/${picked.length} Style` : null;

  return (
    <View style={styles.card}>
      <View onLayout={(event) => setWidth(Math.floor(event.nativeEvent.layout.width))}>
        {width > 0 ? <LookPhoto profile={profile} hidden={hidden} size={width} /> : <View style={styles.photoSpacer} />}
      </View>
      <View
        style={styles.nameRow}
        accessible
        accessibilityLabel={[`${first}, ${profile.age}`, score ? `Shares ${shared.length} of ${picked.length} picked styles: ${shared.join(', ')}` : null]
          .filter(Boolean)
          .join('. ')}
      >
        <Text style={styles.name}>{score ? `${first}, ${profile.age} · ${score}` : `${first}, ${profile.age}`}</Text>
        {picked.length > 0 ? (
          <View style={styles.dots}>
            {picked.map((word, slot) =>
              shared.includes(word) ? <View key={word} style={[styles.dot, { backgroundColor: slotColors[slot] }]} /> : null,
            )}
          </View>
        ) : null}
      </View>
      {/* The Style Crest already carries their quote when the photo is hidden. */}
      {profile.styleQuote && !hidden ? <Text style={styles.quote}>{`“${profile.styleQuote}”`}</Text> : null}
      <StylePills words={profile.styleWords} picked={picked} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Open ${first}'s dossier`}
        onPress={onOpen}
        style={({ pressed }) => [styles.open, pressed ? styles.pressed : null]}
      >
        <Text style={styles.openText}>Open Dossier →</Text>
      </Pressable>
    </View>
  );
}

const useStyles = makeStyles(({ colors, type }) =>
  StyleSheet.create({
    card: {
      gap: spacing.md,
    },
    photoSpacer: {
      aspectRatio: 1,
    },
    nameRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      columnGap: spacing.sm,
      rowGap: 2,
    },
    name: {
      ...type.title,
      fontSize: 24,
      lineHeight: 30,
      flexShrink: 1,
    },
    dots: {
      flexDirection: 'row',
      gap: 6,
    },
    dot: {
      width: 14,
      height: 14,
      borderRadius: 7,
    },
    quote: {
      fontFamily: fonts.displayItalic,
      fontSize: 18,
      lineHeight: 25,
      color: colors.ink,
    },
    open: {
      alignSelf: 'center',
      minHeight: 44,
      justifyContent: 'center',
      paddingHorizontal: spacing.md,
    },
    pressed: {
      opacity: 0.7,
    },
    openText: {
      ...type.heading,
      fontSize: 18,
      color: colors.gold,
    },
  }),
);
