import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { palette, radii } from '@/src/shared/theme';
import { buildImageUrl } from '@/src/data/api/client';
import { Text } from './Text';

interface Props {
  name: string;
  logoPath: string | null;
  selected: boolean;
  onPress: () => void;
}

/** Logo de serviço de streaming selecionável (filtros / "meus serviços"). */
export function ProviderToggle({ name, logoPath, selected, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={name}
      style={({ pressed }) => [styles.wrap, pressed && { opacity: 0.7 }]}
    >
      <View style={[styles.frame, selected && styles.frameSelected]}>
        {logoPath ? (
          <Image
            source={{ uri: buildImageUrl(logoPath, 'w185') ?? undefined }}
            style={styles.logo}
            contentFit="cover"
          />
        ) : (
          <Feather name="play" size={18} color={palette.textSecondary} />
        )}
        {selected ? (
          <View style={styles.check}>
            <Feather name="check" size={10} color={palette.bg} />
          </View>
        ) : null}
      </View>
      <Text
        variant="monoSmall"
        numberOfLines={1}
        style={{ maxWidth: 56, textAlign: 'center', color: selected ? palette.text : palette.textMuted }}
      >
        {name}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 6 },
  frame: {
    width: 52,
    height: 52,
    borderRadius: radii.md,
    overflow: 'hidden',
    backgroundColor: palette.cardRaised,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  frameSelected: {
    borderColor: palette.text,
  },
  logo: { width: '100%', height: '100%' },
  check: {
    position: 'absolute',
    top: 3,
    right: 3,
    width: 16,
    height: 16,
    borderRadius: radii.pill,
    backgroundColor: palette.text,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
