import { ScrollView } from 'react-native';
import { router } from 'expo-router';
import { Chip, Section } from '@/src/shared/ui';
import { routes } from '@/src/shared/lib';
import { useDiscoverFilters } from '@/src/stores/discoverFilters';
import type { Genre, MediaKind } from '@/src/data/api/types';

interface Props {
  title?: string;
  genres?: Genre[];
  /** Tipo usado ao abrir a descoberta a partir de um chip. */
  kind?: MediaKind;
  max?: number;
  variant?: 'default' | 'outline';
}

export function GenreChipsSection({
  title = 'Gêneros',
  genres,
  kind = 'movie',
  max = 14,
  variant = 'default',
}: Props) {
  const presetGenre = useDiscoverFilters((s) => s.presetGenre);

  if (!genres || genres.length === 0) return null;

  const openGenre = (genreId: number) => {
    presetGenre(kind, genreId);
    router.push(routes.discover);
  };

  return (
    <Section title={title}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
      >
        {genres.slice(0, max).map((g) => (
          <Chip key={g.id} label={g.name} variant={variant} onPress={() => openGenre(g.id)} />
        ))}
      </ScrollView>
    </Section>
  );
}
