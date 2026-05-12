import { StyleSheet, View, ViewProps } from 'react-native';
import { palette } from '@/src/theme/tokens';

interface Props extends ViewProps {
  noPadding?: boolean;
  separated?: boolean;
}

export function SectionContainer({ children, noPadding, separated, style, ...rest }: Props) {
  return (
    <View
      {...rest}
      style={[
        styles.wrapper,
        !noPadding && styles.padded,
        separated && styles.separated,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { paddingTop: 28, paddingBottom: 28 },
  padded: { paddingHorizontal: 20 },
  separated: { borderTopWidth: 1, borderTopColor: palette.hairline },
});
