import { ScrollView } from 'react-native';
import { Chip, Section } from '@/src/shared/ui';
import type { Genre } from '@/src/data/api/types';

interface Props {
  title?: string;
  genres?: Genre[];
  max?: number;
  variant?: 'default' | 'outline';
}

export function GenreChipsSection({
  title = 'Gêneros',
  genres,
  max = 14,
  variant = 'default',
}: Props) {
  if (!genres || genres.length === 0) return null;
  return (
    <Section title={title}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
      >
        {genres.slice(0, max).map((g) => (
          <Chip key={g.id} label={g.name} variant={variant} />
        ))}
      </ScrollView>
    </Section>
  );
}
