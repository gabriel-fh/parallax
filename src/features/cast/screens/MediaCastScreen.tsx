import { useMemo } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { ErrorState, LoadingScreen } from '@/src/shared/ui';
import { normalizeCast, normalizeCrew } from '@/src/shared/lib';
import { useMovieDetail, useTvDetail } from '@/src/data/queries';
import { CastListView } from '../CastListView';

export function MediaCastScreen() {
  const { kind, id } = useLocalSearchParams<{ kind: 'movie' | 'tv'; id: string }>();
  const numId = Number(id);

  const movie = useMovieDetail(kind === 'movie' ? numId : undefined);
  const tv = useTvDetail(kind === 'tv' ? numId : undefined);
  const data = kind === 'movie' ? movie.data : tv.data;
  const isLoading = kind === 'movie' ? movie.isLoading : tv.isLoading;
  const isError = kind === 'movie' ? movie.isError : tv.isError;

  const credits = useMemo(() => {
    if (!data) return null;
    if (kind === 'tv') {
      return (data as any).aggregate_credits ?? (data as any).credits ?? null;
    }
    return (data as any).credits ?? null;
  }, [data, kind]);

  const cast = useMemo(() => normalizeCast(credits?.cast ?? []), [credits]);
  const crew = useMemo(() => normalizeCrew(credits?.crew ?? []), [credits]);

  if (isLoading) return <LoadingScreen />;
  if (isError || !data) return <ErrorState />;

  const title = kind === 'movie' ? (data as any).title : (data as any).name;

  return <CastListView eyebrow="Equipe completa" title={title} cast={cast} crew={crew} />;
}
