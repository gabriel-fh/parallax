import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { palette } from '@/src/shared/theme';
import { HeroCarousel, HERO_H } from '@/src/features/media';
import type { TrendingItem } from '@/src/data/api/types';

interface Props {
  items: TrendingItem[];
  loading?: boolean;
}

export function HomeHeroSlot({ items, loading }: Props) {
  return (
    <Animated.View entering={FadeInDown.delay(140).duration(450)} style={styles.wrap}>
      {loading ? <View style={styles.placeholder} /> : <HeroCarousel items={items} />}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 10 },
  placeholder: {
    height: HERO_H,
    marginHorizontal: 20,
    backgroundColor: palette.card,
    borderRadius: 16,
  },
});
