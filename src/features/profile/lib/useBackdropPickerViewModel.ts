import { useMemo, useState } from 'react';
import { router } from 'expo-router';
import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { tmdb } from '@/src/data/api/endpoints';
import { queryKeys } from '@/src/data/queryClient';
import { useTrendingAll } from '@/src/data/queries';
import { useDebouncedValue } from '@/src/shared/lib';
import { useProfile } from '@/src/stores/profile';
import { toast } from '@/src/stores/toast';
import type { TrendingItem } from '@/src/data/api/types';

export interface BackdropOption {
  key: string;
  path: string;
  title: string;
}

export interface BackdropPickerViewModel {
  query: string;
  setQuery: (query: string) => void;
  searching: boolean;
  loading: boolean;
  options: BackdropOption[];
  currentPath: string | null;
  select: (option: BackdropOption) => void;
}

const MIN_QUERY = 2;

function toOptions(items: TrendingItem[] | undefined): BackdropOption[] {
  if (!items) return [];
  const seen = new Set<string>();
  return items.flatMap((item) => {
    if (!item.backdrop_path || item.media_type === 'person') return [];
    if (seen.has(item.backdrop_path)) return [];
    seen.add(item.backdrop_path);
    return [
      {
        key: `${item.media_type}-${item.id}`,
        path: item.backdrop_path,
        title: item.title ?? item.name ?? '',
      },
    ];
  });
}

/** Busca e escolhe o backdrop usado como capa do perfil. */
export function useBackdropPickerViewModel(): BackdropPickerViewModel {
  const [query, setQuery] = useState('');
  const debounced = useDebouncedValue(query, 350, query.trim() === '');
  const searching = debounced.trim().length >= MIN_QUERY;

  const trending = useTrendingAll('week');

  const search = useQuery({
    queryKey: queryKeys.search.multi(debounced, 1),
    queryFn: () => tmdb.search.multi(debounced),
    enabled: searching,
    /* Mantém os resultados anteriores enquanto a próxima busca carrega —
       evita o flash de skeleton (e a lista vazia) a cada letra digitada. */
    placeholderData: keepPreviousData,
  });

  const currentPath = useProfile((s) => s.backdrop?.path ?? null);
  const setBackdrop = useProfile((s) => s.setBackdrop);

  const options = useMemo(
    () => toOptions(searching ? search.data?.results : trending.data?.results),
    [searching, search.data, trending.data],
  );

  const select = (option: BackdropOption) => {
    setBackdrop({ path: option.path, title: option.title });
    toast('Capa do perfil atualizada', 'image');
    router.back();
  };

  return {
    query,
    setQuery,
    searching,
    loading: searching ? search.isLoading : trending.isLoading,
    options,
    currentPath,
    select,
  };
}
