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
  danger: '#F0665E',
  scrim: 'rgba(10, 10, 11, 0.7)',
  scrimSolid: 'rgba(19, 19, 22, 0.7)',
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

export const fonts = {
  display: 'SpaceGrotesk_700Bold',
  displayMedium: 'SpaceGrotesk_500Medium',
  body: 'SpaceGrotesk_400Regular',
  bodyMedium: 'SpaceGrotesk_500Medium',
  bodySemi: 'SpaceGrotesk_600SemiBold',
  bodyBold: 'SpaceGrotesk_700Bold',
  mono: 'JetBrainsMono_400Regular',
  monoMedium: 'JetBrainsMono_500Medium',
} as const;

export const spacing = {
  screen: 20,
  section: 36,
  block: 24,
  row: 14,
  gap: 8,
} as const;

export const motion = {
  swift: 200,
  base: 320,
  slow: 480,
  cinematic: 700,
} as const;
