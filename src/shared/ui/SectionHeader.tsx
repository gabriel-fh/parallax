import { Pressable, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { palette } from '@/src/shared/theme';
import { Text } from './Text';

interface Props {
  title: string;
  count?: string;
  onSeeAll?: () => void;
}

export function SectionHeader({ title, count, onSeeAll }: Props) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.titleBlock}>
        <Text variant="h2">{title}</Text>
        {count ? <Text variant="small" style={{ marginTop: 4 }}>{count}</Text> : null}
      </View>
      {onSeeAll ? (
        <Pressable onPress={onSeeAll} hitSlop={8} style={styles.allBtn}>
          <Text variant="caption" style={{ color: palette.text }}>ver todos</Text>
          <Feather name="arrow-right" size={14} color={palette.text} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 20,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
  },
  titleBlock: { flex: 1 },
  allBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
  },
});
