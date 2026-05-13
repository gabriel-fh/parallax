import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { fonts, palette } from '@/src/shared/theme';

interface Props {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function SearchBar({ value, onChange, placeholder = 'Filmes, séries, atores…' }: Props) {
  return (
    <Animated.View entering={FadeInDown.delay(80).duration(400)} style={styles.wrap}>
      <View style={styles.search}>
        <Feather name="search" size={16} color={palette.textSecondary} />
        <TextInput
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor={palette.textMuted}
          style={styles.input}
          autoCorrect={false}
          autoCapitalize="none"
          cursorColor={palette.text}
          selectionColor={palette.text}
        />
        {value.length > 0 ? (
          <Pressable onPress={() => onChange('')} hitSlop={8}>
            <Feather name="x" size={16} color={palette.textSecondary} />
          </Pressable>
        ) : null}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 20, marginTop: 18 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    height: 46,
    backgroundColor: palette.card,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: palette.border,
  },
  input: {
    flex: 1,
    color: palette.text,
    fontFamily: fonts.bodyMedium,
    fontSize: 15,
  },
});
