import { useMemo } from 'react';
import { View } from 'react-native';

import { MediaList, MediaListHeader } from '@/src/features/media';
import { useIdParam } from '@/src/shared/lib';
import { palette } from '@/src/shared/theme';
import type { TvSummary } from '@/src/data/api/types';

import { usePersonViewModel } from './lib/usePersonViewModel';

export function PersonTvScreen() {
  const vm = usePersonViewModel(useIdParam());

  const items = useMemo<TvSummary[]>(() => {
    const seen = new Set<number>();
    const result: TvSummary[] = [];
    for (const t of vm.shows) {
      if (seen.has(t.id)) continue;
      seen.add(t.id);
      result.push(t as unknown as TvSummary);
    }
    return result.sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0));
  }, [vm.shows]);

  return (
    <View style={{ flex: 1, backgroundColor: palette.bg }}>
      <MediaList
        kind="tv"
        items={items}
        loading={vm.loading}
        error={vm.error}
        header={
          <MediaListHeader
            eyebrow="Séries"
            title={vm.data?.name ?? ''}
            subtitle={items.length > 0 ? `${items.length} ${items.length === 1 ? 'crédito' : 'créditos'}` : undefined}
          />
        }
        emptyTitle="Nenhuma série encontrada."
      />
    </View>
  );
}
