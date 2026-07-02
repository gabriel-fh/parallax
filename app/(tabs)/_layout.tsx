import { Tabs } from 'expo-router';
import { TabBar } from '@/src/features/navigation/TabBar';

export default function TabLayout() {
  return (
    <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen
        name="index"
        options={{ title: 'Início', tabBarItemVariant: 'home' } as any}
      />
      <Tabs.Screen
        name="explore"
        options={{ title: 'Buscar', tabBarItemVariant: 'search' } as any}
      />
      <Tabs.Screen
        name="library"
        options={{ title: 'Biblioteca', tabBarItemVariant: 'collection' } as any}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: 'Perfil', tabBarItemVariant: 'profile' } as any}
      />
    </Tabs>
  );
}
