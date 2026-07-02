import type {
  MinRatingPreset,
  RuntimePreset,
  SortOption,
  YearPreset,
} from '@/src/stores/discoverFilters';

export interface FilterOption<T> {
  value: T;
  label: string;
}

export const SORT_OPTIONS: FilterOption<SortOption>[] = [
  { value: 'popularity.desc', label: 'Populares' },
  { value: 'vote_average.desc', label: 'Melhor nota' },
  { value: 'primary_release_date.desc', label: 'Mais recentes' },
  { value: 'revenue.desc', label: 'Maior bilheteria' },
];

export const YEAR_OPTIONS: FilterOption<YearPreset>[] = [
  { value: '2020s', label: 'Anos 2020' },
  { value: '2010s', label: 'Anos 2010' },
  { value: '2000s', label: 'Anos 2000' },
  { value: '1990s', label: 'Anos 90' },
  { value: '1980s', label: 'Anos 80' },
  { value: 'classic', label: 'Clássicos' },
];

export const YEAR_RANGES: Record<YearPreset, { gte?: string; lte?: string }> = {
  '2020s': { gte: '2020-01-01' },
  '2010s': { gte: '2010-01-01', lte: '2019-12-31' },
  '2000s': { gte: '2000-01-01', lte: '2009-12-31' },
  '1990s': { gte: '1990-01-01', lte: '1999-12-31' },
  '1980s': { gte: '1980-01-01', lte: '1989-12-31' },
  classic: { lte: '1979-12-31' },
};

export const RATING_OPTIONS: FilterOption<MinRatingPreset>[] = [
  { value: 6, label: '6+' },
  { value: 7, label: '7+' },
  { value: 8, label: '8+' },
];

export const RUNTIME_OPTIONS: FilterOption<RuntimePreset>[] = [
  { value: 'short', label: 'Até 1h30' },
  { value: 'medium', label: '1h30 – 2h' },
  { value: 'long', label: '2h – 2h30' },
  { value: 'epic', label: 'Mais de 2h30' },
];

export const RUNTIME_RANGES: Record<RuntimePreset, { gte?: number; lte?: number }> = {
  short: { lte: 90 },
  medium: { gte: 90, lte: 120 },
  long: { gte: 120, lte: 150 },
  epic: { gte: 150 },
};

export const LANGUAGE_OPTIONS: FilterOption<string>[] = [
  { value: 'pt', label: 'Português' },
  { value: 'en', label: 'Inglês' },
  { value: 'es', label: 'Espanhol' },
  { value: 'fr', label: 'Francês' },
  { value: 'it', label: 'Italiano' },
  { value: 'de', label: 'Alemão' },
  { value: 'ja', label: 'Japonês' },
  { value: 'ko', label: 'Coreano' },
];
