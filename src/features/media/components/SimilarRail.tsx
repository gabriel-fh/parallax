import { Section } from '@/src/shared/ui';
import { PosterRail } from './PosterRail';
import type { MediaKind, MovieSummary, TvSummary } from '@/src/data/api/types';

interface Props {
  title: string;
  kind: MediaKind;
  data: (MovieSummary | TvSummary)[];
}

export function SimilarRail({ title, kind, data }: Props) {
  if (!data || data.length === 0) return null;
  return (
    <Section title={title}>
      <PosterRail kind={kind} data={data} />
    </Section>
  );
}
