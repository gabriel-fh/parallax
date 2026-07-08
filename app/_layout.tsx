import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { DarkTheme, ThemeProvider } from "expo-router/react-navigation";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "react-native-reanimated";

import { queryClient } from "@/src/data/queryClient";
import { AuthGateModal } from "@/src/features/profile";
import { fonts, palette, useAppFonts } from "@/src/shared/theme";
import { ToastHost } from "@/src/shared/ui";
import { bootstrapAuth, bootstrapProfileSync } from "@/src/stores/auth";

SplashScreen.preventAutoHideAsync().catch(() => {});

// Liga a sessão do Supabase ao app e o sync das preferências de perfil (uma vez)
bootstrapAuth();
bootstrapProfileSync();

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
    regular: { fontFamily: fonts.body, fontWeight: "400" as const },
    medium: { fontFamily: fonts.bodyMedium, fontWeight: "500" as const },
    bold: { fontFamily: fonts.bodyBold, fontWeight: "700" as const },
    heavy: { fontFamily: fonts.display, fontWeight: "900" as const },
  },
};

export const unstable_settings = {
  anchor: "(tabs)",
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
                animation: "fade_from_bottom",
              }}
            >
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="movie/[id]" options={{ animation: "slide_from_bottom", presentation: "card" }} />
              <Stack.Screen name="tv/[id]" options={{ animation: "slide_from_bottom", presentation: "card" }} />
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
                options={{ animation: "slide_from_bottom", presentation: "card" }}
              />
              <Stack.Screen name="discover" />
              <Stack.Screen name="watch-now" />
              <Stack.Screen name="auth" options={{ animation: "slide_from_bottom", presentation: "card" }} />
              <Stack.Screen name="connections" />
              <Stack.Screen
                name="profile-backdrop"
                options={{ animation: "slide_from_bottom", presentation: "card" }}
              />
              <Stack.Screen name="services" />
              <Stack.Screen name="wrapped" options={{ animation: "slide_from_bottom", presentation: "card" }} />
              <Stack.Screen
                name="edit-profile"
                options={{ animation: "slide_from_bottom", presentation: "card" }}
              />
              <Stack.Screen
                name="delete-account"
                options={{ animation: "slide_from_bottom", presentation: "card" }}
              />
            </Stack>
            <ToastHost />
            <AuthGateModal />
          </BottomSheetModalProvider>
          <StatusBar style="light" />
        </ThemeProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
