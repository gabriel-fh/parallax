import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/src/components/primitives/Text';
import { MasonryList } from '@/src/components/media/MasonryList';
import { ErrorState } from '@/src/components/media/ErrorState';

import { useMovieDetail } from '@/src/hooks/queries/useMovies';
import { useTvDetail } from '@/src/hooks/queries/useTv';
import { usePersonDetail } from '@/src/hooks/queries/usePerson';
import { palette } from '@/src/theme/tokens';
import type { ImageItem } from '@/src/services/api/types';

type Kind = 'movie' | 'tv' | 'person';
type Filter = 'all' | 'backdrops' | 'posters' | 'logos' | 'profiles';

export default function GalleryScreen() {
  const insets = useSafeAreaInsets();
  const { kind, id } = useLocalSearchParams<{ kind: Kind; id: string }>();
  const numId = Number(id);
  const [filter, setFilter] = useState<Filter>('all');

  const movie = useMovieDetail(kind === 'movie' ? numId : undefined);
  const tv = useTvDetail(kind === 'tv' ? numId : undefined);
  const person = usePersonDetail(kind === 'person' ? numId : undefined);

  const data: any =
    kind === 'movie' ? movie.data : kind === 'tv' ? tv.data : person.data;
  const isLoading =
    kind === 'movie' ? movie.isLoading : kind === 'tv' ? tv.isLoading : person.isLoading;
  const isError =
    kind === 'movie' ? movie.isError : kind === 'tv' ? tv.isError : person.isError;

  const buckets = useMemo(() => {
    const backdrops: ImageItem[] = data?.images?.backdrops ?? [];
    const posters: ImageItem[] = data?.images?.posters ?? [];
    const logos: ImageItem[] = data?.images?.logos ?? [];
    const profiles: ImageItem[] = data?.images?.profiles ?? [];
    return { backdrops, posters, logos, profiles };
  }, [data]);

  const flatAll = useMemo(
    () => [
      ...buckets.backdrops,
      ...buckets.posters,
      ...buckets.logos,
      ...buckets.profiles,
    ],
    [buckets],
  );

  const visible = useMemo(() => {
    switch (filter) {
      case 'backdrops':
        return buckets.backdrops;
      case 'posters':
        return buckets.posters;
      case 'logos':
        return buckets.logos;
      case 'profiles':
        return buckets.profiles;
      default:
        return flatAll;
    }
  }, [filter, buckets, flatAll]);

  const filters = useMemo(
    () =>
      (
        [
          { value: 'all', label: 'Tudo', count: flatAll.length },
          { value: 'backdrops', label: 'Cenas', count: buckets.backdrops.length },
          { value: 'posters', label: 'Pôsteres', count: buckets.posters.length },
          { value: 'logos', label: 'Logos', count: buckets.logos.length },
          { value: 'profiles', label: 'Perfis', count: buckets.profiles.length },
        ] as { value: Filter; label: string; count: number }[]
      ).filter((f) => f.count > 0),
    [buckets, flatAll],
  );

  if (isLoading) {
    return (
      <View style={styles.center}>
        <Text variant="small">Carregando…</Text>
      </View>
    );
  }
  if (isError || !data) return <ErrorState />;

  const title =
    kind === 'movie' ? data.title : kind === 'tv' ? data.name : data.name;

  return (
    <View style={{ flex: 1, backgroundColor: palette.bg }}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn} hitSlop={10}>
          <Feather name="arrow-left" size={18} color={palette.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text variant="small">Galeria</Text>
          <Text variant="h3" numberOfLines={1} style={{ marginTop: 2 }}>
            {title}
          </Text>
        </View>
      </View>

      <View style={styles.filtersWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersContent}
        >
          {filters.map((f) => {
            const active = f.value === filter;
            return (
              <Pressable
                key={f.value}
                onPress={() => setFilter(f.value)}
                style={[
                  styles.filterBtn,
                  {
                    borderColor: active ? palette.text : palette.border,
                    backgroundColor: active ? palette.text : 'transparent',
                  },
                ]}
              >
                <Text
                  style={{
                    fontFamily: 'SpaceGrotesk_500Medium',
                    fontSize: 12,
                    lineHeight: 14,
                    color: active ? palette.bg : palette.textSecondary,
                  }}
                >
                  {f.label}
                </Text>
                <Text
                  style={{
                    fontFamily: 'JetBrainsMono_400Regular',
                    fontSize: 10,
                    lineHeight: 12,
                    color: active ? palette.bg : palette.textMuted,
                    marginLeft: 6,
                  }}
                >
                  {f.count}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {visible.length === 0 ? (
        <View style={{ paddingTop: 60, alignItems: 'center' }}>
          <Text variant="bodyMuted">Nenhuma imagem neste filtro.</Text>
        </View>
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

const FILTER_BAR_HEIGHT = 56;
const FILTER_BTN_HEIGHT = 32;

const styles = StyleSheet.create({
  center: { flex: 1, backgroundColor: palette.bg, alignItems: 'center', justifyContent: 'center' },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: palette.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: palette.border,
  },
  filtersWrap: {
    height: FILTER_BAR_HEIGHT,
    borderTopWidth: 1,
    borderTopColor: palette.border,
    borderBottomWidth: 1,
    borderBottomColor: palette.border,
  },
  filtersContent: {
    paddingHorizontal: 20,
    alignItems: 'center',
    height: FILTER_BAR_HEIGHT,
    gap: 8,
  },
  filterBtn: {
    height: FILTER_BTN_HEIGHT,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
});
