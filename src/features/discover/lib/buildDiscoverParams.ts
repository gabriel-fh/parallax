import type { DiscoverFilters } from '@/src/stores/discoverFilters';
import { RUNTIME_RANGES, YEAR_RANGES } from './filterOptions';

type Params = Record<string, string | number | boolean | undefined>;

/** Mínimo de votos ao filtrar por nota — evita "nota 9 com 3 votos". */
const MIN_VOTES_WITH_RATING = 200;

/** Converte o estado de filtros nos parâmetros do endpoint discover da TMDB. */
export function buildDiscoverParams(filters: DiscoverFilters, region: string): Params {
  const params: Params = { sort_by: filters.sortBy };
  const dateField = filters.kind === 'movie' ? 'primary_release_date' : 'first_air_date';

  // Ordenar por nota sem piso de votos traz obscuridades — aplica um mínimo
  if (filters.sortBy === 'vote_average.desc') {
    params['vote_count.gte'] = MIN_VOTES_WITH_RATING;
  }

  if (filters.genreIds.length > 0) params.with_genres = filters.genreIds.join(',');

  if (filters.yearPreset) {
    const range = YEAR_RANGES[filters.yearPreset];
    if (range.gte) params[`${dateField}.gte`] = range.gte;
    if (range.lte) params[`${dateField}.lte`] = range.lte;
  }

  if (filters.minRating) {
    params['vote_average.gte'] = filters.minRating;
    params['vote_count.gte'] = MIN_VOTES_WITH_RATING;
  }

  if (filters.runtime) {
    const range = RUNTIME_RANGES[filters.runtime];
    if (range.gte) params['with_runtime.gte'] = range.gte;
    if (range.lte) params['with_runtime.lte'] = range.lte;
  }

  if (filters.language) params.with_original_language = filters.language;

  if (filters.providerIds.length > 0) {
    // pipe = OU: disponível em qualquer um dos serviços selecionados
    params.with_watch_providers = filters.providerIds.join('|');
    params.watch_region = region;
  }

  return params;
}
