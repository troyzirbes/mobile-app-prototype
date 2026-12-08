import Svg, { Rect } from 'react-native-svg';
// Pixel art is artwork: it keeps its standard colors in every color mode.
import { colors } from '../theme';

// Original 16×16 pixel-art party members, drawn for Spark's RPG look.
// Each letter in a row is one pixel; "." is empty sky.
const shapes = {
  // A hooded ranger with a star clasp.
  ranger: [
    '................',
    '......KKKK......',
    '....KKHHHHKK....',
    '...KHHHHHHHHK...',
    '..KHHhhhhhhHHK..',
    '..KHhSSSSSShHK..',
    '..KHhSESSEShHK..',
    '..KHhSsSSsShHK..',
    '...KhSSMMSShK...',
    '...KKsSSSSsKK...',
    '..KCCCKSSKCCCK..',
    '.KCCCCCHHCCCCCK.',
    '.KCCCCHWWHCCCCK.',
    'KCCcCCHWWHCCcCCK',
    'KCCcCCHHHHCCcCCK',
    'KKKKKKKKKKKKKKKK',
  ],
  // A stargazer in a tall pointed hat.
  stargazer: [
    '.......KK.......',
    '......KHHK......',
    '.....KHHWHK.....',
    '....KHHHHHHK....',
    '..KKKKKKKKKKKK..',
    '..KCCCCCCCCCCK..',
    '...KSSSSSSSSK...',
    '...KSESSSSESK...',
    '...KSsSSSSsSK...',
    '...KSSSMMSSSK...',
    '....KKSSSSKK....',
    '...KHHKSSKHHK...',
    '..KHHHHCCHHHHK..',
    '.KHHhHHCCHHhHHK.',
    '.KHHhHHHHHHhHHK.',
    'KKKKKKKKKKKKKKKK',
  ],
  // A traveler with a headband and a wide grin.
  traveler: [
    '................',
    '.....KKKKKK.....',
    '....KhhhhhhK....',
    '...KhhhhhhhhK...',
    '...KCCCCCCCCK...',
    '...KSSSSSSSSK...',
    '...KSESSSSESK...',
    '...KSSSSSSSSK...',
    '...KSsSMMSsSK...',
    '....KSSSSSSK....',
    '.....KKSSKK.....',
    '...KKHHHHHHKK...',
    '..KHHHHCCHHHHK..',
    '.KHHHHCWWCHHHHK.',
    '.KHHhHHCCHHhHHK.',
    'KKKKKKKKKKKKKKKK',
  ],
} as const;

export type SpriteName = keyof typeof shapes;

export const spriteNames = Object.keys(shapes) as SpriteName[];

type Palette = Record<'K' | 'H' | 'h' | 'S' | 's' | 'E' | 'M' | 'C' | 'c' | 'W', string>;

const palettes: Record<'hero' | 'twilight' | 'mystery', Palette> = {
  hero: {
    K: colors.ink,
    H: colors.sapphire,
    h: colors.sapphireDeep,
    S: '#F2D3B3',
    s: '#E7A98D',
    E: colors.ink,
    M: '#A8574F',
    C: colors.goldLight,
    c: colors.gold,
    W: colors.parchment,
  },
  twilight: {
    K: colors.ink,
    H: colors.twilightInk,
    h: '#3A3058',
    S: '#C98F6B',
    s: '#B0705A',
    E: colors.ink,
    M: '#7D3B36',
    C: colors.goldCore,
    c: colors.gold,
    W: colors.parchment,
  },
  // Someone with no portrait on their profile page: a silhouette in the party colours, with no face.
  mystery: {
    K: colors.ink,
    H: colors.twilightInk,
    h: '#3A3058',
    S: '#3A3058',
    s: '#3A3058',
    E: '#3A3058',
    M: '#3A3058',
    C: colors.twilightInk,
    c: '#3A3058',
    W: colors.goldLight,
  },
};

export type SpritePalette = keyof typeof palettes;

type Props = {
  sprite: SpriteName;
  palette?: SpritePalette;
  size: number;
  background?: string;
};

export function PixelSprite({ sprite, palette = 'hero', size, background = colors.twilight }: Props) {
  const colorsFor = palettes[palette];
  const rows = shapes[sprite];
  return (
    <Svg width={size} height={size} viewBox="-1 -1 18 18">
      <Rect x={-1} y={-1} width={18} height={18} fill={background} />
      {rows.flatMap((row, y) =>
        row.split('').map((key, x) => {
          if (key === '.') {
            return null;
          }
          const fill = colorsFor[key as keyof Palette];
          return <Rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={fill} />;
        }),
      )}
    </Svg>
  );
}

// Picks a stable sprite for a name, so the same person always gets the same character.
export function spriteFor(name: string): SpriteName {
  let hash = 0;
  for (const char of name) {
    hash = (hash * 31 + char.charCodeAt(0)) % 9973;
  }
  return spriteNames[hash % spriteNames.length] ?? 'ranger';
}
