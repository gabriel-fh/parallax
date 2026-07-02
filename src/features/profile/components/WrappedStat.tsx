import { StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { fonts, palette, radii, spacing } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';

interface Props {
  eyebrow: string;
  value: string;
  caption?: string;
  /** Ordem do bloco — escalona a animação de entrada. */
  index?: number;
  /** Destaque dourado no valor. */
  gold?: boolean;
}

/** Bloco de número grande da Retrospectiva. */
export function WrappedStat({ eyebrow, value, caption, index = 0, gold }: Props) {
  return (
    <Animated.View
      entering={FadeInDown.delay(120 + index * 110).duration(500)}
      style={styles.card}
    >
      <Text variant="overline">{eyebrow.toUpperCase()}</Text>
      <Text
        numberOfLines={2}
        adjustsFontSizeToFit
        style={[styles.value, gold && { color: palette.star }]}
      >
        {value}
      </Text>
      {caption ? (
        <Text variant="small" style={{ marginTop: 6 }}>
          {caption}
        </Text>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: spacing.screen,
    marginTop: spacing.row,
    padding: spacing.screen,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.surface,
  },
  value: {
    fontFamily: fonts.display,
    fontSize: 40,
    lineHeight: 44,
    letterSpacing: -1.4,
    color: palette.text,
    marginTop: 10,
  },
});
