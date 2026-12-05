import Svg, { Path } from 'react-native-svg';
import { useTheme } from '../useTheme';

type Props = {
  direction: 'down' | 'right';
  size?: number;
  color?: string;
};

// A fine chevron: right when a drawer is closed, down when it is open.
export function SketchArrow({ direction, size = 14, color: given }: Props) {
  const { colors } = useTheme();
  const color = given ?? colors.gold;
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16" style={{ transform: [{ rotate: direction === 'down' ? '90deg' : '0deg' }] }}>
      <Path d="M 5 2.5 L 11 8 L 5 13.5" stroke={color} strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
