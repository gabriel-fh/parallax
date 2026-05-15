import { useMemo } from 'react';
import { usePersonDetail } from '@/src/data/queries';
import { calculateAge } from '@/src/shared/lib';
import { buildPersonExternalLinks } from '@/src/features/movie/lib/externalLinks';
import type { ExternalLinkData } from '@/src/shared/ui';
import type { PersonDetail } from '@/src/data/api/types';
import type { PersonCreditItem } from './types';

export interface PersonViewModel {
  loading: boolean;
  error: boolean;
  data?: PersonDetail;
  movies: PersonCreditItem[];
  shows: PersonCreditItem[];
  age: string | null;
  externalLinks: ExternalLinkData[];
}

export function usePersonViewModel(id: number): PersonViewModel {
  const query = usePersonDetail(id);
  const data = query.data;

  const { movies, shows } = useMemo(() => {
    const cast = (data?.combined_credits?.cast ?? []) as PersonCreditItem[];
    const crew = (data?.combined_credits?.crew ?? []) as PersonCreditItem[];
    const dedupByMediaType = (kind: 'movie' | 'tv') => {
      const seen = new Set<number>();
      const out: PersonCreditItem[] = [];
      for (const c of [...cast, ...crew]) {
        if (c.media_type !== kind) continue;
        if (seen.has(c.id)) continue;
        seen.add(c.id);
        out.push(c);
      }
      return out.sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0));
    };
    return { movies: dedupByMediaType('movie'), shows: dedupByMediaType('tv') };
  }, [data?.combined_credits]);

  const age = useMemo(
    () => calculateAge(data?.birthday, data?.deathday),
    [data?.birthday, data?.deathday],
  );

  const externalLinks = useMemo(
    () => buildPersonExternalLinks(data?.external_ids, data?.homepage ?? null),
    [data?.external_ids, data?.homepage],
  );

  return {
    loading: query.isLoading,
    error: query.isError,
    data,
    movies,
    shows,
    age,
    externalLinks,
  };
}
