import { SnapshotRail } from '@/src/features/media';
import { Section } from '@/src/shared/ui';
import type { LibraryEntry } from '@/src/stores/library';

interface Props {
  entries: LibraryEntry[];
}

/** Trilho com os últimos títulos marcados como assistidos (com nota). */
export function RecentWatchedRail({ entries }: Props) {
  if (entries.length === 0) return null;
  return (
    <Section title="Assistidos recentemente">
      <SnapshotRail entries={entries} />
    </Section>
  );
}
