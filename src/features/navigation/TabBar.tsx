import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { palette } from '@/src/shared/theme';
import { useTabScroll } from '@/src/stores/tabScroll';
import { CurvedBottomTabs } from './components/CurvedBottomTabs';
import type { Tab } from './lib/types';

export type TabVariant = 'home' | 'search' | 'collection' | 'profile';

const ICONS: Record<TabVariant, keyof typeof Feather.glyphMap> = {
  home: 'home',
  search: 'search',
  collection: 'bookmark',
  profile: 'user',
};

function variantOf(options: object): TabVariant {
  return ((options as any).tabBarItemVariant as TabVariant) ?? 'home';
}

export function TabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const tabs: Tab[] = state.routes.map((route, index) => {
    const { options } = descriptors[route.key];
    const focused = state.index === index;
    const badge = (options as any).tabBarBadge;
    return {
      id: route.key,
      title: options.title ?? route.name,
      icon: (
        <Feather
          name={ICONS[variantOf(options)]}
          size={20}
          color={focused ? palette.text : palette.textMuted}
        />
      ),
      badge: typeof badge === 'number' ? badge : undefined,
    };
  });

  const handlePress = (index: number) => {
    Haptics.selectionAsync().catch(() => {});
    const route = state.routes[index];
    const event = navigation.emit({
      type: 'tabPress',
      target: route.key,
      canPreventDefault: true,
    });
    if (state.index !== index && !event.defaultPrevented) {
      navigation.navigate(route.name as any);
    } else if (state.index === index) {
      // Re-toque na aba ativa: rola o conteúdo de volta ao topo
      useTabScroll.getState().requestScrollToTop(variantOf(descriptors[route.key].options));
    }
  };

  return <CurvedBottomTabs tabs={tabs} currentIndex={state.index} onPress={handlePress} />;
}
