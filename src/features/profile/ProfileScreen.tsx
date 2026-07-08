import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useRef } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { FadeInDown, useAnimatedScrollHandler, useSharedValue } from "react-native-reanimated";

import { buildImageUrl, heroBackdropSize } from "@/src/data/api/client";
import { routes } from "@/src/shared/lib";
import { palette, radii, spacing } from "@/src/shared/theme";
import { IconButton, Text, type AppBottomSheetRef } from "@/src/shared/ui";
import { useTabScrollToTop } from "@/src/stores/tabScroll";

import { useAuth } from "@/src/stores/auth";
import { EditProfileSheet } from "./components/EditProfileSheet";
import { LibraryMergeSheet } from "./components/LibraryMergeSheet";
import { ProfileAvatar } from "./components/ProfileAvatar";
import { ProfileHero } from "./components/ProfileHero";
import { ProfileStatsGrid } from "./components/ProfileStatsGrid";
import { ProfileStickyBar } from "./components/ProfileStickyBar";
import { RecentWatchedRail } from "./components/RecentWatchedRail";
import { RhythmCard } from "./components/RhythmCard";
import { ServicesSummaryRow } from "./components/ServicesSummaryRow";
import { TopGenresCard } from "./components/TopGenresCard";
import { TopRatedList } from "./components/TopRatedList";
import { WatchlistRail } from "./components/WatchlistRail";
import { WrappedBanner } from "./components/WrappedBanner";
import { useProfileViewModel } from "./lib/useProfileViewModel";

const AVATAR_OVERLAP = 44;

