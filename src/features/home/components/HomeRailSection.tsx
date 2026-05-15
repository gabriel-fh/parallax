import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Section, Text } from '@/src/shared/ui';
import { LoaderRail, PosterRail } from '@/src/features/media';
import type { MediaKindFilter } from '@/src/stores/preferences';
import type { MovieSummary, TvSummary } from '@/src/data/api/types';
import { MiniLabel } from './MiniLabel';

interface Props {
  kind: MediaKindFilter;
  title: string;
  ranked?: boolean;
  movies?: MovieSummary[];
  moviesLoading?: boolean;
  shows?: TvSummary[];
  showsLoading?: boolean;
}

export function HomeRailSection({
  kind,
  title,
  ranked,
  movies,
  moviesLoading,
  shows,
  showsLoading,
}: Props) {
  if (kind === 'movie') {
    return (
      <Animated.View entering={FadeInDown.duration(380)} style={{ marginTop: 36 }}>
        <Section title={title} spacing={0}>
          {moviesLoading ? (
            <LoaderRail />
          ) : (
            <PosterRail key="movie" kind="movie" data={movies ?? []} ranked={ranked} />
          )}
        </Section>
      </Animated.View>
    );
  }
  if (kind === 'tv') {
    return (
      <Animated.View entering={FadeInDown.duration(380)} style={{ marginTop: 36 }}>
        <Section title={title} spacing={0}>
          {showsLoading ? (
            <LoaderRail />
          ) : (
            <PosterRail key="tv" kind="tv" data={shows ?? []} ranked={ranked} />
          )}
        </Section>
      </Animated.View>
    );
  }
  return (
    <Animated.View entering={FadeInDown.duration(400)} style={{ marginTop: 36 }}>
      <View style={styles.header}>
        <Text variant="h2">{title}</Text>
        <MiniLabel label="Filmes" />
      </View>
      {moviesLoading ? (
        <LoaderRail />
      ) : (
        <PosterRail key="movie" kind="movie" data={movies ?? []} ranked={ranked} />
      )}
      <View style={styles.subHeader}>
        <MiniLabel label="Séries" />
      </View>
      {showsLoading ? (
        <LoaderRail />
      ) : (
        <PosterRail key="tv" kind="tv" data={shows ?? []} ranked={ranked} />
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  subHeader: { marginTop: 24, paddingHorizontal: 20, marginBottom: 14 },
});
