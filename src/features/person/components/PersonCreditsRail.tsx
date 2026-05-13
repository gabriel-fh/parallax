import { ScrollView } from 'react-native';
import { Section } from '@/src/shared/ui';
import { PosterCard } from '@/src/features/media';
import type { MediaKind } from '@/src/data/api/types';

interface CreditItem {
  id: number;
  poster_path: string | null;
  vote_average: number;
  title?: string;
  name?: string;
  release_date?: string;
  first_air_date?: string;
  credit_id?: string;
}

interface Props {
  title: string;
  kind: MediaKind;
  credits: CreditItem[];
  max?: number;
  prefix: string;
}

export function PersonCreditsRail({ title, kind, credits, max = 30, prefix }: Props) {
  if (!credits || credits.length === 0) return null;
  const items = credits.slice(0, max);
  return (
    <Section title={title} count={String(credits.length)}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20 }}
      >
        {items.map((m) => (
          <PosterCard
            key={`${prefix}-${m.id}-${m.credit_id ?? ''}`}
            id={m.id}
            kind={kind}
            title={(kind === 'movie' ? m.title : m.name) ?? ''}
            posterPath={m.poster_path}
            year={kind === 'movie' ? m.release_date : m.first_air_date}
            rating={m.vote_average}
          />
        ))}
      </ScrollView>
    </Section>
  );
}
