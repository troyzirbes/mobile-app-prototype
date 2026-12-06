// Celestial Systems Workshop: the look of Troy's portfolio site, carried into Spark.
// Parchment surfaces, sapphire ink, gilded details, square corners.
// Display: Lora. Body: Archivo. Labels: IBM Plex Mono.

export type ColorMode = 'standard' | 'contrast' | 'dark';

type Palette = {
  sky: string;
  washSky: string;
  washParchment: string;
  washTwilight: string;
  ink: string;
  inkSoft: string;
  sapphire: string;
  sapphireDeep: string;
  parchment: string;
  parchmentStrong: string;
  border: string;
  hairline: string;
  gold: string;
  goldLight: string;
  goldCore: string;
  ember: string;
  emberDeep: string;
  verdant: string;
  twilight: string;
  twilightInk: string;
  white: string;
  // The three picked-hobby colors on Common Ground (chips and match dots), in pick order.
  slot1: string;
  slot2: string;
  slot3: string;
  // Text and icons on accent fills (sapphire buttons, selected chips, red and gold buttons).
  onAccent: string;
  // Translucent surfaces: the top bar and floating drawers.
  bar: string;
  glass: string;
  // Surfaces that stay dark in every mode (the profile details panel, map banners), and text on them.
  inverse: string;
  onInverse: string;
  onInverseSoft: string;
  scrim: string;
  scrimClear: string;
};

const standard: Palette = {
  sky: '#F4F9FD',
  washSky: '#E3F5FF',
  washParchment: '#FEFBF6',
  washTwilight: '#F5F3FE',
  ink: '#1B2E49',
  inkSoft: '#556173',
  sapphire: '#215DA5',
  sapphireDeep: '#18457D',
  parchment: '#FEFAF0',
  parchmentStrong: '#F6EEDD',
  border: '#CBBC9F',
  hairline: 'rgba(168, 147, 102, 0.32)',
  gold: '#8F6B27',
  goldLight: '#FBC959',
  goldCore: '#ECAA0B',
  ember: '#E6424C',
  emberDeep: '#B3262F',
  verdant: '#015F43',
  twilight: '#E9E5F8',
  twilightInk: '#504472',
  white: '#FFFFFF',
  slot1: '#1D4ED8',
  slot2: '#B45309',
  slot3: '#9D174D',
  onAccent: '#FEFAF0',
  bar: 'rgba(227, 245, 255, 0.85)',
  glass: 'rgba(254, 250, 240, 0.96)',
  inverse: '#1B2E49',
  onInverse: '#FEFAF0',
  onInverseSoft: 'rgba(254, 250, 240, 0.72)',
  scrim: 'rgba(27, 46, 73, 0.78)',
  scrimClear: 'rgba(27, 46, 73, 0)',
};

// High contrast: the same look with darker text, stronger lines, and deeper gold.
const contrast: Palette = {
  ...standard,
  sky: '#FFFFFF',
  washSky: '#EAF4FC',
  washParchment: '#FFFFFF',
  ink: '#08162A',
  inkSoft: '#263246',
  sapphire: '#164A8A',
  sapphireDeep: '#0D3363',
  parchment: '#FFFDF8',
  parchmentStrong: '#F1E6CF',
  border: '#5E4E30',
  hairline: 'rgba(94, 78, 48, 0.7)',
  gold: '#5E430E',
  goldCore: '#B57C00',
  ember: '#C2232D',
  emberDeep: '#8A161E',
  verdant: '#00432F',
  twilightInk: '#352B55',
  onAccent: '#FFFFFF',
  bar: 'rgba(240, 248, 255, 0.97)',
  glass: 'rgba(255, 253, 248, 0.99)',
  inverse: '#08162A',
  onInverse: '#FFFFFF',
  onInverseSoft: 'rgba(255, 255, 255, 0.9)',
  scrim: 'rgba(8, 22, 42, 0.86)',
  scrimClear: 'rgba(8, 22, 42, 0)',
};

