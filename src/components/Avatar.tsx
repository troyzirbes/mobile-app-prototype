import { createAvatar } from '@dicebear/core';
import { personas } from '@dicebear/collection';
import { useMemo } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { portraits } from '../data/portraits';
import { colors, fonts } from '../theme';

type Props = {
  name: string;
  color: string;
  hidden: boolean;
  size?: number;
  profileId?: string;
};

export function Avatar({ name, color, hidden, size = 72, profileId }: Props) {
  const xml = useMemo(() => createAvatar(personas, { seed: name }).toString(), [name]);
  const portrait = profileId ? portraits[profileId] : undefined;
  if (hidden || portrait === undefined) {
    if (hidden) {
      return (
        <View
          style={[
            styles.circle,
            {
              width: size,
              height: size,
              borderRadius: 2,
              backgroundColor: color,
            },
          ]}
        >
          <Text style={[styles.letter, { fontSize: size * 0.38 }]}>?</Text>
        </View>
      );
    }
    return (
      <View style={[styles.frame, { width: size, height: size }]}>
        <SvgXml xml={xml} width={size} height={size} />
      </View>
    );
  }
  return (
    <View style={[styles.frame, { width: size, height: size }]}>
      <Image source={portrait} style={{ width: size, height: size }} resizeMode="cover" />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    overflow: 'hidden',
    backgroundColor: colors.chip,
    borderRadius: 2,
    borderWidth: 1,
    borderColor: colors.gold,
  },
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  letter: {
    fontFamily: fonts.bodyBold,
    color: colors.white,
  },
});
