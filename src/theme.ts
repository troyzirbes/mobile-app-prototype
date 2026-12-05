// Celestial Systems Workshop: the look of Troy's portfolio site, carried into Spark.
// Parchment surfaces, sapphire ink, gilded details, square corners.
// Display: Lora. Body: Archivo. Labels: IBM Plex Mono.

const palette = {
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
} as const;

export const colors = {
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
  scrim: 'rgba(27, 46, 73, 0.78)',
  scrimClear: 'rgba(27, 46, 73, 0)',
} as const;

export const fonts = {
  display: 'Lora_500Medium',
  displayItalic: 'Lora_500Medium_Italic',
  body: 'Archivo_400Regular',
  bodyMedium: 'Archivo_500Medium',
  bodyBold: 'Archivo_600SemiBold',
  mono: 'IBMPlexMono_500Medium',
} as const;

export const type = {
  title: { fontFamily: fonts.display, fontSize: 26, lineHeight: 32, color: palette.ink },
  heading: { fontFamily: fonts.display, fontSize: 20, lineHeight: 26, color: palette.ink },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: palette.ink },
  bodySoft: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: palette.inkSoft },
  label: { fontFamily: fonts.mono, fontSize: 11, lineHeight: 14, letterSpacing: 0.6, color: palette.inkSoft, textTransform: 'uppercase' },
  button: { fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 20 },
} as const;

export const shadow = {
  shadowColor: palette.ink,
  shadowOpacity: 0.07,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 6 },
  elevation: 2,
} as const;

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
