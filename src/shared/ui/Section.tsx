import { View, type StyleProp, type ViewStyle } from 'react-native';
import type { ReactNode } from 'react';
import { SectionHeader } from './SectionHeader';

interface Props {
  title?: string;
  count?: string;
  onSeeAll?: () => void;
  spacing?: number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

export function Section({ title, count, onSeeAll, spacing = 36, style, children }: Props) {
  return (
    <View style={[{ marginTop: spacing }, style]}>
      {title ? <SectionHeader title={title} count={count} onSeeAll={onSeeAll} /> : null}
      {children}
    </View>
  );
}
