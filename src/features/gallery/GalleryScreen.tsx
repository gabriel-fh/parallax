import { useMemo } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { palette } from '@/src/shared/theme';
import { EmptyState, ErrorState, LoadingScreen, PillGroup } from '@/src/shared/ui';
import { useMovieDetail, useTvDetail, usePersonDetail } from '@/src/data/queries';

import { GalleryHeader } from './components/GalleryHeader';
import { MasonryList } from './components/MasonryList';
import { useGalleryFilter, type ImageBuckets } from './lib/useGalleryFilter';

type Kind = 'movie' | 'tv' | 'person';

export function GalleryScreen() {
  const insets = useSafeAreaInsets();
  const { kind, id } = useLocalSearchParams<{ kind: Kind; id: string }>();
  const numId = Number(id);

  const movie = useMovieDetail(kind === 'movie' ? numId : undefined);
  const tv = useTvDetail(kind === 'tv' ? numId : undefined);
  const person = usePersonDetail(kind === 'person' ? numId : undefined);

  const data: any =
    kind === 'movie' ? movie.data : kind === 'tv' ? tv.data : person.data;
  const isLoading =
    kind === 'movie' ? movie.isLoading : kind === 'tv' ? tv.isLoading : person.isLoading;
  const isError =
    kind === 'movie' ? movie.isError : kind === 'tv' ? tv.isError : person.isError;

  const buckets: ImageBuckets = useMemo(
    () => ({
      backdrops: data?.images?.backdrops ?? [],
      posters: data?.images?.posters ?? [],
      logos: data?.images?.logos ?? [],
      profiles: data?.images?.profiles ?? [],
    }),
    [data],
  );

  const { filter, setFilter, visible, options } = useGalleryFilter(buckets);

  if (isLoading) return <LoadingScreen />;
  if (isError || !data) return <ErrorState />;

  const title = kind === 'movie' ? data.title : data.name;

  return (
    <View style={{ flex: 1, backgroundColor: palette.bg }}>
      <GalleryHeader title={title} />
      <PillGroup options={options} value={filter} onChange={setFilter} bordered />

      {visible.length === 0 ? (
        <EmptyState title="Nenhuma imagem neste filtro." />
      ) : (
        <MasonryList
          key={filter}
          images={visible}
          columns={2}
          paddingHorizontal={20}
          bottomPadding={insets.bottom + 24}
        />
      )}
    </View>
  );
}
