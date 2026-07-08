import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useDeleteAccount } from '@/src/data/queries/profile';
import { routes } from '@/src/shared/lib';
import { palette, radii, spacing } from '@/src/shared/theme';
import { StickyHeader, Text } from '@/src/shared/ui';
import { toast } from '@/src/stores/toast';

import { SubmitButton } from './components/SubmitButton';

/** Configurações → Excluir conta: soft delete com carência de 7 dias. */
export function DeleteAccountScreen() {
  const insets = useSafeAreaInsets();
  const deleteAccount = useDeleteAccount();

  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });

  const confirm = () => {
    deleteAccount.mutate(undefined, {
      onSuccess: () => {
        toast('Conta marcada para exclusão', 'trash-2');
        router.replace(routes.home);
      },
    });
  };

  return (
    <View style={{ flex: 1, backgroundColor: palette.bg }}>
      <StickyHeader scrollY={scrollY} back title="Excluir conta" />
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: 60 }}
      >
        <View style={[styles.content, { paddingTop: insets.top + 52 + spacing.row }]}>
          <View style={styles.iconWrap}>
            <Feather name="alert-triangle" size={22} color={palette.danger} />
          </View>
          <Text variant="overline">CONTA</Text>
          <Text variant="h1" style={{ marginTop: spacing.gap }}>
            Excluir conta
          </Text>
          <Text variant="bodyMuted" style={{ marginTop: spacing.gap }}>
            Sua conta e todos os seus dados (listas, avaliações, histórico e preferências) serão
            apagados definitivamente em até 7 dias.
          </Text>
          <Text variant="bodyMuted" style={{ marginTop: spacing.gap }}>
            Se você entrar novamente antes desse prazo, a exclusão é cancelada automaticamente e
            sua conta volta ao normal.
          </Text>

          {deleteAccount.error ? (
            <Text variant="small" style={styles.error}>
              Não foi possível excluir a conta. Tente novamente.
            </Text>
          ) : null}

          <SubmitButton
            label="Excluir minha conta"
            onPress={confirm}
            pending={deleteAccount.isPending}
            destructive
          />
        </View>
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.screen,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.cardRaised,
    marginBottom: spacing.row,
  },
  error: {
    color: palette.danger,
    marginTop: spacing.row,
  },
});
