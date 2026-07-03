import { router } from 'expo-router';

import { SnapshotRail } from '@/src/features/media';
import { Section } from '@/src/shared/ui';
import { routes } from '@/src/shared/lib';
import type { LibraryEntry } from '@/src/stores/library';

interface Props {
  entries: LibraryEntry[];
}

/** Próximos títulos da lista "quero ver" do usuário. */
export function WatchlistRail({ entries }: Props) {
  if (entries.length === 0) return null;
  return (
    <Section title="Na sua lista" onSeeAll={() => router.push(routes.library)}>
      <SnapshotRail entries={entries} />
    </Section>
  );
}
