import { Dimensions, FlatList, StyleSheet, TextInput, View } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { fonts, palette, radii, spacing } from '@/src/shared/theme';
import { EmptyState, ListHeader, Skeleton, Text } from '@/src/shared/ui';

import { BackdropCard } from './components/BackdropCard';
import {
  useBackdropPickerViewModel,
  type BackdropOption,
} from './lib/useBackdropPickerViewModel';

const { width: WIDTH } = Dimensions.get('window');
const GAP = 12;
const CARD_W = Math.floor((WIDTH - spacing.screen * 2 - GAP) / 2);

export function BackdropPickerScreen() {
  const vm = useBackdropPickerViewModel();

  return (
    <View style={{ flex: 1, backgroundColor: palette.bg }}>
      {/* Cabeçalho e busca ficam fora da lista: trocar resultados/skeleton
          nunca desmonta o TextInput — o teclado permanece aberto. */}
      <ListHeader eyebrow="Perfil" title="Escolher capa" />
      <View style={styles.searchBox}>
        <Feather name="search" size={15} color={palette.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar filme ou série…"
          placeholderTextColor={palette.textMuted}
          value={vm.query}
          onChangeText={vm.setQuery}
          autoCapitalize="none"
          returnKeyType="search"
        />
      </View>
      <Text variant="small" style={styles.hint}>
        {vm.searching
          ? 'Resultados da busca'
          : 'Em alta esta semana — ou busque seu título favorito'}
      </Text>

      <FlatList
        data={vm.loading ? [] : vm.options}
        keyExtractor={(item: BackdropOption) => item.key}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        ListEmptyComponent={
          vm.loading ? (
            <View style={styles.skeletonGrid}>
              {Array.from({ length: 8 }).map((_, i) => (
                <View key={i} style={{ width: CARD_W }}>
                  <Skeleton width={CARD_W} height={Math.round(CARD_W * 0.56)} radius={radii.md} />
                  <Skeleton width="70%" height={12} style={{ marginTop: 8 }} />
                </View>
              ))}
            </View>
          ) : (
            <EmptyState
              icon="image"
              framed
              title="Nada encontrado"
              description="Tente buscar por outro filme ou série."
            />
          )
        }
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <BackdropCard
            option={item}
            width={CARD_W}
            selected={item.path === vm.currentPath}
            onPress={() => vm.select(item)}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 120 },
  columnWrapper: {
    paddingHorizontal: spacing.screen,
    gap: GAP,
    marginBottom: spacing.row + 2,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gap,
    marginHorizontal: spacing.screen,
    paddingHorizontal: spacing.row,
    height: 46,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.card,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 15,
    color: palette.text,
  },
  hint: {
    paddingHorizontal: spacing.screen,
    marginTop: spacing.row,
    marginBottom: spacing.row,
  },
  skeletonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GAP,
    paddingHorizontal: spacing.screen,
  },
});
