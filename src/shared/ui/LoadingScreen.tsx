import { StyleSheet, View } from 'react-native';
import { palette } from '@/src/shared/theme';
import { Text } from './Text';

interface Props {
  label?: string;
}

export function LoadingScreen({ label = 'Carregando…' }: Props) {
  return (
    <View style={styles.center}>
      <Text variant="small">{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    backgroundColor: palette.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
