import { useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import Animated, {
  FadeInDown,
  useAnimatedScrollHandler,
  useSharedValue,
} from 'react-native-reanimated';

import { buildImageUrl, heroBackdropSize } from '@/src/data/api/client';
import { routes } from '@/src/shared/lib';
import { useTabScrollToTop } from '@/src/stores/tabScroll';
import { palette, radii, spacing } from '@/src/shared/theme';
import { IconButton, Text, type AppBottomSheetRef } from '@/src/shared/ui';

import { ProfileHero } from './components/ProfileHero';
import { ProfileStickyBar } from './components/ProfileStickyBar';
import { ProfileAvatar } from './components/ProfileAvatar';
import { ProfileStatsGrid } from './components/ProfileStatsGrid';
import { EditProfileSheet } from './components/EditProfileSheet';
import { WrappedBanner } from './components/WrappedBanner';
import { TopGenresCard } from './components/TopGenresCard';
import { RhythmCard } from './components/RhythmCard';
import { RecentWatchedRail } from './components/RecentWatchedRail';
import { WatchlistRail } from './components/WatchlistRail';
import { TopRatedList } from './components/TopRatedList';
import { ServicesSummaryRow } from './components/ServicesSummaryRow';
import { useProfileViewModel } from './lib/useProfileViewModel';

const AVATAR_OVERLAP = 44;

export function ProfileScreen() {
  const vm = useProfileViewModel();
  const editSheet = useRef<AppBottomSheetRef>(null);

  const scrollRef = useRef<React.ComponentRef<typeof Animated.ScrollView>>(null);
  useTabScrollToTop('profile', () => scrollRef.current?.scrollTo({ y: 0, animated: true }));

  const scrollY = useSharedValue(0);
  const scrollHandler = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });

  const backdropUrl = buildImageUrl(vm.backdrop?.path, heroBackdropSize);

  return (
    <View style={styles.root}>
      <ProfileStickyBar
        scrollY={scrollY}
        name={vm.displayName}
        avatarUri={vm.avatarUri}
        backdropUrl={backdropUrl}
        right={
          <IconButton
            icon="settings"
            iconSize={16}
            variant="translucent"
            onPress={() => editSheet.current?.present()}
            accessibilityLabel="Configurações do perfil"
          />
        }
      />

      <Animated.ScrollView
        ref={scrollRef}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: 140 }}
        showsVerticalScrollIndicator={false}
      >
        <ProfileHero scrollY={scrollY} backdropUrl={backdropUrl} />

        {/* Identidade sobreposta ao hero */}
        <Animated.View
          entering={FadeInDown.delay(80).duration(420)}
          style={styles.identity}
        >
          <ProfileAvatar
            uri={vm.avatarUri}
            name={vm.displayName}
            size={88}
            onPress={vm.changeAvatar}
          />
          <View style={styles.identityText}>
            <Text variant="h1" numberOfLines={1}>
              {vm.displayName}
            </Text>
            {vm.email ? (
              <Text variant="small" numberOfLines={1} style={{ marginTop: 4 }}>
                {vm.email}
              </Text>
            ) : (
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
            )}
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(140).duration(420)} style={{ marginTop: spacing.block }}>
          <ProfileStatsGrid stats={vm.stats} />
          {vm.hasWrappedData ? (
            <WrappedBanner
              backdropPath={vm.wrappedBackdropPath}
              watchedCount={vm.watchedCount}
            />
          ) : null}
        </Animated.View>

        <RecentWatchedRail entries={vm.recentWatched} />

        <RhythmCard pace={vm.pace} />

        <TopGenresCard genres={vm.topGenres} />

        <WatchlistRail entries={vm.watchlist} />

        <TopRatedList entries={vm.topRated} />

        <ServicesSummaryRow providers={vm.myProviders} />
      </Animated.ScrollView>

      <EditProfileSheet
        ref={editSheet}
        signedIn={!!vm.user}
        onChangeAvatar={vm.changeAvatar}
        onSignOut={vm.signOut}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.bg },
  identity: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.row + 2,
    paddingHorizontal: spacing.screen,
    marginTop: -AVATAR_OVERLAP,
  },
  identityText: {
    flex: 1,
    paddingBottom: 6,
  },
  signInBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: palette.text,
    paddingHorizontal: spacing.row,
    paddingVertical: 7,
    borderRadius: radii.pill,
    marginTop: 8,
  },
});
