import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, {
  FadeInDown,
  useAnimatedScrollHandler,
  useSharedValue,
} from 'react-native-reanimated';

import { buildImageUrl } from '@/src/data/api/client';
import { fonts, palette, radii, spacing } from '@/src/shared/theme';
import { EmptyState, ListHeader, StickyHeader, Text } from '@/src/shared/ui';

import { WrappedStat } from './components/WrappedStat';
import { useWrappedViewModel } from './lib/useWrappedViewModel';

export function WrappedScreen() {
  const vm = useWrappedViewModel();

  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });

  const bestPoster = buildImageUrl(vm.bestRated?.snapshot.posterPath, 'w300');

  return (
    <View style={{ flex: 1, backgroundColor: palette.bg }}>
      <StickyHeader scrollY={scrollY} back title="Retrospectiva" />

      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: 140 }}
        showsVerticalScrollIndicator={false}
      >
        <ListHeader showBack={false} eyebrow="Perfil" title="Retrospectiva" />

        {!vm.hasData ? (
          <EmptyState
            icon="film"
            framed
            title="Ainda sem números"
            description="Marque títulos como assistidos para montar a sua retrospectiva."
          />
        ) : (
          <>
            <Animated.View entering={FadeInDown.duration(500)} style={styles.intro}>
              <Text style={styles.introTitle}>
                Sua jornada{'\n'}no cinema, em números
              </Text>
            </Animated.View>

            <WrappedStat
              index={0}
              eyebrow="Tempo de tela"
              value={vm.hoursLabel}
              caption="somando a duração de tudo que você marcou como assistido"
              gold
            />

            <WrappedStat
              index={1}
              eyebrow="Títulos assistidos"
              value={String(vm.totalWatched)}
              caption={`${vm.movieCount} ${vm.movieCount === 1 ? 'filme' : 'filmes'} · ${vm.showCount} ${vm.showCount === 1 ? 'série' : 'séries'}`}
            />

            {vm.topGenre ? (
              <WrappedStat
                index={2}
                eyebrow="Seu gênero"
                value={vm.topGenre.name}
                caption={`presente em ${vm.topGenre.count} ${vm.topGenre.count === 1 ? 'título' : 'títulos'} da sua lista`}
              />
            ) : null}

            {vm.favoriteDecade ? (
              <WrappedStat
                index={3}
                eyebrow="Sua década"
                value={vm.favoriteDecade}
                caption="a época que mais aparece no que você assiste"
              />
            ) : null}

            {vm.busiestMonth ? (
              <WrappedStat
                index={4}
                eyebrow="Mês mais cinéfilo"
                value={vm.busiestMonth}
                caption="quando você mais marcou títulos como assistidos"
              />
            ) : null}

            {vm.averageRating ? (
              <WrappedStat
                index={5}
                eyebrow="Sua régua"
                value={`★ ${vm.averageRating}`}
                caption="média das suas notas"
                gold
              />
            ) : null}

            {vm.bestRated ? (
              <Animated.View
                entering={FadeInDown.delay(120 + 6 * 110).duration(500)}
                style={styles.bestCard}
              >
                <View style={{ flex: 1 }}>
                  <Text variant="overline">SEU FAVORITO</Text>
                  <Text numberOfLines={2} style={styles.bestTitle}>
                    {vm.bestRated.snapshot.title}
                  </Text>
                  <Text variant="mono" style={{ color: palette.star, marginTop: 8 }}>
                    ★ {((vm.bestRated.rating ?? 0) / 2).toFixed(1).replace('.0', '')}/5 — sua nota
                  </Text>
                </View>
                {bestPoster ? (
                  <Image
                    source={{ uri: bestPoster }}
                    style={styles.bestPoster}
                    contentFit="cover"
                    cachePolicy="memory-disk"
                  />
                ) : null}
              </Animated.View>
            ) : null}

            <Animated.View
              entering={FadeInDown.delay(120 + 7 * 110).duration(500)}
              style={styles.footer}
            >
              <Text variant="small" style={{ textAlign: 'center' }}>
                Continue marcando o que assiste — os números crescem com você.
              </Text>
            </Animated.View>
          </>
        )}
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  intro: {
    paddingHorizontal: spacing.screen,
    marginTop: spacing.gap,
    marginBottom: spacing.row,
  },
  introTitle: {
    fontFamily: fonts.display,
    fontSize: 32,
    lineHeight: 36,
    letterSpacing: -1,
    color: palette.text,
  },
  bestCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.row,
    marginHorizontal: spacing.screen,
    marginTop: spacing.row,
    padding: spacing.screen,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: palette.borderStrong,
    backgroundColor: palette.surface,
  },
  bestTitle: {
    fontFamily: fonts.display,
    fontSize: 24,
    lineHeight: 28,
    letterSpacing: -0.6,
    color: palette.text,
    marginTop: 10,
  },
  bestPoster: {
    width: 84,
    height: 126,
    borderRadius: radii.md,
    backgroundColor: palette.card,
  },
  footer: {
    marginTop: spacing.section,
    paddingHorizontal: spacing.section,
  },
});
