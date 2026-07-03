import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';

import { fonts, palette, radii } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';
import { getInitials } from '@/src/shared/lib';

interface Props {
  uri: string | null;
  name: string;
  size?: number;
  borderWidth?: number;
  /** Quando presente, mostra o badge de câmera e permite trocar a foto. */
  onPress?: () => void;
}

/** Avatar do usuário — foto do aparelho ou iniciais. */
export function ProfileAvatar({ uri, name, size = 88, borderWidth = 2, onPress }: Props) {
  // URL inválida (ex.: upload antigo corrompido) → cai nas iniciais
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [uri]);

  const content = uri && !failed ? (
    <Image
      source={{ uri }}
      style={{ width: '100%', height: '100%' }}
      contentFit="cover"
      onError={() => setFailed(true)}
    />
  ) : (
    <Text style={[styles.initials, { fontSize: size * 0.32 }]}>{getInitials(name)}</Text>
  );

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : 'image'}
      accessibilityLabel={onPress ? 'Trocar foto de perfil' : `Foto de ${name}`}
      style={{ width: size, height: size }}
    >
      <View style={[styles.frame, { borderRadius: size / 2, borderWidth }]}>{content}</View>
      {onPress ? (
        <View style={styles.badge}>
          <Feather name="camera" size={11} color={palette.bg} />
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    height: '100%',
    overflow: 'hidden',
    backgroundColor: palette.cardRaised,
    borderColor: palette.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontFamily: fonts.bodySemi,
    color: palette.text,
  },
  badge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 26,
    height: 26,
    borderRadius: radii.pill,
    backgroundColor: palette.text,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: palette.bg,
  },
});
