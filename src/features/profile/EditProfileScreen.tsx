import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { palette, spacing } from '@/src/shared/theme';
import { LoadingScreen, StickyHeader, Text } from '@/src/shared/ui';

import { FormTextInput } from './components/FormTextInput';
import { SubmitButton } from './components/SubmitButton';
import { UsernameAvailabilityHint } from './components/UsernameAvailabilityHint';
import { useEditProfileViewModel } from './lib/useEditProfileViewModel';

/** Configurações → Editar perfil: nome, username e e-mail. */
export function EditProfileScreen() {
  const insets = useSafeAreaInsets();
  const vm = useEditProfileViewModel();

  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });

  if (vm.loading) return <LoadingScreen />;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: palette.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StickyHeader scrollY={scrollY} back title="Editar perfil" />
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: 60 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[styles.content, { paddingTop: insets.top + 52 + spacing.row }]}>
          <Text variant="overline">PERFIL</Text>
          <Text variant="h1" style={{ marginTop: spacing.gap }}>
            Editar perfil
          </Text>
          <Text variant="bodyMuted" style={{ marginTop: spacing.gap }}>
            Atualize seu nome, username e e-mail de acesso.
          </Text>

          <FormTextInput
            control={vm.control}
            name="display_name"
            label="Nome"
            placeholder="Seu nome completo"
            autoCapitalize="words"
            autoComplete="name"
          />
          <FormTextInput
            control={vm.control}
            name="username"
            label="Username"
            placeholder="username"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <UsernameAvailabilityHint status={vm.usernameStatus} />
          <FormTextInput
            control={vm.control}
            name="email"
            label="E-mail"
            placeholder="seu@email.com"
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
          />

          {vm.error ? (
            <Text variant="small" style={styles.error}>
              {vm.error}
            </Text>
          ) : null}

          <SubmitButton
            label="Salvar alterações"
            onPress={vm.submit}
            pending={vm.saving}
            disabled={vm.usernameStatus === 'taken' || vm.usernameStatus === 'invalid'}
          />
        </View>
      </Animated.ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.screen,
  },
  error: {
    color: palette.danger,
    marginTop: spacing.row,
  },
});
