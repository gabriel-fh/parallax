import { Text as RNText, TextProps, TextStyle } from 'react-native';
import { fonts, palette } from '@/src/theme/tokens';

type Variant =
  | 'display'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'title'
  | 'body'
  | 'bodyMuted'
  | 'small'
  | 'caption'
  | 'overline'
  | 'mono'
  | 'monoSmall'
  // legacy aliases kept so older screens keep rendering
  | 'editorial'
  | 'editorialItalic'
  | 'monoMuted'
  | 'displayHuge';

interface Props extends TextProps {
  variant?: Variant;
  color?: string;
  italic?: boolean;
}

const variants: Record<Variant, TextStyle> = {
  display: {
    fontFamily: fonts.display,
    fontSize: 36,
    lineHeight: 40,
    letterSpacing: -1.2,
    color: palette.text,
  },
  displayHuge: {
    fontFamily: fonts.display,
    fontSize: 44,
    lineHeight: 46,
    letterSpacing: -1.6,
    color: palette.text,
  },
  h1: {
    fontFamily: fonts.display,
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: -0.6,
    color: palette.text,
  },
  h2: {
    fontFamily: fonts.display,
    fontSize: 22,
    lineHeight: 26,
    letterSpacing: -0.3,
    color: palette.text,
  },
  h3: {
    fontFamily: fonts.bodySemi,
    fontSize: 17,
    lineHeight: 22,
    letterSpacing: -0.1,
    color: palette.text,
  },
  title: {
    fontFamily: fonts.bodyMedium,
    fontSize: 15,
    lineHeight: 20,
    color: palette.text,
  },
  body: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 22,
    color: palette.text,
  },
  bodyMuted: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    color: palette.textSecondary,
  },
  small: {
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 16,
    color: palette.textSecondary,
  },
  caption: {
    fontFamily: fonts.bodyMedium,
    fontSize: 12,
    lineHeight: 16,
    color: palette.textSecondary,
  },
  overline: {
    fontFamily: fonts.bodyMedium,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.4,
    color: palette.textMuted,
  },
  mono: {
    fontFamily: fonts.mono,
    fontSize: 12,
    lineHeight: 16,
    color: palette.textSecondary,
  },
  monoSmall: {
    fontFamily: fonts.mono,
    fontSize: 11,
    lineHeight: 14,
    color: palette.textMuted,
  },
  // legacy
  editorial: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 24,
    color: palette.text,
  },
  editorialItalic: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    color: palette.textSecondary,
  },
  monoMuted: {
    fontFamily: fonts.mono,
    fontSize: 11,
    lineHeight: 14,
    color: palette.textMuted,
  },
};

export function Text({
  variant = 'body',
  style,
  color,
  italic,
  ...rest
}: Props) {
  return (
    <RNText
      {...rest}
      style={[
        variants[variant],
        italic && { fontStyle: 'italic' as TextStyle['fontStyle'] },
        color ? { color } : null,
        style,
      ]}
    />
  );
}
