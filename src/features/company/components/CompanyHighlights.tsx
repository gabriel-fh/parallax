import { Section } from '@/src/shared/ui';
import { MediaSummaryRow } from '@/src/features/media';
import type { MediaKind, MovieSummary, TvSummary } from '@/src/data/api/types';

interface Highlight {
  label: string;
  kind: MediaKind;
  item: MovieSummary | TvSummary;
}

interface Props {
  highlights: Highlight[];
}

export function CompanyHighlights({ highlights }: Props) {
  const visible = highlights.filter((h) => h.item);
  if (visible.length === 0) return null;
  return (
    <Section title="Destaques">
      {visible.map((h) => (
        <MediaSummaryRow
          key={`${h.label}-${h.item.id}`}
          kind={h.kind}
          item={h.item}
          eyebrow={h.label}
        />
      ))}
    </Section>
  );
}
