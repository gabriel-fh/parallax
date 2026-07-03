import { forwardRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { palette, radii, spacing } from '@/src/shared/theme';
import { AppBottomSheet, Text, type AppBottomSheetRef } from '@/src/shared/ui';
import { routes } from '@/src/shared/lib';

import { SettingsRow } from './SettingsRow';

interface Props {
  signedIn: boolean;
  onChangeAvatar: () => void;
  onSignOut: () => void;
}

/** Configurações do perfil — aberto pela engrenagem do header. */
export const EditProfileSheet = forwardRef<AppBottomSheetRef, Props>(
  function EditProfileSheet({ signedIn, onChangeAvatar, onSignOut }, ref) {
    const dismiss = () =>
      (ref as React.RefObject<AppBottomSheetRef | null>)?.current?.dismiss();

    const run = (action: () => void) => () => {
      dismiss();
      action();
    };

    return (
      <AppBottomSheet ref={ref}>
        <Text variant="overline">PERFIL</Text>
        <Text variant="h2" style={{ marginTop: 6 }}>
          Configurações
        </Text>

        <View style={styles.card}>
          <SettingsRow icon="camera" label="Trocar foto de perfil" onPress={run(onChangeAvatar)} />
          <View style={styles.divider} />
          <SettingsRow
            icon="image"
            label="Trocar capa"
            onPress={run(() => router.push(routes.profileBackdrop))}
          />
          <View style={styles.divider} />
          <SettingsRow
            icon="tv"
            label="Meus serviços"
            onPress={run(() => router.push(routes.services))}
          />
          <View style={styles.divider} />
          {signedIn ? (
            <SettingsRow
              icon="link"
              label="Conexões (formas de entrar)"
              onPress={run(() => router.push(routes.connections))}
            />
          ) : null}
          {signedIn ? <View style={styles.divider} /> : null}
          {signedIn ? (
            <SettingsRow icon="log-out" label="Sair da conta" onPress={run(onSignOut)} destructive />
          ) : (
            <SettingsRow
              icon="user"
              label="Entrar ou criar conta"
              onPress={run(() => router.push(routes.auth))}
            />
          )}
        </View>
      </AppBottomSheet>
    );
  },
);

const styles = StyleSheet.create({
  card: {
    marginTop: spacing.block,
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
