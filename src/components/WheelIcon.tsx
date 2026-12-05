import Svg, { Circle, Path } from 'react-native-svg';
import type { SearchTrack } from '../types/demo';
import { colors } from '../theme';

type Props = {
  track: SearchTrack;
  size?: number;
  color?: string;
  accent?: string;
};

// A four-point sparkle, the same star used across the portfolio.
export function sparklePath(cx: number, cy: number, r: number): string {
  return `M ${cx} ${cy - r} Q ${cx} ${cy} ${cx + r} ${cy} Q ${cx} ${cy} ${cx} ${cy + r} Q ${cx} ${cy} ${cx - r} ${cy} Q ${cx} ${cy} ${cx} ${cy - r} Z`;
}

// Emblems for the five search styles: gem, linked rings, quest flag, compass, and map pin.
export function WheelIcon({ track, size = 52, color = colors.sapphireDeep, accent = colors.goldLight }: Props) {
  const stroke = {
    stroke: color,
    strokeWidth: 2.4,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      {track === 'Aesthetic' ? (
        <>
          <Path d="M 22 12 H 42 L 50 24 H 14 Z" fill={accent} {...stroke} />
          <Path d="M 14 24 L 32 54 L 50 24" fill="none" {...stroke} />
          <Path d="M 27 24 L 32 54 L 37 24 M 22 12 L 27 24 L 32 12 L 37 24 L 42 12" fill="none" {...stroke} strokeWidth={1.6} />
        </>
      ) : null}
      {track === 'Commonalities' ? (
        <>
          <Circle cx="24" cy="32" r="15" fill="none" {...stroke} />
          <Circle cx="40" cy="32" r="15" fill="none" {...stroke} />
          <Path d={sparklePath(32, 32, 8)} fill={accent} {...stroke} strokeWidth={1.4} />
        </>
      ) : null}
      {track === 'Activities' ? (
        <>
          <Path d="M 6 52 L 26 22 L 35 35 L 42 26 L 58 52 Z" fill="none" {...stroke} />
          <Path d="M 26 22 V 7" fill="none" {...stroke} />
          <Path d="M 26 8 L 39 12 L 26 17 Z" fill={accent} {...stroke} strokeWidth={1.8} />
        </>
      ) : null}
      {track === 'Adventure' ? (
        <>
          <Circle cx="32" cy="32" r="23" fill="none" {...stroke} />
          <Path d="M 32 12 L 37 32 L 27 32 Z" fill={accent} {...stroke} strokeWidth={1.8} />
          <Path d="M 32 52 L 27 32 L 37 32 Z" fill="none" {...stroke} strokeWidth={1.8} />
          <Path d="M 12 32 H 18 M 46 32 H 52" fill="none" {...stroke} />
        </>
      ) : null}
      {track === 'Location' ? (
        <>
          <Path d="M 32 57 C 21 43 14 34 14 25 A 18 18 0 0 1 50 25 C 50 34 43 43 32 57 Z" fill="none" {...stroke} />
          <Path d={sparklePath(32, 25, 9)} fill={accent} {...stroke} strokeWidth={1.4} />
        </>
      ) : null}
    </Svg>
  );
}
