import { Pressable, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { palette } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';
import { useTabScroll } from '@/src/stores/tabScroll';

export type TabVariant = 'home' | 'search' | 'collection' | 'profile';

const ICONS: Record<TabVariant, keyof typeof Feather.glyphMap> = {
  home: 'home',
  search: 'search',
  collection: 'bookmark',
  profile: 'user',
};

export function TabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      <BlurView intensity={40} tint="dark" style={{ width: '100%' }}>
        <View style={styles.row}>
          {state.routes.map((route, index) => {
            const { options } = descriptors[route.key];
            const focused = state.index === index;
            const variant = ((options as any).tabBarItemVariant as TabVariant) ?? 'home';
            return (
              <Pressable
                key={route.key}
                style={styles.tab}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  const event = navigation.emit({
                    type: 'tabPress',
                    target: route.key,
                    canPreventDefault: true,
                  });
                  if (!focused && !event.defaultPrevented) {
                    navigation.navigate(route.name as any);
                  } else if (focused) {
                    // Re-toque na aba ativa: rola o conteúdo de volta ao topo
                    useTabScroll.getState().requestScrollToTop(variant);
                  }
                }}
              >
                <Feather
                  name={ICONS[variant]}
                  size={20}
                  color={focused ? palette.text : palette.textMuted}
                />
                <Text
                  style={{
                    fontFamily: 'SpaceGrotesk_500Medium',
                    fontSize: 11,
                    color: focused ? palette.text : palette.textMuted,
                    marginTop: 6,
                  }}
                >
                  {options.title}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 18,
    borderRadius: 999,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: 'rgba(19, 19, 22, 0.85)',
  },
  row: { flexDirection: 'row', paddingVertical: 12 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