// Dark: a night sky. Surfaces go navy, ink goes to warm starlight, gold stays gold.
const dark: Palette = {
  sky: '#0B1424',
  washSky: '#10203A',
  washParchment: '#0F1A2E',
  washTwilight: '#171A35',
  ink: '#F2ECDC',
  inkSoft: '#B4BDCB',
  sapphire: '#8DB8EE',
  sapphireDeep: '#B9D3F5',
  parchment: '#152238',
  parchmentStrong: '#1D2C47',
  border: '#3E4F6C',
  hairline: 'rgba(180, 189, 203, 0.22)',
  gold: '#E6BC5E',
  goldLight: '#FBC959',
  goldCore: '#ECAA0B',
  ember: '#F07C83',
  emberDeep: '#FF8F95',
  verdant: '#5AD2A6',
  twilight: '#252949',
  twilightInk: '#CDC4F2',
  white: '#FFFFFF',
  slot1: '#60A5FA',
  slot2: '#FBBF24',
  slot3: '#F472B6',
  onAccent: '#0B1424',
  bar: 'rgba(16, 32, 58, 0.92)',
  glass: 'rgba(21, 34, 56, 0.97)',
  inverse: '#050A14',
  onInverse: '#F2ECDC',
  onInverseSoft: 'rgba(242, 236, 220, 0.75)',
  scrim: 'rgba(2, 6, 14, 0.85)',
  scrimClear: 'rgba(2, 6, 14, 0)',
};

function buildColors(palette: Palette) {
  return {
    ...palette,
    // Names the screens already use, mapped onto the portfolio palette.
    background: palette.sky,
    muted: palette.inkSoft,
    card: palette.parchment,
    line: palette.border,
    coral: palette.gold,
    coralDeep: palette.gold,
    pass: palette.inkSoft,
    likeStamp: palette.sapphire,
    passStamp: palette.ember,
    chip: palette.parchment,
    olive: palette.gold,
    wheel: palette.parchmentStrong,
    sun: palette.goldLight,
    info: palette.sapphire,
    infoDeep: palette.ink,
  };
}

export type ThemeColors = ReturnType<typeof buildColors>;

export const fonts = {
  display: 'Lora_500Medium',
  displayItalic: 'Lora_500Medium_Italic',
  body: 'Archivo_400Regular',
  bodyMedium: 'Archivo_500Medium',
  bodyBold: 'Archivo_600SemiBold',
  mono: 'IBMPlexMono_500Medium',
} as const;

function buildType(palette: Palette) {
  return {
    title: { fontFamily: fonts.display, fontSize: 26, lineHeight: 32, color: palette.ink },
    heading: { fontFamily: fonts.display, fontSize: 20, lineHeight: 26, color: palette.ink },
    body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: palette.ink },
    bodySoft: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: palette.inkSoft },
    label: {
      fontFamily: fonts.mono,
      fontSize: 11,
      lineHeight: 14,
      letterSpacing: 0.6,
      color: palette.inkSoft,
      textTransform: 'uppercase',
    },
    button: { fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 20 },
  } as const;
}

function buildShadow(palette: Palette) {
  return {
    shadowColor: palette.ink,
    shadowOpacity: 0.07,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  } as const;
}

export type Theme = {
  mode: ColorMode;
  colors: ThemeColors;
  type: ReturnType<typeof buildType>;
  shadow: ReturnType<typeof buildShadow>;
};

function buildTheme(mode: ColorMode, palette: Palette): Theme {
  return { mode, colors: buildColors(palette), type: buildType(palette), shadow: buildShadow(palette) };
}

export const themes: Record<ColorMode, Theme> = {
  standard: buildTheme('standard', standard),
  contrast: buildTheme('contrast', contrast),
  dark: buildTheme('dark', dark),
};

// Static standard values, for older unused files. Live screens read the current theme with useTheme().
export const colors = themes.standard.colors;
export const type = themes.standard.type;
export const shadow = themes.standard.shadow;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radii = {
  card: 2,
  chip: 2,
  button: 2,
  stamp: 2,
} as const;
