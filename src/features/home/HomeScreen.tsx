import { ScrollView, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { palette } from '@/src/shared/theme';
import { ErrorState } from '@/src/shared/ui';
import { MediaKindToggle } from '@/src/features/media';

import { HomeTopBar } from './components/HomeTopBar';
import { TrendingWindowToggle } from './components/TrendingWindowToggle';
import { HomeHeroSlot } from './components/HomeHeroSlot';
import { GenreChipsSection } from './components/GenreChipsSection';
import { HomeRailSection } from './components/HomeRailSection';
import { PopularPeopleSection } from './components/PopularPeopleSection';
import { useHomeData } from './lib/useHomeData';

export function HomeScreen() {
  const vm = useHomeData();

  if (vm.trending.error) {
    return (
      <View style={{ flex: 1, backgroundColor: palette.bg, justifyContent: 'center' }}>
        <ErrorState />
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.bg }}
      contentContainerStyle={{ paddingBottom: 140 }}
      showsVerticalScrollIndicator={false}
    >
      <HomeTopBar />

      <Animated.View entering={FadeInDown.delay(80).duration(400)} style={{ marginTop: 18 }}>
        <MediaKindToggle />
      </Animated.View>

      <TrendingWindowToggle value={vm.trendingWindow} onChange={vm.setTrendingWindow} />
      <HomeHeroSlot items={vm.trending.items} loading={vm.trending.loading} />

      <GenreChipsSection genres={vm.genres} />

      {vm.rails.map((rail) => (
        <HomeRailSection key={rail.title} kind={vm.mediaKind} {...rail} />
      ))}

      <PopularPeopleSection people={vm.people.items} loading={vm.people.loading} />

      <View style={{ height: 60 }} />
    </ScrollView>
  );
}
