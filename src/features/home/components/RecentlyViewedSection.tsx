import { SnapshotRail } from '@/src/features/media';
import { Section } from '@/src/shared/ui';
import type { HistoryEntry } from '@/src/stores/history';

interface Props {
  entries: HistoryEntry[];
}

/** Trilho com os últimos títulos abertos pelo usuário. */
export function RecentlyViewedSection({ entries }: Props) {
  if (entries.length === 0) return null;
  return (
    <Section title="Vistos recentemente">
      <SnapshotRail entries={entries} />
    </Section>
  );
}
