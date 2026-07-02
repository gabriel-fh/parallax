import { useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import Animated, {
  FadeInDown,
  useAnimatedScrollHandler,
  useSharedValue,
} from 'react-native-reanimated';

import { buildImageUrl } from '@/src/data/api/client';
import { routes } from '@/src/shared/lib';
import { palette, radii, spacing } from '@/src/shared/theme';
import { IconButton, StatBar, Text, type AppBottomSheetRef } from '@/src/shared/ui';

import { ProfileHero } from './components/ProfileHero';
import { ProfileStickyBar } from './components/ProfileStickyBar';
import { ProfileAvatar } from './components/ProfileAvatar';
import { EditProfileSheet } from './components/EditProfileSheet';
import { WrappedBanner } from './components/WrappedBanner';
import { TopGenresCard } from './components/TopGenresCard';
import { RecentWatchedRail } from './components/RecentWatchedRail';
import { SettingsRow } from './components/SettingsRow';
import { useProfileViewModel } from './lib/useProfileViewModel';

const AVATAR_OVERLAP = 44;

export function ProfileScreen() {
  const vm = useProfileViewModel();
  const editSheet = useRef<AppBottomSheetRef>(null);

  const scrollY = useSharedValue(0);
  const scrollHandler = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });

  const backdropUrl = buildImageUrl(vm.backdrop?.path, 'w780');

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
            accessibilityLabel="Editar perfil"
          />
        }
      />

      <Animated.ScrollView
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

        <View style={{ marginTop: spacing.block }}>
          <StatBar items={vm.stats} withDividers />
        </View>

        {vm.hasWrappedData ? <WrappedBanner /> : null}

        <TopGenresCard genres={vm.topGenres} />

        <RecentWatchedRail entries={vm.recentWatched} />

        {/* Configurações */}
        <View style={styles.settingsBlock}>
          <Text variant="overline" style={{ paddingHorizontal: spacing.gap }}>
            CONFIGURAÇÕES
          </Text>
          <View style={styles.settingsCard}>
            <SettingsRow
              icon="tv"
              label="Meus serviços"
              value={
                vm.servicesCount > 0
                  ? `${vm.servicesCount} ${vm.servicesCount === 1 ? 'serviço' : 'serviços'}`
                  : 'Configurar'
              }
              onPress={() => router.push(routes.services)}
            />
            <View style={styles.divider} />
            <SettingsRow
              icon="image"
              label="Capa do perfil"
              value={vm.backdrop ? vm.backdrop.title : 'Escolher'}
              onPress={() => router.push(routes.profileBackdrop)}
            />
            <View style={styles.divider} />
            {vm.user ? (
              <SettingsRow icon="log-out" label="Sair da conta" onPress={vm.signOut} destructive />
            ) : (
              <SettingsRow
                icon="user"
                label="Conta"
                value="Entrar"
                onPress={() => router.push(routes.auth)}
              />
            )}
          </View>
        </View>
      </Animated.ScrollView>

      <EditProfileSheet ref={editSheet} onChangeAvatar={vm.changeAvatar} />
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
  settingsBlock: {
    marginTop: spacing.section,
    paddingHorizontal: spacing.screen,
    gap: 10,
  },
  settingsCard: {
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.card,
    overflow: 'hidden',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: palette.border,
    marginLeft: 60,
  },
});
