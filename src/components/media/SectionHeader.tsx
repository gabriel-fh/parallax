import { Pressable, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Text } from '@/src/components/primitives/Text';
import { palette } from '@/src/theme/tokens';

interface Props {
  eyebrow?: string;
  title: string;
  italicWord?: string;
  count?: string;
  onSeeAll?: () => void;
}

export function SectionHeader({ title, italicWord, count, onSeeAll }: Props) {
  const fullTitle = italicWord ? `${title} ${italicWord}` : title;
  return (
    <View style={styles.wrapper}>
      <View style={{ flex: 1 }}>
        <Text variant="h2">{fullTitle}</Text>
        {count ? (
          <Text variant="small" style={{ marginTop: 4 }}>
            {count}
          </Text>
        ) : null}
      </View>
      {onSeeAll ? (
        <Pressable onPress={onSeeAll} hitSlop={8} style={styles.allBtn}>
          <Text variant="caption" style={{ color: palette.text }}>
            ver todos
          </Text>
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
  allBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
  },
});
