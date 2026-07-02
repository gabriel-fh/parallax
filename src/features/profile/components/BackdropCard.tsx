import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';

import { buildImageUrl } from '@/src/data/api/client';
import { palette, radii } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';
import type { BackdropOption } from '../lib/useBackdropPickerViewModel';

interface Props {
  option: BackdropOption;
  width: number;
  selected: boolean;
  onPress: () => void;
}

/** Miniatura 16:9 de backdrop para a escolha da capa do perfil. */
export function BackdropCard({ option, width, selected, onPress }: Props) {
  const height = Math.round(width * 0.56);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Usar capa de ${option.title}`}
      style={({ pressed }) => [{ width }, pressed && { opacity: 0.75 }]}
    >
      <View style={[styles.frame, { height }, selected && styles.frameSelected]}>
        <Image
          source={{ uri: buildImageUrl(option.path, 'w300') ?? undefined }}
          style={styles.image}
          contentFit="cover"
          cachePolicy="memory-disk"
          recyclingKey={`backdrop-${option.key}`}
          transition={150}
        />
        {selected ? (
          <View style={styles.check}>
            <Feather name="check" size={12} color={palette.bg} />
          </View>
        ) : null}
      </View>
      <Text variant="caption" numberOfLines={1} style={{ marginTop: 6 }}>
        {option.title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  frame: {
    borderRadius: radii.md,
    overflow: 'hidden',
    backgroundColor: palette.card,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  frameSelected: {
    borderColor: palette.text,
  },
  image: { width: '100%', height: '100%' },
  check: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 20,
    height: 20,
    borderRadius: radii.pill,
    backgroundColor: palette.text,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
