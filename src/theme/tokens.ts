export const palette = {
  bg: '#0A0A0B',
  surface: '#131316',
  card: '#1A1A1E',
  cardRaised: '#212126',
  border: 'rgba(255, 255, 255, 0.06)',
  borderStrong: 'rgba(255, 255, 255, 0.12)',
  text: '#F5F5F7',
  textSecondary: '#9D9DA4',
  textMuted: '#5E5E64',
  textFaint: '#3D3D43',
  star: '#FFD24A',
  scrim: 'rgba(10, 10, 11, 0.7)',
  // legacy aliases — keep so older components keep compiling
  ink: '#0A0A0B',
  slate: '#131316',
  stone: '#1A1A1E',
  paper: '#212126',
  ash: '#5E5E64',
  fog: '#9D9DA4',
  bone: '#E5E5E7',
  cream: '#F5F5F7',
  saffron: '#F5F5F7',
  saffronDeep: '#E5E5E7',
  rust: '#FFD24A',
  forest: '#2D2D33',
  blood: '#FF4D5E',
  hairline: 'rgba(255, 255, 255, 0.06)',
  hairlineStrong: 'rgba(255, 255, 255, 0.12)',
  overlay: 'rgba(10, 10, 11, 0.75)',
} as const;

export const radii = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

export const spacing = (n: number) => n * 4;

export const fonts = {
  display: 'SpaceGrotesk_700Bold',
  displayMedium: 'SpaceGrotesk_500Medium',
  displayItalic: 'SpaceGrotesk_500Medium',
  body: 'SpaceGrotesk_400Regular',
  bodyMedium: 'SpaceGrotesk_500Medium',
  bodySemi: 'SpaceGrotesk_600SemiBold',
  bodyBold: 'SpaceGrotesk_700Bold',
  mono: 'JetBrainsMono_400Regular',
  monoMedium: 'JetBrainsMono_500Medium',
} as const;

export const fontSizes = {
  micro: 10,
  caption: 11,
  small: 13,
  body: 15,
  title: 18,
  h3: 22,
  h2: 26,
  h1: 32,
  display: 40,
} as const;

export const motion = {
  swift: 200,
  base: 320,
  slow: 480,
  cinematic: 700,
} as const;
