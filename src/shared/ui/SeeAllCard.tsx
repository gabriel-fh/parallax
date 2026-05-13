import { Pressable, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { palette } from '@/src/shared/theme';
import { Text } from './Text';

interface Props {
  remaining: number;
  size?: number;
  onPress: () => void;
}

export function SeeAllCard({ remaining, size = 110, onPress }: Props) {
  const imageHeight = Math.round(size * 1.5);
  return (
    <Pressable onPress={onPress} style={[styles.card, { width: size }]}>
      <View
        style={[
          styles.plus,
          { width: size, height: imageHeight, borderColor: palette.borderStrong },
        ]}
      >
        <Feather name="arrow-right" size={18} color={palette.text} />
      </View>
      <Text variant="small" style={{ marginTop: 10, color: palette.text }}>
        Ver todos
      </Text>
      <Text variant="monoSmall" style={{ marginTop: 2 }}>
        {remaining} mais
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'flex-start' },
  plus: {
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
