import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { palette } from '@/src/shared/theme';
import { Pill } from './Pill';

export interface PillOption<T extends string> {
  value: T;
  label: string;
  count?: number;
}

interface Props<T extends string> {
  options: PillOption<T>[];
  value: T;
  onChange: (value: T) => void;
  bordered?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function PillGroup<T extends string>({ options, value, onChange, bordered, style }: Props<T>) {
  return (
    <View style={[bordered && styles.bordered, style]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {options.map((opt) => (
          <Pill
            key={opt.value}
            label={opt.label}
            count={opt.count}
            active={opt.value === value}
            onPress={() => onChange(opt.value)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  bordered: {
    borderTopWidth: 1,
    borderTopColor: palette.border,
    borderBottomWidth: 1,
    borderBottomColor: palette.border,
  },
  content: {
    paddingHorizontal: 20,
    alignItems: 'center',
    height: 56,
    gap: 8,
  },
});
