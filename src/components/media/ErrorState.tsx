import { StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Text } from '@/src/components/primitives/Text';
import { palette } from '@/src/theme/tokens';

interface Props {
  title?: string;
  description?: string;
}

export function ErrorState({
  title = 'Falha ao carregar',
  description = 'Não conseguimos consultar o TMDB. Tente novamente em instantes.',
}: Props) {
  return (
    <View style={styles.wrapper}>
      <Feather name="alert-circle" size={24} color={palette.textSecondary} />
      <Text variant="h3" style={{ marginTop: 14, textAlign: 'center' }}>
        {title}
      </Text>
      <Text variant="bodyMuted" style={{ marginTop: 8, textAlign: 'center', maxWidth: 280 }}>
        {description}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 32,
  },
});
