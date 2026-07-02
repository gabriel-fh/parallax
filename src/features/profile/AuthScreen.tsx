import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { hasAppApi } from '@/src/data/api/client';
import { fonts, palette, radii, spacing } from '@/src/shared/theme';
import { Pill, StickyHeader, Text } from '@/src/shared/ui';

import { useAuthViewModel } from './lib/useAuthViewModel';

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
          <Text variant="h1" style={{ marginTop: 8 }}>
            {vm.mode === 'signin' ? 'Bem-vindo de volta' : 'Criar conta'}
          </Text>
          <Text variant="bodyMuted" style={{ marginTop: 8 }}>
            {hasAppApi
              ? 'Sincronize suas listas, notas e favoritos entre aparelhos.'
              : 'Conta local de demonstração — os dados ficam neste aparelho até o backend ser conectado.'}
          </Text>

          <View style={styles.modeRow}>
            <Pill
              label="Entrar"
              active={vm.mode === 'signin'}
              onPress={() => vm.setMode('signin')}
            />
            <Pill
              label="Criar conta"
              active={vm.mode === 'signup'}
              onPress={() => vm.setMode('signup')}
            />
          </View>

          {vm.mode === 'signup' ? (
            <TextInput
              style={styles.input}
              placeholder="Nome"
              placeholderTextColor={palette.textMuted}
              value={vm.name}
              onChangeText={vm.setName}
              autoCapitalize="words"
              autoComplete="name"
            />
          ) : null}

          <TextInput
            style={styles.input}
            placeholder="E-mail"
            placeholderTextColor={palette.textMuted}
            value={vm.email}
            onChangeText={vm.setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
          />

          <TextInput
            style={styles.input}
            placeholder="Senha (mín. 6 caracteres)"
            placeholderTextColor={palette.textMuted}
            value={vm.password}
            onChangeText={vm.setPassword}
            secureTextEntry
            autoComplete="password"
          />

          {vm.error ? (
            <Text variant="small" style={styles.error}>
              {vm.error}
            </Text>
          ) : null}

          <Pressable
            onPress={vm.submit}
            disabled={!vm.canSubmit}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.submit,
              !vm.canSubmit && { opacity: 0.4 },
              pressed && { opacity: 0.75 },
            ]}
          >
            {vm.pending ? (
              <ActivityIndicator color={palette.bg} />
            ) : (
              <Text variant="caption" style={{ color: palette.bg }}>
                {vm.mode === 'signin' ? 'Entrar' : 'Criar conta'}
              </Text>
            )}
          </Pressable>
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
    marginBottom: spacing.row,
  },
  input: {
    height: 52,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.card,
    paddingHorizontal: spacing.row,
    marginTop: spacing.gap,
    fontFamily: fonts.body,
    fontSize: 15,
    color: palette.text,
  },
  error: {
    color: palette.danger,
    marginTop: spacing.row,
  },
  submit: {
    height: 52,
    borderRadius: radii.pill,
    backgroundColor: palette.text,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.block,
  },
});
