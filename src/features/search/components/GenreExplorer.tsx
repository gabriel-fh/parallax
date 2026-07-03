import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';

import { useMovieGenres, useTvGenres } from '@/src/data/queries';
import { useDiscoverFilters } from '@/src/stores/discoverFilters';
import { routes } from '@/src/shared/lib';
import { palette, radii, spacing } from '@/src/shared/theme';
import { Pill, Section, Text } from '@/src/shared/ui';
import type { MediaKind } from '@/src/data/api/types';

/** Explorador de gêneros: alterna filmes/séries e abre a descoberta filtrada. */
export function GenreExplorer() {
  const [kind, setKind] = useState<MediaKind>('movie');
  const movieGenres = useMovieGenres();
  const tvGenres = useTvGenres();
  const presetGenre = useDiscoverFilters((s) => s.presetGenre);

  const genres = (kind === 'movie' ? movieGenres : tvGenres).data?.genres ?? [];

  const open = (genreId: number) => {
    presetGenre(kind, genreId);
    router.push(routes.discover);
  };

  if (genres.length === 0 && movieGenres.data === undefined && tvGenres.data === undefined) {
    return null;
  }

  return (
    <Section title="Explorar por gênero">
      <View style={styles.toggleRow}>
        <Pill label="Filmes" active={kind === 'movie'} onPress={() => setKind('movie')} />
        <Pill label="Séries" active={kind === 'tv'} onPress={() => setKind('tv')} />
      </View>

      <View style={styles.grid}>
        {genres.map((genre) => (
          <Pressable
            key={genre.id}
            onPress={() => open(genre.id)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.cell, pressed && { opacity: 0.7 }]}
          >
            <Text variant="caption" numberOfLines={1} style={styles.cellLabel}>
              {genre.name}
            </Text>
            <Feather name="arrow-up-right" size={13} color={palette.textMuted} />
          </Pressable>
        ))}
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  toggleRow: {
    flexDirection: 'row',
    gap: spacing.gap,
    paddingHorizontal: spacing.screen,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.gap,
    paddingHorizontal: spacing.screen,
    marginTop: spacing.row,
  },
  cell: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.row,
    height: 38,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.card,
  },
  cellLabel: {
    color: palette.text,
  },
});
