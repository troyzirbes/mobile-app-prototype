import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { limitedUntil, sharedLabel, type SceneMatch } from '../store/scenes';
import { fonts, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';
import { Avatar } from './Avatar';

type Props = {
  match: SceneMatch;
  onOpen: () => void;
};

// The Scene Card: the profile preview in Make a Scene. The moment leads; the person follows.
// Top to bottom: limited-time badge, image, setting and mood,
// their line, then name and age. Tapping anywhere opens the profile.
export function SceneCard({ match, onOpen }: Props) {
  const { colors } = useTheme();
  const styles = useStyles();
  const [width, setWidth] = useState(0);
  const { profile, scene } = match;
  const first = profile.name.split(' ')[0] ?? profile.name;
  const until = limitedUntil(scene.setting);
  const shared = sharedLabel(match);
  const label = [
    until ? `Limited-time scene, ${until.toLowerCase()}` : null,
    `${scene.setting}, ${scene.mood}`,
    scene.line ? `“${scene.line}”` : null,
    shared,
    `${first}, ${profile.age}`,
  ]
    .filter(Boolean)
    .join('. ');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint="Opens their profile"
      onPress={onOpen}
      style={({ pressed }) => [styles.card, pressed ? styles.pressed : null]}
    >
      {until ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>✦ Limited-Time Scene</Text>
          <Text style={styles.badgeText}>{until}</Text>
        </View>
      ) : null}
      <View onLayout={(event) => setWidth(Math.floor(event.nativeEvent.layout.width))}>
        {width === 0 ? (
          <View style={styles.spacer} />
        ) : (
          <Avatar name={profile.name} profileId={profile.id} color={profile.photos[0] ?? colors.border} size={width} />
        )}
      </View>
      <View style={styles.body}>
        <View style={styles.comboRow}>
          <View style={styles.combo}>
            <Text style={styles.comboText}>{`${scene.setting} · ${scene.mood}`}</Text>
          </View>
          {shared ? <Text style={styles.shared}>{shared}</Text> : null}
        </View>
        {scene.line ? <Text style={styles.line}>{`“${scene.line}”`}</Text> : null}
        <View style={styles.footer}>
          <Text style={styles.name}>{`${first}, ${profile.age}`}</Text>
          <Text style={styles.open}>Open Profile →</Text>
        </View>
      </View>
    </Pressable>
  );
}

const useStyles = makeStyles(({ colors, type, shadow }) =>
  StyleSheet.create({
    card: {
      ...shadow,
      backgroundColor: colors.parchment,
      borderWidth: 1.5,
      borderColor: colors.gold,
      overflow: 'hidden',
    },
    pressed: {
      opacity: 0.9,
    },
    badge: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      columnGap: spacing.sm,
      backgroundColor: colors.goldLight,
      borderBottomWidth: 1,
      borderBottomColor: colors.goldCore,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
    },
    badgeText: {
      ...type.label,
      color: colors.inverse,
    },
    spacer: {
      aspectRatio: 1,
    },
    body: {
      padding: spacing.md,
      gap: spacing.sm,
    },
    comboRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      columnGap: spacing.sm,
      rowGap: spacing.xs,
    },
    combo: {
      borderWidth: 1,
      borderColor: colors.ink,
      borderRadius: 999,
      paddingHorizontal: spacing.md,
      paddingVertical: 4,
      maxWidth: '100%',
    },
    comboText: {
      ...type.body,
      fontSize: 14,
      lineHeight: 19,
      color: colors.ink,
    },
    shared: {
      ...type.label,
      color: colors.gold,
    },
    line: {
      fontFamily: fonts.displayItalic,
      fontSize: 19,
      lineHeight: 26,
      color: colors.ink,
    },
    footer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      columnGap: spacing.sm,
      rowGap: 2,
      paddingTop: spacing.xs,
    },
    name: {
      ...type.heading,
      fontSize: 18,
      lineHeight: 24,
    },
    open: {
      ...type.button,
      color: colors.gold,
    },
  }),
);
