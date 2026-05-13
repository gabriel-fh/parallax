import { useMemo } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { ErrorState, LoadingScreen } from '@/src/shared/ui';
import { episodeLabel, normalizeCast, normalizeCrew } from '@/src/shared/lib';
import { useTvDetail, useTvEpisode } from '@/src/data/queries';
import { CastListView } from '../CastListView';

export function EpisodeCastScreen() {
  const { tvId, seasonNumber, episodeNumber } = useLocalSearchParams<{
    tvId: string;
    seasonNumber: string;
    episodeNumber: string;
  }>();
  const tvIdNum = Number(tvId);
  const seasonNum = Number(seasonNumber);
  const epNum = Number(episodeNumber);

  const tv = useTvDetail(tvIdNum);
  const ep = useTvEpisode(tvIdNum, seasonNum, epNum);

  const cast = useMemo(() => {
    const credits = tv.data?.aggregate_credits ?? tv.data?.credits;
    return normalizeCast(credits?.cast ?? []);
  }, [tv.data]);

  const crew = useMemo(() => normalizeCrew(ep.data?.crew ?? []), [ep.data]);
  const guests = useMemo(() => normalizeCast(ep.data?.guest_stars ?? []), [ep.data]);

  if (ep.isLoading) return <LoadingScreen />;
  if (ep.isError || !ep.data) return <ErrorState />;

  const monogram = episodeLabel(seasonNum, epNum);
  const epTitle = ep.data.name ? `${monogram} · ${ep.data.name}` : monogram;

  return (
    <CastListView
      eyebrow={tv.data?.name ?? ''}
      title={`Elenco do episódio · ${epTitle}`}
      cast={cast}
      crew={crew}
      guests={guests}
    />
  );
}
