import { ScrollView } from 'react-native';
import { Section } from '@/src/shared/ui';
import { PosterCard } from '@/src/features/media';
import type { MediaKind } from '@/src/data/api/types';
import type { PersonCreditItem } from '../lib/types';

interface Props {
  title: string;
  kind: MediaKind;
  credits: PersonCreditItem[];
  max?: number;
  prefix: string;
  onSeeAll?: () => void;
}

export function PersonCreditsRail({ title, kind, credits, max = 30, prefix, onSeeAll }: Props) {
  if (!credits || credits.length === 0) return null;
  const items = credits.slice(0, max);
  const total = credits.length;
  return (
    <Section
      title={title}
      count={String(total)}
      onSeeAll={onSeeAll && total > items.length ? onSeeAll : undefined}
    >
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
            posterPath={m.poster_path ?? null}
            year={kind === 'movie' ? m.release_date : m.first_air_date}
            rating={m.vote_average}
          />
        ))}
      </ScrollView>
    </Section>
  );
}
