import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';

import { palette, radii, spacing } from '@/src/shared/theme';
import { LoadingScreen, StickyHeader, Text } from '@/src/shared/ui';

import { FormTextInput } from './components/FormTextInput';
import { GoogleLogo } from './components/GoogleLogo';
import { SubmitButton } from './components/SubmitButton';
import { useConnectionsViewModel } from './lib/useConnectionsViewModel';

/**
 * Configurações → Conexões: métodos de login vinculados à conta.
 * - Conta e-mail/senha pode vincular o Google.
 * - Conta criada via Google pode definir uma senha para login por e-mail.
 */
export function ConnectionsScreen() {
  const insets = useSafeAreaInsets();
  const vm = useConnectionsViewModel();

  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });

  if (vm.loading) return <LoadingScreen />;

  return (
    <View style={{ flex: 1, backgroundColor: palette.bg }}>
      <StickyHeader scrollY={scrollY} back title="Conexões" />
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: 60 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[styles.content, { paddingTop: insets.top + 52 + spacing.row }]}>
          <Text variant="overline">CONEXÕES</Text>
          <Text variant="h1" style={{ marginTop: spacing.gap }}>
            Formas de entrar
          </Text>
          <Text variant="bodyMuted" style={{ marginTop: spacing.gap }}>
            Vincule métodos alternativos para nunca perder o acesso à sua conta.
          </Text>

          {/* E-mail e senha */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Feather name="mail" size={18} color={palette.text} />
              <Text variant="caption">E-mail e senha</Text>
              {vm.hasEmailLogin ? (
                <Feather name="check-circle" size={16} color={palette.star} />
              ) : null}
            </View>
            <Text variant="small" style={{ color: palette.textSecondary }}>
              {vm.hasEmailLogin
                ? `Ativo para ${vm.email ?? 'sua conta'}. Você pode alterar a senha abaixo.`
                : 'Defina uma senha para também entrar com seu e-mail.'}
            </Text>
            <FormTextInput
              control={vm.passwordControl}
              name="password"
              placeholder={vm.hasEmailLogin ? 'Nova senha' : 'Senha'}
              secureTextEntry
              autoComplete="new-password"
            />
            <FormTextInput
              control={vm.passwordControl}
              name="confirmPassword"
              placeholder="Confirmar senha"
              secureTextEntry
              autoComplete="new-password"
            />
            <SubmitButton
              label={vm.hasEmailLogin ? 'Alterar senha' : 'Definir senha'}
              onPress={vm.submitPassword}
              pending={vm.savingPassword}
            />
          </View>

          {/* Google */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Feather name="chrome" size={18} color={palette.text} />
              <Text variant="caption">Google</Text>
              {vm.hasGoogle ? (
                <Feather name="check-circle" size={16} color={palette.star} />
              ) : null}
            </View>
            <Text variant="small" style={{ color: palette.textSecondary }}>
              {vm.hasGoogle
                ? 'Conta Google vinculada — você pode entrar com um toque.'
                : 'Vincule sua conta Google para entrar sem senha.'}
            </Text>
            {!vm.hasGoogle ? (
              <SubmitButton
                label="Vincular conta Google"
                onPress={vm.linkGoogle}
                pending={vm.linkingGoogle}
                outline
                icon={<GoogleLogo />}
              />
            ) : null}
          </View>

          {vm.error ? (
            <Text variant="small" style={styles.error}>
              {vm.error}
            </Text>
          ) : null}
        </View>
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.screen,
  },
  card: {
    marginTop: spacing.block,
    padding: spacing.row,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.surface,
    gap: spacing.gap,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gap,
  },
  error: {
    color: palette.danger,
    marginTop: spacing.row,
  },
});
