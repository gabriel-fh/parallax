import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { routes } from '@/src/shared/lib/routes';
import { palette, radii, spacing } from '@/src/shared/theme';
import { EmptyState, Text } from '@/src/shared/ui';

/**
 * Biblioteca sem sessão: call-to-action de criar conta no lugar do conteúdo —
 * as listas agora vivem no Supabase e exigem login.
 */
export function LibrarySignedOut() {
  return (
    <View>
      <EmptyState
        icon="bookmark"
        framed
        title="Sua biblioteca vive na sua conta"
        description="Crie uma conta gratuita para salvar filmes e séries, dar notas e sincronizar tudo entre aparelhos."
      />
      <Pressable
        onPress={() => router.push(routes.auth)}
        accessibilityRole="button"
        style={({ pressed }) => [styles.cta, pressed && { opacity: 0.75 }]}
      >
        <Text variant="caption" style={{ color: palette.bg }}>
          Entrar ou criar conta
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  cta: {
    alignSelf: 'center',
    height: 48,
    paddingHorizontal: spacing.block,
    borderRadius: radii.pill,
    backgroundColor: palette.text,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.row,
  },
});
