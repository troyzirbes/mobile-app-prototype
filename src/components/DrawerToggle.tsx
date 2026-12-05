import { Pressable, StyleSheet, Text } from 'react-native';
import { spacing, type } from '../theme';
import { SketchArrow } from './SketchArrow';

type Props = {
  label: string;
  open: boolean;
  onPress: () => void;
  arrowSide?: 'start' | 'end';
  inset?: number;
};

export function DrawerToggle({ label, open, onPress, arrowSide = 'end', inset = 0 }: Props) {
  const arrow = <SketchArrow direction={open ? 'down' : 'right'} />;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
      onPress={onPress}
      style={[styles.row, inset > 0 ? { marginLeft: inset } : null]}
    >
      {arrowSide === 'start' ? arrow : null}
      <Text style={type.label}>{label}</Text>
      {arrowSide === 'end' ? arrow : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.sm,
    minHeight: 32,
  },
});
