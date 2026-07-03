import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';

import { routes } from '@/src/shared/lib/routes';
import { palette, radii, spacing } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';
import { useAuthGate } from '@/src/stores/authGate';

/**
 * Modal global de bloqueio para visitantes — aberto por useAuthGate quando
 * uma ação exige conta (salvar em lista, avaliar, ...). Hospedado uma única
 * vez em app/_layout.tsx.
 */
export function AuthGateModal() {
  const visible = useAuthGate((s) => s.visible);
  const close = useAuthGate((s) => s.close);

  const goToAuth = () => {
    close();
    router.push(routes.auth);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={close}>
      <Pressable style={styles.backdrop} onPress={close}>
        <Pressable style={styles.card} onPress={(e) => e.stopPropagation()}>
          <View style={styles.iconWrap}>
            <Feather name="bookmark" size={22} color={palette.text} />
          </View>
          <Text variant="h2" style={styles.title}>
            Crie sua conta
          </Text>
          <Text variant="bodyMuted" style={styles.message}>
            Para salvar títulos nas suas listas, avaliar e sincronizar entre
            aparelhos, você precisa entrar na sua conta.
          </Text>

          <Pressable
            onPress={goToAuth}
            accessibilityRole="button"
            style={({ pressed }) => [styles.primary, pressed && { opacity: 0.75 }]}
          >
            <Text variant="caption" style={{ color: palette.bg }}>
              Entrar ou criar conta
            </Text>
          </Pressable>
          <Pressable
            onPress={close}
            accessibilityRole="button"
            style={({ pressed }) => [styles.secondary, pressed && { opacity: 0.75 }]}
          >
            <Text variant="caption" style={{ color: palette.textSecondary }}>
              Agora não
            </Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: palette.scrim,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.screen,
  },
  card: {
    width: '100%',
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.surface,
    padding: spacing.block,
    alignItems: 'center',
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: radii.pill,
    backgroundColor: palette.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.row,
  },
  title: {
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
    marginTop: spacing.gap,
    marginBottom: spacing.block,
  },
  primary: {
    alignSelf: 'stretch',
    height: 52,
    borderRadius: radii.pill,
    backgroundColor: palette.text,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondary: {
    alignSelf: 'stretch',
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.gap,
  },
});
