import { useEffect } from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider, DarkTheme } from '@react-navigation/native';
import { QueryClientProvider } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import * as SplashScreen from 'expo-splash-screen';
import 'react-native-reanimated';

import { queryClient } from '@/src/data/queryClient';
import { bootstrapAuth, bootstrapLibrarySync } from '@/src/stores/auth';
import { fonts, palette, useAppFonts } from '@/src/shared/theme';
import { ToastHost } from '@/src/shared/ui';

SplashScreen.preventAutoHideAsync().catch(() => {});

// Liga o token da conta ao appClient e a sincronização da biblioteca (uma vez)
bootstrapAuth();
bootstrapLibrarySync();

const navTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: palette.bg,
    card: palette.bg,
    text: palette.text,
    border: palette.border,
    primary: palette.text,
    notification: palette.text,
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
    return <View style={{ flex: 1, backgroundColor: palette.bg }} />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: palette.bg }}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider value={navTheme}>
          <BottomSheetModalProvider>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: palette.bg },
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
            <Stack.Screen name="collection/[id]" />
            <Stack.Screen name="company/[id]" />
            <Stack.Screen name="company/[id]/movies" />
            <Stack.Screen name="company/[id]/tv" />
            <Stack.Screen name="person/[id]/movies" />
            <Stack.Screen name="person/[id]/tv" />
            <Stack.Screen
              name="video/[mediaKind]/[mediaId]"
              options={{ animation: 'slide_from_bottom', presentation: 'card' }}
            />
            <Stack.Screen name="discover" />
            <Stack.Screen name="watch-now" />
            <Stack.Screen
              name="auth"
              options={{ animation: 'slide_from_bottom', presentation: 'card' }}
            />
            <Stack.Screen
              name="profile-backdrop"
              options={{ animation: 'slide_from_bottom', presentation: 'card' }}
            />
            <Stack.Screen name="services" />
            <Stack.Screen
              name="wrapped"
              options={{ animation: 'slide_from_bottom', presentation: 'card' }}
            />
          </Stack>
          <ToastHost />
          </BottomSheetModalProvider>
          <StatusBar style="light" />
        </ThemeProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
