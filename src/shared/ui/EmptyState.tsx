import { StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { palette } from '@/src/shared/theme';
import { Text } from './Text';

type FeatherIcon = keyof typeof Feather.glyphMap;

interface Props {
  icon?: FeatherIcon;
  title: string;
  description?: string;
  framed?: boolean;
}

export function EmptyState({ icon, title, description, framed }: Props) {
  return (
    <View style={styles.wrapper}>
      {icon ? (
        <View style={[styles.iconWrap, framed && styles.iconFramed]}>
          <Feather name={icon} size={20} color={palette.textSecondary} />
        </View>
      ) : null}
      <Text variant="h3" style={{ marginTop: icon ? 16 : 0, textAlign: 'center' }}>
        {title}
      </Text>
      {description ? (
        <Text variant="bodyMuted" style={{ marginTop: 6, textAlign: 'center', maxWidth: 280 }}>
          {description}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignItems: 'center', paddingTop: 60, paddingHorizontal: 32 },
  iconWrap: { alignItems: 'center', justifyContent: 'center' },
  iconFramed: {
    width: 56,
    height: 56,
    borderRadius: 999,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
  },
});
