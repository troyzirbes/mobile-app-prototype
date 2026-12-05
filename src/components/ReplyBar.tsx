import { Pressable, StyleSheet, Text, View } from 'react-native';
import { fonts, spacing } from '../theme';
import { makeStyles } from '../useTheme';

type Props = {
  firstName: string;
  onNope: () => void;
  onYeah: () => void;
};

// Wireframes 10ba and 10bb: a red Nope and a green Yeah for someone who liked you. Both are free.
export function ReplyBar({ firstName, onNope, onYeah }: Props) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Nope: take ${firstName} off your Interested list`}
        onPress={onNope}
        style={[styles.circle, styles.nope]}
      >
        <Text style={styles.nopeText}>Nope</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Yeah: like ${firstName} back`}
        onPress={onYeah}
        style={[styles.circle, styles.yeah]}
      >
        <Text style={styles.yeahText}>Yeah</Text>
      </Pressable>
    </View>
  );
}

const useStyles = makeStyles(({ colors }) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: spacing.xxl,
      paddingVertical: spacing.sm,
    },
    circle: {
      width: 64,
      height: 64,
      borderRadius: 32,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
    },
    nope: {
      backgroundColor: colors.card,
      borderColor: colors.ember,
    },
    yeah: {
      backgroundColor: colors.verdant,
      borderColor: colors.verdant,
    },
    nopeText: {
      fontFamily: fonts.bodyBold,
      color: colors.emberDeep,
    },
    yeahText: {
      fontFamily: fonts.bodyBold,
      color: colors.onAccent,
    },
  }),
);
