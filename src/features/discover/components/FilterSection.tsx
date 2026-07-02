import { StyleSheet, View } from 'react-native';
import { spacing } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';

interface Props {
  title: string;
  children: React.ReactNode;
}

/** Bloco de um grupo de filtros dentro do sheet (título + opções em wrap). */
export function FilterSection({ title, children }: Props) {
  return (
    <View style={styles.section}>
      <Text variant="overline">{title.toUpperCase()}</Text>
      <View style={styles.options}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: spacing.block },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.gap,
    marginTop: 10,
  },
});
