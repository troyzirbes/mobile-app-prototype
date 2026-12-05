import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, radii, shadow, spacing } from '../theme';

type Props = {
  children: ReactNode;
  fill: string;
  stroke?: string;
  seed?: number;
  gilded?: boolean;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
};

// A parchment panel: hairline edge, soft shadow, optional gold rule along the top.
// (Kept under its old name so every screen picks up the new look; `seed` is no longer used.)
export function SketchFrame({ children, fill, stroke, gilded = false, style, contentStyle }: Props) {
  const isCard = fill === colors.card || fill === colors.white;
  return (
    <View
      style={[
        styles.frame,
        isCard ? styles.card : { backgroundColor: fill, borderColor: stroke ?? fill },
        gilded ? styles.gilded : null,
        style,
      ]}
    >
      <View style={[styles.content, contentStyle]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: radii.card,
  },
  card: {
    backgroundColor: colors.parchment,
    borderColor: colors.hairline,
    ...shadow,
  },
  gilded: {
    borderTopWidth: 2,
    borderTopColor: colors.gold,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
  },
});
