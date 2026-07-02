import { ErrorState, LoadingScreen } from '@/src/shared/ui';
import { episodeLabel, useEpisodeParams } from '@/src/shared/lib';
import { CastListView } from '../CastListView';
import { useEpisodeCastList } from '../lib/useEpisodeCastList';

export function EpisodeCastScreen() {
  const { tvId, seasonNumber, episodeNumber } = useEpisodeParams();
  const vm = useEpisodeCastList(tvId, seasonNumber, episodeNumber);

  if (vm.loading) return <LoadingScreen variant="list" />;
  if (vm.error) return <ErrorState />;

  const monogram = episodeLabel(seasonNumber, episodeNumber);
  const title = `Elenco do episódio · ${vm.episodeName ? `${monogram} · ${vm.episodeName}` : monogram}`;

  return (
    <CastListView
      eyebrow={vm.showName}
      title={title}
      cast={vm.cast}
      crew={vm.crew}
      guests={vm.guests}
    />
  );
}
