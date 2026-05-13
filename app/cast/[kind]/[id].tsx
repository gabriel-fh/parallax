import { useMemo } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

import { Text } from '@/src/components/primitives/Text';
import { CastListView, type CastMemberInput } from '@/src/components/cast/CastListView';
import { ErrorState } from '@/src/components/media/ErrorState';
import { useMovieDetail } from '@/src/hooks/queries/useMovies';
import { useTvDetail } from '@/src/hooks/queries/useTv';
import { palette } from '@/src/theme/tokens';

function castRole(member: any): string {
  return member.character ?? member.roles?.[0]?.character ?? '';
}

function crewRole(member: any): string {
  return member.job ?? member.jobs?.[0]?.job ?? member.department ?? '';
}

export default function CastScreen() {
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

  const cast: CastMemberInput[] = useMemo(
    () =>
      (credits?.cast ?? []).map((m: any) => ({
        id: m.id,
        name: m.name,
        role: castRole(m),
        profile_path: m.profile_path,
      })),
    [credits],
  );

  const crew: CastMemberInput[] = useMemo(
    () =>
      (credits?.crew ?? []).map((m: any) => ({
        id: m.id,
        name: m.name,
        role: crewRole(m),
        profile_path: m.profile_path,
      })),
    [credits],
  );

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: palette.bg, alignItems: 'center', justifyContent: 'center' }}>
        <Text variant="small">Carregando…</Text>
      </View>
    );
  }
  if (isError || !data) return <ErrorState />;

  const title = kind === 'movie' ? (data as any).title : (data as any).name;

  return (
    <CastListView
      eyebrow="Equipe completa"
      title={title}
      cast={cast}
      crew={crew}
    />
  );
}
