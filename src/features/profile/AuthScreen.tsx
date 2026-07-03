import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { palette, spacing } from '@/src/shared/theme';
import { Pill, StickyHeader, Text } from '@/src/shared/ui';

import { FormTextInput } from './components/FormTextInput';
import { GoogleLogo } from './components/GoogleLogo';
import { SubmitButton } from './components/SubmitButton';
import { UsernameAvailabilityHint } from './components/UsernameAvailabilityHint';
import { useAuthViewModel } from './lib/useAuthViewModel';

const TITLES = {
  signin: 'Bem-vindo de volta',
  signup: 'Criar conta',
  username: 'Escolha seu @username',
} as const;

const SUBTITLES = {
  signin: 'Suas listas, notas e favoritos sincronizados entre aparelhos.',
  signup: 'Crie sua conta para salvar filmes e séries na nuvem.',
  username: 'É como outras pessoas vão te encontrar. Dá pra mudar depois.',
} as const;

export function AuthScreen() {
  const insets = useSafeAreaInsets();
  const vm = useAuthViewModel();

  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: palette.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StickyHeader scrollY={scrollY} back title="Sua conta" />
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: 60 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[styles.content, { paddingTop: insets.top + 52 + spacing.row }]}>
          <Text variant="overline">SUA CONTA</Text>
          <Text variant="h1" style={{ marginTop: spacing.gap }}>
            {TITLES[vm.step]}
          </Text>
          <Text variant="bodyMuted" style={{ marginTop: spacing.gap }}>
            {SUBTITLES[vm.step]}
          </Text>

          {vm.step !== 'username' ? (
            <View style={styles.modeRow}>
              <Pill
                label="Entrar"
                active={vm.step === 'signin'}
                onPress={() => vm.setStep('signin')}
              />
              <Pill
                label="Criar conta"
                active={vm.step === 'signup'}
                onPress={() => vm.setStep('signup')}
              />
            </View>
          ) : (
            <View style={styles.modeRow} />
          )}

          {vm.step === 'signin' ? (
            <>
              <FormTextInput
                control={vm.signInControl}
                name="email"
                placeholder="E-mail"
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
              />
              <FormTextInput
                control={vm.signInControl}
                name="password"
                placeholder="Senha"
                secureTextEntry
                autoComplete="password"
              />
            </>
          ) : null}

          {vm.step === 'signup' ? (
            <>
              <FormTextInput
                control={vm.signUpControl}
                name="name"
                placeholder="Nome"
                autoCapitalize="words"
                autoComplete="name"
              />
              <FormTextInput
                control={vm.signUpControl}
                name="email"
                placeholder="E-mail"
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
              />
              <FormTextInput
                control={vm.signUpControl}
                name="password"
                placeholder="Senha (8+ com maiúscula, número e símbolo)"
                secureTextEntry
                autoComplete="new-password"
              />
              <FormTextInput
                control={vm.signUpControl}
                name="confirmPassword"
                placeholder="Confirmar senha"
                secureTextEntry
                autoComplete="new-password"
              />
            </>
          ) : null}

          {vm.step === 'username' ? (
            <>
              <FormTextInput
                control={vm.usernameControl}
                name="username"
                placeholder="username"
                autoCapitalize="none"
                autoCorrect={false}
              />
              <UsernameAvailabilityHint status={vm.usernameStatus} />
            </>
          ) : null}

          {vm.error ? (
            <Text variant="small" style={styles.error}>
              {vm.error}
            </Text>
          ) : null}

          {vm.step === 'signin' ? (
            <SubmitButton label="Entrar" onPress={vm.submitSignIn} pending={vm.pending} />
          ) : null}
          {vm.step === 'signup' ? (
            <SubmitButton label="Criar conta" onPress={vm.submitSignUp} pending={vm.pending} />
          ) : null}
          {vm.step === 'username' ? (
            <SubmitButton
              label="Continuar"
              onPress={vm.submitUsername}
              pending={vm.pending}
              disabled={!vm.canSubmitUsername}
            />
          ) : null}

          {vm.step !== 'username' ? (
            <SubmitButton
              label="Continuar com Google"
              onPress={() => void vm.signInWithGoogle()}
              pending={false}
              outline
              icon={<GoogleLogo />}
            />
          ) : null}
        </View>
      </Animated.ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.screen,
  },
  modeRow: {
    flexDirection: 'row',
    gap: spacing.gap,
    marginTop: spacing.block,
    marginBottom: spacing.gap,
  },
  error: {
    color: palette.danger,
    marginTop: spacing.row,
  },
});
