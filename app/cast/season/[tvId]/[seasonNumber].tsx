import { useMemo } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

import { Text } from '@/src/components/primitives/Text';
import { CastListView, type CastMemberInput } from '@/src/components/cast/CastListView';
import { ErrorState } from '@/src/components/media/ErrorState';
import { useTvDetail, useTvSeason } from '@/src/hooks/queries/useTv';
import { palette } from '@/src/theme/tokens';

function castRole(member: any): string {
  return member.character ?? member.roles?.[0]?.character ?? '';
}

function crewRole(member: any): string {
  return member.job ?? member.jobs?.[0]?.job ?? member.department ?? '';
}

export default function SeasonCastScreen() {
  const { tvId, seasonNumber } = useLocalSearchParams<{
    tvId: string;
    seasonNumber: string;
  }>();
  const tvIdNum = Number(tvId);
  const seasonNum = Number(seasonNumber);

  const tv = useTvDetail(tvIdNum);
  const season = useTvSeason(tvIdNum, seasonNum);

  const cast: CastMemberInput[] = useMemo(
    () =>
      (season.data?.credits?.cast ?? []).map((m: any) => ({
        id: m.id,
        name: m.name,
        role: castRole(m),
        profile_path: m.profile_path,
      })),
    [season.data],
  );

  const crew: CastMemberInput[] = useMemo(
    () =>
      (season.data?.credits?.crew ?? []).map((m: any) => ({
        id: m.id,
        name: m.name,
        role: crewRole(m),
        profile_path: m.profile_path,
      })),
    [season.data],
  );

  if (season.isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: palette.bg, alignItems: 'center', justifyContent: 'center' }}>
        <Text variant="small">Carregando…</Text>
      </View>
    );
  }
  if (season.isError || !season.data) return <ErrorState />;

  const showName = tv.data?.name ?? '';

  return (
    <CastListView
      eyebrow={showName}
      title={`Elenco da temporada ${seasonNum}`}
      cast={cast}
      crew={crew}
    />
  );
}
