import { useMemo } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

import { Text } from '@/src/components/primitives/Text';
import { CastListView, type CastMemberInput } from '@/src/components/cast/CastListView';
import { ErrorState } from '@/src/components/media/ErrorState';
import { useTvDetail, useTvEpisode } from '@/src/hooks/queries/useTv';
import { palette } from '@/src/theme/tokens';

function castRole(member: any): string {
  return member.character ?? member.roles?.[0]?.character ?? '';
}

function crewRole(member: any): string {
  return member.job ?? member.jobs?.[0]?.job ?? member.department ?? '';
}

export default function EpisodeCastScreen() {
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

  // Show-level recurring cast (aggregate_credits gives the canonical list for TV).
  const cast: CastMemberInput[] = useMemo(() => {
    const credits = tv.data?.aggregate_credits ?? tv.data?.credits;
    return (credits?.cast ?? []).map((m: any) => ({
      id: m.id,
      name: m.name,
      role: castRole(m),
      profile_path: m.profile_path,
    }));
  }, [tv.data]);

  // Episode-specific crew (this episode's director, writers, etc.)
  const crew: CastMemberInput[] = useMemo(
    () =>
      (ep.data?.crew ?? []).map((m: any) => ({
        id: m.id,
        name: m.name,
        role: crewRole(m),
        profile_path: m.profile_path,
      })),
    [ep.data],
  );

  // Episode-specific guest appearances.
  const guests: CastMemberInput[] = useMemo(
    () =>
      (ep.data?.guest_stars ?? []).map((m: any) => ({
        id: m.id,
        name: m.name,
        role: castRole(m),
        profile_path: m.profile_path,
      })),
    [ep.data],
  );

  if (ep.isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: palette.bg, alignItems: 'center', justifyContent: 'center' }}>
        <Text variant="small">Carregando…</Text>
      </View>
    );
  }
  if (ep.isError || !ep.data) return <ErrorState />;

  const showName = tv.data?.name ?? '';
  const monogram = `S${String(seasonNum).padStart(2, '0')}E${String(epNum).padStart(2, '0')}`;
  const epTitle = ep.data.name ? `${monogram} · ${ep.data.name}` : monogram;

  return (
    <CastListView
      eyebrow={showName}
      title={`Elenco do episódio · ${epTitle}`}
      cast={cast}
      crew={crew}
      guests={guests}
    />
  );
}
