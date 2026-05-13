import { useEffect } from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider, DarkTheme } from '@react-navigation/native';
import { QueryClientProvider } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import * as SplashScreen from 'expo-splash-screen';
import 'react-native-reanimated';

import { queryClient } from '@/src/services/queryClient';
import { useAppFonts } from '@/src/theme/useFonts';
import { palette, fonts } from '@/src/theme/tokens';

SplashScreen.preventAutoHideAsync().catch(() => {});

const navTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: palette.ink,
    card: palette.ink,
    text: palette.cream,
    border: palette.hairline,
    primary: palette.saffron,
    notification: palette.saffron,
  },
  fonts: {
    regular: { fontFamily: fonts.body, fontWeight: '400' as const },
    medium: { fontFamily: fonts.bodyMedium, fontWeight: '500' as const },
    bold: { fontFamily: fonts.bodyBold, fontWeight: '700' as const },
    heavy: { fontFamily: fonts.display, fontWeight: '900' as const },
  },
};

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const loaded = useAppFonts();

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync().catch(() => {});
  }, [loaded]);

  if (!loaded) {
    return <View style={{ flex: 1, backgroundColor: palette.ink }} />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: palette.ink }}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider value={navTheme}>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: palette.ink },
              animation: 'fade_from_bottom',
            }}
          >
            <Stack.Screen name="(tabs)" />
            <Stack.Screen
              name="movie/[id]"
              options={{ animation: 'slide_from_bottom', presentation: 'card' }}
            />
            <Stack.Screen
              name="tv/[id]"
              options={{ animation: 'slide_from_bottom', presentation: 'card' }}
            />
            <Stack.Screen name="person/[id]" />
            <Stack.Screen name="season/[tvId]/[seasonNumber]" />
            <Stack.Screen name="episode/[tvId]/[seasonNumber]/[episodeNumber]" />
            <Stack.Screen name="cast/season/[tvId]/[seasonNumber]" />
            <Stack.Screen name="cast/episode/[tvId]/[seasonNumber]/[episodeNumber]" />
          </Stack>
          <StatusBar style="light" />
        </ThemeProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
