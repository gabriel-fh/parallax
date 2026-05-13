import { Pressable, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { fonts, palette, radii } from '@/src/shared/theme';
import { Text } from './Text';

interface Props {
  direction: 'prev' | 'next';
  label: string;
  hint?: string;
  disabled?: boolean;
  onPress: () => void;
}

export function NavButton({ direction, label, hint, disabled, onPress }: Props) {
  const isPrev = direction === 'prev';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.btn,
        isPrev ? styles.prev : styles.next,
        disabled && { opacity: 0.35 },
        pressed && !disabled && { backgroundColor: palette.cardRaised },
      ]}
    >
      {isPrev ? <Feather name="arrow-left" size={16} color={palette.text} /> : null}
      <View style={[styles.text, { alignItems: isPrev ? 'flex-start' : 'flex-end' }]}>
        <Text variant="overline">{hint ?? (isPrev ? 'anterior' : 'próximo')}</Text>
        <Text
          numberOfLines={1}
          style={{
            fontFamily: fonts.bodyMedium,
            fontSize: 14,
            color: palette.text,
            marginTop: 2,
          }}
        >
          {label}
        </Text>
      </View>
      {!isPrev ? <Feather name="arrow-right" size={16} color={palette.text} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    flex: 1,
    minHeight: 64,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.card,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  text: { flex: 1 },
  prev: { borderLeftWidth: 3, borderLeftColor: palette.text },
  next: { borderRightWidth: 3, borderRightColor: palette.text },
});
