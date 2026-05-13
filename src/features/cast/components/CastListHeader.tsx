import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BackButton, Text } from '@/src/shared/ui';

interface Props {
  eyebrow: string;
  title: string;
}

export function CastListHeader({ eyebrow, title }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
      <BackButton variant="solid" />
      <View style={{ flex: 1 }}>
        <Text variant="small">{eyebrow}</Text>
        <Text variant="h3" numberOfLines={1} style={{ marginTop: 2 }}>
          {title}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
});
