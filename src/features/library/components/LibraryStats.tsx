import { useMemo } from 'react';
import { StatBar } from '@/src/shared/ui';
import type { Bookmark } from '@/src/stores/preferences';

interface Props {
  bookmarks: Bookmark[];
}

export function LibraryStats({ bookmarks }: Props) {
  const items = useMemo(
    () => [
      { label: 'Total', value: String(bookmarks.length) },
      {
        label: 'Filmes',
        value: String(bookmarks.filter((b) => b.kind === 'movie').length),
      },
      {
        label: 'Séries',
        value: String(bookmarks.filter((b) => b.kind === 'tv').length),
      },
    ],
    [bookmarks],
  );
  return <StatBar items={items} withDividers />;
}
