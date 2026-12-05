import Svg, { Circle, Path } from 'react-native-svg';
import type { SearchTrack } from '../types/demo';
import { colors } from '../theme';
import { sparklePath, WheelIcon } from './WheelIcon';

export type NavIconName = 'Home' | 'Profile' | 'Likes' | 'Info' | 'Interested' | 'Exploring' | 'Connections';

type Props = {
  name: NavIconName | SearchTrack;
  selected: boolean;
  size?: number;
};

const heart =
  'M 12 20 C 4.5 14.5 3 10 5.5 7 C 7.8 4.6 10.8 5.4 12 8 C 13.2 5.4 16.2 4.6 18.5 7 C 21 10 19.5 14.5 12 20 Z';

// Bottom-bar icons: gold line art, and sapphire with a gold glow when selected.
export function NavIcon({ name, selected, size = 22 }: Props) {
  const color = selected ? colors.sapphire : colors.gold;
  const fill = selected ? colors.goldLight : 'none';
  if (name === 'Aesthetic' || name === 'Commonalities' || name === 'Activities' || name === 'Adventure' || name === 'Location') {
    return <WheelIcon track={name} size={size} color={color} accent={selected ? colors.goldLight : colors.parchment} />;
  }
  const stroke = {
    stroke: color,
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'Home' ? (
        <>
          <Path d="M 4 11 L 12 4 L 20 11 V 20 H 4 Z" fill={fill} {...stroke} />
          <Path d="M 10 20 V 15 H 14 V 20" fill="none" {...stroke} />
        </>
      ) : null}
      {name === 'Profile' ? (
        <>
          <Circle cx="12" cy="8.5" r="4" fill={fill} {...stroke} />
          <Path d="M 4.5 20 C 5 14.5 19 14.5 19.5 20" fill="none" {...stroke} />
        </>
      ) : null}
      {name === 'Likes' ? (
        <>
          <Path d={heart} fill={fill} {...stroke} />
          <Path d={sparklePath(19.5, 4.5, 3)} fill={colors.goldLight} {...stroke} strokeWidth={1} />
        </>
      ) : null}
      {name === 'Interested' ? <Path d={heart} fill={fill} {...stroke} /> : null}
      {name === 'Exploring' ? (
        <>
          <Circle cx="10.5" cy="10.5" r="6" fill={fill} {...stroke} />
          <Path d="M 15 15 L 20.5 20.5" fill="none" {...stroke} strokeWidth={2.2} />
          <Path d={sparklePath(10.5, 10.5, 3)} fill={color} stroke="none" />
        </>
      ) : null}
      {name === 'Connections' ? (
        <>
          <Circle cx="9" cy="12" r="5.5" fill={fill} {...stroke} />
          <Circle cx="15" cy="12" r="5.5" fill="none" {...stroke} />
        </>
      ) : null}
      {name === 'Info' ? (
        <>
          <Path d="M 6 4 H 18 V 20 H 6 Z" fill={fill} {...stroke} />
          <Path d="M 9 9 H 15 M 9 12.5 H 15 M 9 16 H 13" fill="none" {...stroke} strokeWidth={1.3} />
        </>
      ) : null}
    </Svg>
  );
}
