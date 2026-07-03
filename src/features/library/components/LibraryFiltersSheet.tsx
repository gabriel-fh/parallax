import { forwardRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { palette, spacing } from '@/src/shared/theme';
import { AppBottomSheet, Pill, Text, type AppBottomSheetRef } from '@/src/shared/ui';
import type { LibraryGenreOption } from '../lib/useLibraryViewModel';

interface Props {
  genreOptions: LibraryGenreOption[];
  genreFilter: number | null;
  onGenreChange: (genreId: number | null) => void;
  minRating: number | null;
  onMinRatingChange: (rating: number | null) => void;
  hasActiveFilters: boolean;
  onClear: () => void;
}

const RATING_OPTIONS: { value: number | null; label: string }[] = [
  { value: null, label: 'Qualquer' },
  { value: 6, label: '6+' },
  { value: 7, label: '7+' },
  { value: 8, label: '8+' },
];

/** Filtros da Biblioteca: gênero e nota TMDB mínima. */
export const LibraryFiltersSheet = forwardRef<AppBottomSheetRef, Props>(
  function LibraryFiltersSheet(
    { genreOptions, genreFilter, onGenreChange, minRating, onMinRatingChange, hasActiveFilters, onClear },
    ref,
  ) {
    return (
      <AppBottomSheet ref={ref}>
        <Text variant="overline">BIBLIOTECA</Text>
        <Text variant="h2" style={{ marginTop: 6 }}>
          Filtros
        </Text>

        <Text variant="overline" style={styles.sectionLabel}>
          GÊNERO
        </Text>
        <View style={styles.wrap}>
          <Pill label="Todos" active={genreFilter === null} onPress={() => onGenreChange(null)} />
          {genreOptions.map((genre) => (
            <Pill
              key={genre.id}
              label={genre.name}
              active={genreFilter === genre.id}
              onPress={() => onGenreChange(genreFilter === genre.id ? null : genre.id)}
            />
          ))}
        </View>

        <Text variant="overline" style={styles.sectionLabel}>
          NOTA MÍNIMA
        </Text>
        <View style={styles.wrap}>
          {RATING_OPTIONS.map((option) => (
            <Pill
              key={option.label}
              label={option.label}
              active={minRating === option.value}
              onPress={() => onMinRatingChange(option.value)}
            />
          ))}
        </View>

        {hasActiveFilters ? (
          <Pressable
            onPress={onClear}
            hitSlop={8}
            style={({ pressed }) => [styles.clearRow, pressed && { opacity: 0.7 }]}
          >
            <Text variant="caption" style={{ color: palette.textMuted }}>
              Limpar filtros
            </Text>
          </Pressable>
        ) : null}
      </AppBottomSheet>
    );
  },
);

const styles = StyleSheet.create({
  sectionLabel: {
    marginTop: spacing.block,
    marginBottom: spacing.gap + 2,
  },
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.gap,
  },
  clearRow: {
    alignSelf: 'center',
    marginTop: spacing.block,
  },
});
