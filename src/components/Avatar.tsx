import { Image, StyleSheet, Text, View } from 'react-native';
import { portraits } from '../data/portraits';
import { fonts } from '../theme';
import { makeStyles } from '../useTheme';
import { PixelSprite, spriteFor, type SpriteName, type SpritePalette } from './PixelSprite';

type Props = {
  name: string;
  color: string;
  hidden: boolean;
  size?: number;
  profileId?: string;
  sprite?: SpriteName;
  palette?: SpritePalette;
};

// Shows a person's Gemini portrait. Without one, it shows a pixel-art party member.
// Hidden photos (Speed Running) show a faceless silhouette with a gold question mark.
export function Avatar({ name, hidden, size = 72, profileId, sprite, palette }: Props) {
  const styles = useStyles();
  const portrait = profileId ? portraits[profileId] : undefined;
  if (hidden) {
    return (
      <View style={[styles.frame, { width: size, height: size }]}>
        <PixelSprite sprite={sprite ?? spriteFor(name)} palette="mystery" size={size} />
        <View style={styles.overlay}>
          <Text style={[styles.mark, { fontSize: size * 0.34, lineHeight: size * 0.42 }]}>?</Text>
        </View>
      </View>
    );
  }
  if (portrait === undefined) {
    return (
      <View style={[styles.frame, { width: size, height: size }]}>
        <PixelSprite sprite={sprite ?? spriteFor(name)} palette={palette ?? 'hero'} size={size} />
      </View>
    );
  }
  return (
    <View style={[styles.frame, { width: size, height: size }]}>
      <Image source={portrait} style={{ width: size, height: size }} resizeMode="cover" />
    </View>
  );
}

const useStyles = makeStyles(({ colors }) =>
  StyleSheet.create({
  frame: {
    overflow: 'hidden',
    backgroundColor: colors.chip,
    borderRadius: 2,
    borderWidth: 1,
    borderColor: colors.gold,
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mark: {
    fontFamily: fonts.display,
    color: colors.goldLight,
    textShadowColor: colors.ink,
    textShadowRadius: 4,
    textShadowOffset: { width: 0, height: 1 },
  },
  }),
);
