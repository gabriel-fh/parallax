import { StyleSheet, View } from 'react-native';

import { palette, radii, spacing } from '@/src/shared/theme';
import { IconButton, Pill } from '@/src/shared/ui';
import type { LibraryKindFilter } from '../lib/useLibraryViewModel';

interface Props {
  kindFilter: LibraryKindFilter;
  onKindChange: (kind: LibraryKindFilter) => void;
  /** Há filtro de gênero/nota ativo — mostra o ponto no botão. */
  filtersActive: boolean;
  onOpenFilters: () => void;
}

const KIND_OPTIONS: { value: LibraryKindFilter; label: string }[] = [
  { value: 'all', label: 'Todos' },
  { value: 'movie', label: 'Filmes' },
  { value: 'tv', label: 'Séries' },
];

/** Segunda linha da Biblioteca: recorte por tipo + acesso aos filtros. */
export function LibraryFilterBar({ kindFilter, onKindChange, filtersActive, onOpenFilters }: Props) {
  return (
    <View style={styles.row}>
      <View style={styles.pills}>
        {KIND_OPTIONS.map((option) => (
          <Pill
            key={option.value}
            label={option.label}
            active={option.value === kindFilter}
            onPress={() => onKindChange(option.value)}
          />
        ))}
      </View>

      <View>
        <IconButton
          icon="sliders"
          size={34}
          iconSize={15}
          onPress={onOpenFilters}
          accessibilityLabel="Filtrar por gênero e nota"
        />
        {filtersActive ? <View style={styles.dot} /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.screen,
    marginTop: spacing.row,
  },
  pills: {
    flexDirection: 'row',
    gap: spacing.gap,
  },
  dot: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 10,
    height: 10,
    borderRadius: radii.pill,
    backgroundColor: palette.text,
    borderWidth: 2,
    borderColor: palette.bg,
  },
});
