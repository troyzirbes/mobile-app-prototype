import Svg, { Circle, Line, Path } from 'react-native-svg';
import type { SearchTrack } from '../types/demo';
import { useTheme } from '../useTheme';

type Props = {
  track: SearchTrack;
  size?: number;
  color?: string;
  accent?: string;
  // Constellations read well from 32px up; smaller icons (the nav bar) keep the solid emblem.
  variant?: 'constellation' | 'emblem';
};

type Star = [number, number];
type Figure = { stars: Star[]; lines: Array<[number, number]>; bright: number };

// Each search style as a constellation tracing the same silhouette as its emblem.
// Lines join stars by index; "bright" is the named star, drawn as the gold sparkle.
const figures: Record<SearchTrack, Figure> = {
  // Gem: crown, girdle, and point.
  Aesthetic: {
    stars: [[22, 12], [42, 12], [52, 25], [12, 25], [32, 55], [32, 25]],
    lines: [[0, 1], [1, 2], [2, 4], [4, 3], [3, 0], [3, 2], [0, 5], [1, 5]],
    bright: 4,
  },
  // Two rings of five stars that share a bright star where they overlap.
  Commonalities: {
    stars: [[32, 32], [22, 17], [9, 24], [9, 40], [22, 47], [42, 17], [55, 24], [55, 40], [42, 47]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 5], [5, 6], [6, 7], [7, 8], [8, 0]],
    bright: 0,
  },
  // Mountain ridge with a flag on the summit.
  Activities: {
    stars: [[6, 52], [26, 24], [35, 36], [43, 27], [58, 52], [26, 8], [40, 13]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [1, 5], [5, 6], [6, 1]],
    bright: 5,
  },
  // Compass rose: four points around a centre.
  Adventure: {
    stars: [[32, 9], [55, 32], [32, 55], [9, 32], [32, 32]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [4, 2], [3, 4], [4, 1]],
    bright: 0,
  },
  // Map pin with its star in the head.
  Location: {
    stars: [[32, 58], [19, 40], [14, 24], [24, 10], [40, 10], [50, 24], [45, 40], [32, 25]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0]],
    bright: 7,
  },
};

// A four-point sparkle, the same star used across the portfolio.
export function sparklePath(cx: number, cy: number, r: number): string {
  return `M ${cx} ${cy - r} Q ${cx} ${cy} ${cx + r} ${cy} Q ${cx} ${cy} ${cx} ${cy + r} Q ${cx} ${cy} ${cx - r} ${cy} Q ${cx} ${cy} ${cx} ${cy - r} Z`;
}

// Emblems for the five search styles: gem, linked rings, quest flag, compass, and map pin.
export function WheelIcon({ track, size = 52, color: givenColor, accent: givenAccent, variant }: Props) {
  const { colors } = useTheme();
  const color = givenColor ?? colors.sapphireDeep;
  const accent = givenAccent ?? colors.goldLight;
  if ((variant ?? (size >= 32 ? 'constellation' : 'emblem')) === 'constellation') {
    const figure = figures[track];
    return (
      <Svg width={size} height={size} viewBox="0 0 64 64">
        {figure.lines.map(([from, to]) => {
          const a = figure.stars[from];
          const b = figure.stars[to];
          return a && b ? (
            <Line key={`${from}-${to}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeOpacity={0.7} strokeWidth={1.7} strokeLinecap="round" />
          ) : null;
        })}
        {figure.stars.map(([x, y], index) =>
          index === figure.bright ? null : <Circle key={`s${index}`} cx={x} cy={y} r={3} fill={color} />,
        )}
        {figure.stars[figure.bright] ? (
          <>
            <Circle cx={figure.stars[figure.bright]?.[0]} cy={figure.stars[figure.bright]?.[1]} r={10} fill={accent} fillOpacity={0.35} />
            <Path
              d={sparklePath(figure.stars[figure.bright]?.[0] ?? 32, figure.stars[figure.bright]?.[1] ?? 32, 8)}
              fill={accent}
              stroke={color}
              strokeWidth={1.4}
              strokeLinejoin="round"
            />
          </>
        ) : null}
      </Svg>
    );
  }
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
