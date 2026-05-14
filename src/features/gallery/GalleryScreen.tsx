import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { palette } from '@/src/shared/theme';
import { EmptyState, ErrorState, LoadingScreen, PillGroup } from '@/src/shared/ui';
import { useKindIdParams } from '@/src/shared/lib';

import { GalleryHeader } from './components/GalleryHeader';
import { MasonryList } from './components/MasonryList';
import { useGalleryViewModel, type GalleryKind } from './lib/useGalleryViewModel';

export function GalleryScreen() {
  const insets = useSafeAreaInsets();
  const { kind, id } = useKindIdParams<GalleryKind>();
  const vm = useGalleryViewModel(kind, id);

  if (vm.loading) return <LoadingScreen />;
  if (vm.error) return <ErrorState />;

  return (
    <View style={{ flex: 1, backgroundColor: palette.bg }}>
      <GalleryHeader title={vm.title} />
      <PillGroup options={vm.options} value={vm.filter} onChange={vm.setFilter} bordered />

      {vm.visible.length === 0 ? (
        <EmptyState title="Nenhuma imagem neste filtro." />
      ) : (
        <MasonryList
          key={vm.filter}
          images={vm.visible}
          columns={2}
          paddingHorizontal={20}
          bottomPadding={insets.bottom + 24}
        />
      )}
    </View>
  );
}
