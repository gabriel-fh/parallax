import { useMemo } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { ErrorState, LoadingScreen } from '@/src/shared/ui';
import { normalizeCast, normalizeCrew } from '@/src/shared/lib';
import { useTvDetail, useTvSeason } from '@/src/data/queries';
import { CastListView } from '../CastListView';

export function SeasonCastScreen() {
  const { tvId, seasonNumber } = useLocalSearchParams<{
    tvId: string;
    seasonNumber: string;
  }>();
  const tvIdNum = Number(tvId);
  const seasonNum = Number(seasonNumber);

  const tv = useTvDetail(tvIdNum);
  const season = useTvSeason(tvIdNum, seasonNum);

  const cast = useMemo(() => normalizeCast(season.data?.credits?.cast ?? []), [season.data]);
  const crew = useMemo(() => normalizeCrew(season.data?.credits?.crew ?? []), [season.data]);

  if (season.isLoading) return <LoadingScreen />;
  if (season.isError || !season.data) return <ErrorState />;

  return (
    <CastListView
      eyebrow={tv.data?.name ?? ''}
      title={`Elenco da temporada ${seasonNum}`}
      cast={cast}
      crew={crew}
    />
  );
}