export function ProfileScreen() {
  const vm = useProfileViewModel();
  const editSheet = useRef<AppBottomSheetRef>(null);
  const mergeSheet = useRef<AppBottomSheetRef>(null);
  const mergeEntries = useAuth((s) => s.mergePrompt);
  const dismissMergePrompt = useAuth((s) => s.dismissMergePrompt);
  const confirmMergePrompt = useAuth((s) => s.confirmMergePrompt);

  const scrollRef = useRef<React.ComponentRef<typeof Animated.ScrollView>>(null);
  useTabScrollToTop("profile", () => scrollRef.current?.scrollTo({ y: 0, animated: true }));

  const scrollY = useSharedValue(0);
  const scrollHandler = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });

  const backdropUrl = vm.isSignedIn ? buildImageUrl(vm.backdrop?.path, heroBackdropSize) : null;

  const handleMergeConfirm = async () => {
    await confirmMergePrompt();
    mergeSheet.current?.dismiss();
  };

  useEffect(() => {
    if (mergeEntries.length > 0 && vm.isSignedIn) {
      mergeSheet.current?.present();
    }
  }, [mergeEntries, vm.isSignedIn]);

  return (
    <View style={styles.root}>
      <ProfileStickyBar
        scrollY={scrollY}
        name={vm.displayName}
        avatarUri={vm.avatarUri}
        backdropUrl={backdropUrl}
        right={
          vm.isSignedIn ? (
            <IconButton
              icon="settings"
              iconSize={16}
              variant="translucent"
              onPress={() => editSheet.current?.present()}
              accessibilityLabel="Configurações do perfil"
            />
          ) : null
        }
      />

      <Animated.ScrollView
        ref={scrollRef}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: 140 }}
        showsVerticalScrollIndicator={false}
      >
        <ProfileHero
          scrollY={scrollY}
          backdropUrl={backdropUrl}
          onEditPress={vm.isSignedIn ? () => router.push(routes.profileBackdrop) : undefined}
        />

        {/* Identidade sobreposta ao hero — box-none pra não bloquear o botão de editar capa embaixo */}
        <Animated.View
          entering={FadeInDown.delay(80).duration(420)}
          style={styles.identity}
          pointerEvents="box-none"
        >
          <ProfileAvatar
            uri={vm.isSignedIn ? vm.avatarUri : null}
            name={vm.displayName}
            size={88}
            onPress={vm.isSignedIn ? vm.changeAvatar : undefined}
          />
          <View style={styles.identityText}>
            <Text variant="h1" numberOfLines={1}>
              {vm.displayName}
            </Text>
            {vm.isSignedIn ? (
              vm.email ? (
                <Text variant="small" numberOfLines={1} style={{ marginTop: 4 }}>
                  {vm.email}
                </Text>
              ) : null
            ) : (
              <View style={styles.guestCopy}>
                <Text variant="small" style={styles.guestHint}>
                  Entre para salvar listas, avaliações e personalizar o seu perfil.
                </Text>
                <Pressable
                  onPress={() => router.push(routes.auth)}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.signInBtn, pressed && { opacity: 0.7 }]}
                >
                  <Text variant="caption" style={{ color: palette.bg, fontSize: 11 }}>
                    Entrar ou criar conta
                  </Text>
                  <Feather name="arrow-right" size={12} color={palette.bg} />
                </Pressable>
              </View>
            )}
          </View>
        </Animated.View>

        {vm.isSignedIn ? (
          <>
            <Animated.View entering={FadeInDown.delay(140).duration(420)} style={{ marginTop: spacing.block }}>
              <ProfileStatsGrid stats={vm.stats} />
              {vm.hasWrappedData ? (
                <WrappedBanner backdropPath={vm.wrappedBackdropPath} watchedCount={vm.watchedCount} />
              ) : null}
            </Animated.View>

            <RecentWatchedRail entries={vm.recentWatched} />

            <RhythmCard pace={vm.pace} />

            <TopGenresCard genres={vm.topGenres} />

            <WatchlistRail entries={vm.watchlist} />

            <TopRatedList entries={vm.topRated} />

            <ServicesSummaryRow providers={vm.myProviders} />
          </>
        ) : (
          <Animated.View entering={FadeInDown.delay(140).duration(420)} style={styles.guestCard}>
            <View style={styles.guestIconWrap}>
              <Feather name="user-plus" size={18} color={palette.text} />
            </View>
            <View style={styles.guestText}>
              <Text variant="h3">Perfil pronto para receber sua conta</Text>
              <Text variant="bodyMuted" style={styles.guestBody}>
                Ao entrar, suas listas, avaliações, histórico e preferências passam a aparecer aqui.
              </Text>
            </View>
            <Pressable
              onPress={() => router.push(routes.auth)}
              accessibilityRole="button"
              style={({ pressed }) => [styles.signInCardBtn, pressed && { opacity: 0.7 }]}
            >
              <Text variant="caption" style={{ color: palette.bg, fontSize: 11 }}>
                Criar conta
              </Text>
            </Pressable>
          </Animated.View>
        )}
      </Animated.ScrollView>

      <EditProfileSheet ref={editSheet} signedIn={!!vm.user} onSignOut={vm.signOut} />
      <LibraryMergeSheet
        ref={mergeSheet}
        entries={mergeEntries}
        onConfirm={handleMergeConfirm}
        onDismiss={() => dismissMergePrompt()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.bg },
  identity: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: spacing.row + 2,
    paddingHorizontal: spacing.screen,
    marginTop: -AVATAR_OVERLAP,
  },
  identityText: {
    flex: 1,
    paddingBottom: 6,
  },
  guestCopy: {
    marginTop: 8,
    gap: 8,
  },
  guestHint: {
    color: palette.textSecondary,
  },
  signInBtn: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    backgroundColor: palette.text,
    paddingHorizontal: spacing.row,
    paddingVertical: 7,
    borderRadius: radii.pill,
  },
  guestCard: {
    marginHorizontal: spacing.screen,
    marginTop: spacing.block,
    padding: spacing.row + 4,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.card,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.row,
  },
  guestIconWrap: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: palette.cardRaised,
  },
  guestText: {
    flex: 1,
    gap: 4,
  },
  guestBody: {
    color: palette.textSecondary,
  },
  signInCardBtn: {
    backgroundColor: palette.text,
    paddingHorizontal: spacing.row,
    paddingVertical: 7,
    borderRadius: radii.pill,
  },
});
