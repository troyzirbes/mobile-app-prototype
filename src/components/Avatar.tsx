import { Image, StyleSheet, View } from 'react-native';
import { portraits } from '../data/portraits';
import { makeStyles } from '../useTheme';
import { PixelSprite, spriteFor, type SpriteName, type SpritePalette } from './PixelSprite';

type Props = {
  name: string;
  color: string;
  size?: number;
  profileId?: string;
  sprite?: SpriteName;
  palette?: SpritePalette;
  // A photo to show directly (your own photos on My Profile). Otherwise the profile's portrait.
  photo?: number;
};

// Shows a person's Gemini portrait. Without one, it shows a pixel-art party member.
export function Avatar({ name, size = 72, profileId, sprite, palette, photo }: Props) {
  const styles = useStyles();
  const portrait = photo ?? (profileId ? portraits[profileId] : undefined);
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
  }),
);
