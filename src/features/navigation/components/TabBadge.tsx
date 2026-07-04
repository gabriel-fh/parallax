import { StyleSheet, View } from 'react-native';
import { fonts, palette, radii } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';

interface TabBadgeProps {
  count: number;
}

/** Contador sobreposto ao ícone da aba (oculto quando <= 0). */
export function TabBadge({ count }: TabBadgeProps) {
  if (count <= 0) return null;
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{count > 99 ? '99+' : String(count)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: -5,
    right: -10,
    minWidth: 20,
    height: 20,
    borderRadius: radii.pill,
    backgroundColor: palette.danger,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  label: {
    color: palette.text,
    fontFamily: fonts.bodyBold,
    fontSize: 10,
  },
});
