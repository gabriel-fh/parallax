import { ScrollView, type ScrollViewProps } from 'react-native';
import type { ReactNode } from 'react';

interface Props extends Omit<ScrollViewProps, 'horizontal' | 'children'> {
  children: ReactNode;
  gap?: number;
  paddingHorizontal?: number;
}

export function HorizontalScroll({
  children,
  gap = 0,
  paddingHorizontal = 20,
  contentContainerStyle,
  ...rest
}: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      {...rest}
      contentContainerStyle={[{ paddingHorizontal, gap }, contentContainerStyle]}
    >
      {children}
    </ScrollView>
  );
}
