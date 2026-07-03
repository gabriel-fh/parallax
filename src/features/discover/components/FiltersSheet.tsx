import { forwardRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';

import { palette, radii, spacing } from '@/src/shared/theme';
import {
  AppBottomSheet,
  Pill,
  ProviderToggle,
  Text,
  type AppBottomSheetRef,
} from '@/src/shared/ui';
import { useProviderList } from '@/src/data/queries';
import { usePreferences } from '@/src/stores/preferences';
import { useDiscoverFilters } from '@/src/stores/discoverFilters';
import type { Genre } from '@/src/data/api/types';

import { FilterSection } from './FilterSection';
import {
  LANGUAGE_OPTIONS,
  RATING_OPTIONS,
  RUNTIME_OPTIONS,
  SORT_OPTIONS,
  YEAR_OPTIONS,
} from '../lib/filterOptions';

interface Props {
  genres: Genre[];
  /** Fecha o sheet ("Ver resultados"). */
  onClose: () => void;
}

const MAX_PROVIDERS = 16;

export const FiltersSheet = forwardRef<AppBottomSheetRef, Props>(function FiltersSheet(
  { genres, onClose },
  ref,
) {
  const filters = useDiscoverFilters();
  const region = usePreferences((s) => s.watchRegion);
  const providers = useProviderList(filters.kind, region);

  const sortOptions =
    filters.kind === 'tv'
      ? SORT_OPTIONS.filter((o) => o.value !== 'revenue.desc')
      : SORT_OPTIONS;

  const providerList = (providers.data?.results ?? [])
    .slice()
    .sort((a, b) => a.display_priority - b.display_priority)
    .slice(0, MAX_PROVIDERS);

  return (
    <AppBottomSheet ref={ref} snapPoints={['86%']}>
      <View style={styles.header}>
        <Text variant="h2">Filtros</Text>
        <Pressable onPress={filters.reset} hitSlop={8}>
          <Text variant="caption" style={{ color: palette.textSecondary }}>
            Limpar tudo
          </Text>
        </Pressable>
      </View>

      <BottomSheetScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
        <FilterSection title="Ordenar por">
          {sortOptions.map((o) => (
            <Pill
              key={o.value}
              label={o.label}
              active={filters.sortBy === o.value}
              onPress={() => filters.setSortBy(o.value)}
            />
          ))}
        </FilterSection>

        <FilterSection title="Gêneros">
          {genres.map((g) => (
            <Pill
              key={g.id}
              label={g.name}
              active={filters.genreIds.includes(g.id)}
              onPress={() => filters.toggleGenre(g.id)}
            />
          ))}
        </FilterSection>

        <FilterSection title="Época">
          {YEAR_OPTIONS.map((o) => (
            <Pill
              key={o.value}
              label={o.label}
              active={filters.yearPreset === o.value}
              onPress={() =>
                filters.setYearPreset(filters.yearPreset === o.value ? undefined : o.value)
              }
            />
          ))}
        </FilterSection>

        <FilterSection title="Nota mínima">
          {RATING_OPTIONS.map((o) => (
            <Pill
              key={o.value}
              label={o.label}
              active={filters.minRating === o.value}
              onPress={() =>
                filters.setMinRating(filters.minRating === o.value ? undefined : o.value)
              }
            />
          ))}
        </FilterSection>

        {filters.kind === 'movie' ? (
          <FilterSection title="Duração">
            {RUNTIME_OPTIONS.map((o) => (
              <Pill
                key={o.value}
                label={o.label}
                active={filters.runtime === o.value}
                onPress={() =>
                  filters.setRuntime(filters.runtime === o.value ? undefined : o.value)
                }
              />
            ))}
          </FilterSection>
        ) : null}

        <FilterSection title="Idioma original">
          {LANGUAGE_OPTIONS.map((o) => (
            <Pill
              key={o.value}
              label={o.label}
              active={filters.language === o.value}
              onPress={() =>
                filters.setLanguage(filters.language === o.value ? undefined : o.value)
              }
            />
          ))}
        </FilterSection>

        {providerList.length > 0 ? (
          <FilterSection title="Onde assistir">
            {providerList.map((p) => (
              <ProviderToggle
                key={p.provider_id}
                name={p.provider_name}
                logoPath={p.logo_path}
                selected={filters.providerIds.includes(p.provider_id)}
                onPress={() => filters.toggleFilterProvider(p.provider_id)}
              />
            ))}
          </FilterSection>
        ) : null}

        <View style={{ height: spacing.block }} />
      </BottomSheetScrollView>

      <Pressable onPress={onClose} style={styles.applyBtn} accessibilityRole="button">
        <Text variant="caption" style={{ color: palette.bg }}>
          Ver resultados
        </Text>
      </Pressable>
    </AppBottomSheet>
  );
});

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  applyBtn: {
    backgroundColor: palette.text,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: radii.pill,
    marginTop: spacing.row,
  },
});
