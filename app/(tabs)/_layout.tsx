import { Tabs } from 'expo-router';
import { Pressable, View, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { Text } from '@/src/components/primitives/Text';
import { palette } from '@/src/theme/tokens';

type Variant = 'home' | 'search' | 'collection';

const ICONS: Record<Variant, keyof typeof Feather.glyphMap> = {
  home: 'home',
  search: 'search',
  collection: 'bookmark',
};

function TabBar({ state, descriptors, navigation }: any) {
  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      <BlurView intensity={40} tint="dark" style={styles.blur}>
        <View style={styles.row}>
          {state.routes.map((route: any, index: number) => {
            const { options } = descriptors[route.key];
            const focused = state.index === index;
            const variant: Variant = (options.tabBarItemVariant as Variant) ?? 'home';
            return (
              <Pressable
                key={route.key}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  const event = navigation.emit({
                    type: 'tabPress',
                    target: route.key,
                    canPreventDefault: true,
                  });
                  if (!focused && !event.defaultPrevented) {
                    navigation.navigate(route.name);
                  }
                }}
                style={styles.tab}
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

export default function TabLayout() {
  return (
    <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" options={{ title: 'Início', tabBarItemVariant: 'home' } as any} />
      <Tabs.Screen
        name="explore"
        options={{ title: 'Buscar', tabBarItemVariant: 'search' } as any}
      />
      <Tabs.Screen
        name="library"
        options={{ title: 'Salvos', tabBarItemVariant: 'collection' } as any}
      />
    </Tabs>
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
  blur: { width: '100%' },
  row: {
    flexDirection: 'row',
    paddingVertical: 12,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
