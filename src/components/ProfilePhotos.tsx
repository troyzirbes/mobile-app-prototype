import { LinearGradient } from 'expo-linear-gradient';
import { useRef, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { portraits } from '../data/portraits';
import type { MockProfile } from '../types/demo';
import { fonts, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';
import { PixelSprite, spriteFor } from './PixelSprite';

type Props = {
  profile: MockProfile;
  hidden: boolean;
  width: number;
  height: number;
};

// Each person has one portrait, shown as three shots: full, face, and detail.
const shots = [
  { label: 'Full portrait', scale: 1, shiftY: 0 },
  { label: 'Close-up', scale: 1.7, shiftY: 0.16 },
  { label: 'Detail', scale: 1.45, shiftY: -0.18 },
];

export function ProfilePhotos({ profile, hidden, width, height }: Props) {
  const { colors, type } = useTheme();
  const styles = useStyles();
  const pager = useRef<ScrollView>(null);
  const [page, setPage] = useState(0);
  const portrait = portraits[profile.id];

  const caption = (
    <LinearGradient colors={[colors.scrimClear, colors.scrim]} style={styles.caption} pointerEvents="none">
      <Text style={styles.name}>
        {profile.name.split(' ')[0]}, {profile.age}
      </Text>
      <Text style={[type.label, styles.style]}>{profile.styleWords.join(' · ')}</Text>
    </LinearGradient>
  );

  if (hidden || portrait === undefined) {
    return (
      <View style={[styles.frame, { width, height }]}>
        <View style={styles.center}>
          <PixelSprite sprite={spriteFor(profile.name)} palette="mystery" size={Math.min(width, height) * 0.62} />
          <Text style={[type.label, styles.hiddenNote]}>
            {hidden ? 'Speed Running · play a voice note or a co-op scene to see photos' : 'No photo yet'}
          </Text>
        </View>
        {caption}
      </View>
    );
  }

  return (
    <View style={[styles.frame, { width, height }]}>
      <ScrollView
        ref={pager}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled
        scrollEventThrottle={32}
        onScroll={(event) => setPage(Math.round(event.nativeEvent.contentOffset.y / height))}
      >
        {shots.map((shot) => (
          <View key={shot.label} style={[styles.shot, { width, height }]} accessibilityLabel={`${profile.name}, ${shot.label}`}>
            <Image
              source={portrait}
              resizeMode="cover"
              style={{
                width,
                height,
                transform: [{ scale: shot.scale }, { translateY: shot.shiftY * height }],
              }}
            />
          </View>
        ))}
      </ScrollView>
      <View style={styles.dots}>
        {shots.map((shot, index) => (
          <Pressable
            key={shot.label}
            accessibilityRole="button"
            accessibilityLabel={`Photo ${index + 1} of ${shots.length}`}
            accessibilityState={{ selected: index === page }}
            hitSlop={8}
            onPress={() => pager.current?.scrollTo({ y: index * height, animated: true })}
            style={[styles.dot, index === page ? styles.dotOn : null]}
          />
        ))}
      </View>
      {caption}
    </View>
  );
}

const useStyles = makeStyles(({ colors }) =>
  StyleSheet.create({
  frame: {
    overflow: 'hidden',
    backgroundColor: colors.twilight,
  },
  shot: {
    overflow: 'hidden',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    padding: spacing.xl,
  },
  hiddenNote: {
    color: colors.twilightInk,
    textAlign: 'center',
  },
  dots: {
    position: 'absolute',
    left: spacing.md,
    bottom: 96,
    gap: spacing.sm,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: colors.parchment,
    backgroundColor: 'rgba(27, 46, 73, 0.35)',
  },
  dotOn: {
    backgroundColor: colors.goldLight,
    borderColor: colors.goldLight,
  },
  caption: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.lg,
    gap: 2,
  },
  name: {
    fontFamily: fonts.display,
    fontSize: 30,
    lineHeight: 36,
    color: colors.onInverse,
  },
  style: {
    color: colors.goldLight,
  },
  }),
);
