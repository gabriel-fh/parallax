import { forwardRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { palette, radii, spacing } from '@/src/shared/theme';
import { AppBottomSheet, Text, type AppBottomSheetRef } from '@/src/shared/ui';
import { routes } from '@/src/shared/lib';

import { SettingsRow } from './SettingsRow';

interface Props {
  onChangeAvatar: () => void;
}

/** Opções de edição do perfil — aberto pela engrenagem do header. */
export const EditProfileSheet = forwardRef<AppBottomSheetRef, Props>(
  function EditProfileSheet({ onChangeAvatar }, ref) {
    const dismiss = () =>
      (ref as React.RefObject<AppBottomSheetRef | null>)?.current?.dismiss();

    return (
      <AppBottomSheet ref={ref}>
        <Text variant="overline">PERFIL</Text>
        <Text variant="h2" style={{ marginTop: 6 }}>
          Editar perfil
        </Text>

        <View style={styles.card}>
          <SettingsRow
            icon="camera"
            label="Trocar foto de perfil"
            onPress={() => {
              dismiss();
              onChangeAvatar();
            }}
          />
          <View style={styles.divider} />
          <SettingsRow
            icon="image"
            label="Trocar capa"
            onPress={() => {
              dismiss();
              router.push(routes.profileBackdrop);
            }}
          />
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
