import { forwardRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';

import { fonts, palette, radii, spacing } from '@/src/shared/theme';
import { AppBottomSheet, Text, type AppBottomSheetRef } from '@/src/shared/ui';

import { RatingStar, type StarFill } from './RatingStar';

interface Props {
  title: string;
  /** Nota interna 1–10 (estrela cheia = 2, meia = 1). */
  rating: number | undefined;
  onChange: (rating: number | undefined) => void;
  onDismiss?: () => void;
}

const LABELS: Record<number, string> = {
  1: 'Péssimo',
  2: 'Muito ruim',
  3: 'Ruim',
  4: 'Fraco',
  5: 'Mediano',
  6: 'Bom',
  7: 'Muito bom',
  8: 'Ótimo',
  9: 'Incrível',
  10: 'Obra-prima',
};

const STARS = [0, 1, 2, 3, 4] as const;

/** Sheet de avaliação pessoal — 5 estrelas com meia estrela. */
export const RatingSheet = forwardRef<AppBottomSheetRef, Props>(
  function RatingSheet({ title, rating, onChange, onDismiss }, ref) {
    const select = (value: number) => {
      Haptics.selectionAsync().catch(() => {});
      // tocar de novo na mesma nota limpa a avaliação
      onChange(value === rating ? undefined : value);
    };

    const clear = () => {
      Haptics.selectionAsync().catch(() => {});
      onChange(undefined);
    };

    const confirm = () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      (ref as React.RefObject<AppBottomSheetRef | null>)?.current?.dismiss();
    };

    const starsValue = rating ?? 0;

    return (
      <AppBottomSheet ref={ref} onDismiss={onDismiss}>
        <Text variant="overline">SUA NOTA</Text>
        <Text numberOfLines={2} variant="h2" style={{ marginTop: 6 }}>
          {title}
        </Text>

        <View style={styles.stars}>
          {STARS.map((index) => {
            const fill = Math.max(0, Math.min(2, starsValue - index * 2)) as StarFill;
            return (
              <RatingStar
                key={index}
                fill={fill}
                onPressHalf={() => select(index * 2 + 1)}
                onPressFull={() => select(index * 2 + 2)}
              />
            );
          })}
        </View>

        <View style={styles.scoreRow}>
          {rating !== undefined ? (
            <Animated.View
              key={rating}
              entering={ZoomIn.springify().damping(14).stiffness(260)}
              style={styles.scoreBox}
            >
              <Text style={styles.score}>{(rating / 2).toFixed(1).replace('.0', '')}</Text>
              <Text variant="mono" style={{ marginBottom: 6 }}>
                / 5
              </Text>
            </Animated.View>
          ) : (
            <Text variant="bodyMuted">Toque nas estrelas para avaliar</Text>
          )}
          {rating !== undefined ? (
            <Animated.View key={`label-${LABELS[rating]}`} entering={FadeIn.duration(220)}>
              <Text variant="caption" style={{ color: palette.star }}>
                {LABELS[rating]}
              </Text>
            </Animated.View>
          ) : null}
        </View>

        <View style={styles.footer}>
          {rating !== undefined ? (
            <Pressable onPress={clear} hitSlop={8} style={styles.clearBtn}>
              <Text variant="caption" style={{ color: palette.textSecondary }}>
                Remover nota
              </Text>
            </Pressable>
          ) : (
            <View />
          )}
          <Pressable onPress={confirm} style={styles.doneBtn} accessibilityRole="button">
            <Text variant="caption" style={{ color: palette.bg }}>
              Concluir
            </Text>
          </Pressable>
        </View>
      </AppBottomSheet>
    );
  },
);

const styles = StyleSheet.create({
  stars: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.gap + 2,
    marginTop: spacing.block + 6,
  },
  scoreRow: {
    alignItems: 'center',
    gap: 4,
    marginTop: spacing.block,
    minHeight: 64,
  },
  scoreBox: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 6,
  },
  score: {
    fontFamily: fonts.mono,
    fontSize: 40,
    lineHeight: 44,
    letterSpacing: -1.5,
    color: palette.text,
    includeFontPadding: false,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.row,
  },
  clearBtn: { paddingVertical: spacing.gap },
  doneBtn: {
    backgroundColor: palette.text,
    paddingHorizontal: spacing.block,
    paddingVertical: 11,
    borderRadius: radii.pill,
  },
});
