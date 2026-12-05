import { Pressable, StyleSheet, Text } from 'react-native';
import { fonts } from '../theme';
import { makeStyles } from '../useTheme';

type Props = {
  open: boolean;
  onPress: () => void;
};

export function InfoBubble({ open, onPress }: Props) {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="More info"
      accessibilityState={{ expanded: open }}
      onPress={onPress}
      hitSlop={10}
      style={[styles.bubble, open ? styles.open : null]}
    >
      <Text style={[styles.letter, open ? styles.letterOpen : null]}>i</Text>
    </Pressable>
  );
}

const useStyles = makeStyles(({ colors }) =>
  StyleSheet.create({
  bubble: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  open: {
    backgroundColor: colors.gold,
  },
  letter: {
    color: colors.gold,
    fontFamily: fonts.displayItalic,
    fontSize: 14,
    lineHeight: 18,
  },
  letterOpen: {
    color: colors.onAccent,
  },
  }),
);
