import { View } from 'react-native';

import { MediaList } from '@/src/features/media';
import { ListHeader } from '@/src/shared/ui';
import { useIdParam } from '@/src/shared/lib';
import { palette } from '@/src/shared/theme';
import type { TvSummary } from '@/src/data/api/types';

import { usePersonViewModel } from './lib/usePersonViewModel';

export function PersonTvScreen() {
  const vm = usePersonViewModel(useIdParam());
  const items = vm.shows as unknown as TvSummary[];

  return (
    <View style={{ flex: 1, backgroundColor: palette.bg }}>
      <MediaList
        kind="tv"
        items={items}
        loading={vm.loading}
        error={vm.error}
        header={
          <ListHeader
            eyebrow="Séries"
            title={vm.data?.name ?? ''}
            subtitle={
              items.length > 0
                ? `${items.length} ${items.length === 1 ? 'crédito' : 'créditos'}`
                : undefined
            }
          />
        }
        emptyTitle="Nenhuma série encontrada."
      />
    </View>
  );
}
