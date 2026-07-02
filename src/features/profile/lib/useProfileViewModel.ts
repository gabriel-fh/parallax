import { useCallback, useMemo } from 'react';
import { useMovieGenres, useTvGenres } from '@/src/data/queries';
import { useAuth } from '@/src/stores/auth';
import { useLibrary, type LibraryEntry } from '@/src/stores/library';
import { usePreferences } from '@/src/stores/preferences';
import { useProfile, type ProfileBackdrop } from '@/src/stores/profile';
import { toast } from '@/src/stores/toast';
import type { AppUser } from '@/src/data/services';
import type { StatGridItem } from '@/src/shared/ui';
import { pickAvatarImage } from './pickAvatarImage';

export interface TopGenre {
  name: string;
  count: number;
}

export interface ProfileViewModel {
  user: AppUser | null;
  displayName: string;
  email: string | null;
  avatarUri: string | null;
  backdrop: ProfileBackdrop | null;
  changeAvatar: () => Promise<void>;
  signOut: () => void;
  stats: StatGridItem[];
  topGenres: TopGenre[];
  /** Últimos títulos marcados como assistidos. */
  recentWatched: LibraryEntry[];
  servicesCount: number;
  watchRegion: string;
  /** Há dados suficientes para a Retrospectiva. */
  hasWrappedData: boolean;
}

const formatHours = (minutes: number) => {
  if (minutes <= 0) return '0h';
  const hours = minutes / 60;
  if (hours >= 100) return `${Math.round(hours)}h`;
  return `${hours.toFixed(hours >= 10 ? 0 : 1)}h`;
};

const TOP_GENRES = 4;
const RECENT_WATCHED = 12;

export function useProfileViewModel(): ProfileViewModel {
  const user = useAuth((s) => s.user);
  const signOut = useAuth((s) => s.signOut);
  const entries = useLibrary((s) => s.entries);
  const avatarUri = useProfile((s) => s.avatarUri);
  const setAvatarUri = useProfile((s) => s.setAvatarUri);
  const backdrop = useProfile((s) => s.backdrop);
  const servicesCount = usePreferences((s) => s.myProviderIds.length);
  const watchRegion = usePreferences((s) => s.watchRegion);

  const movieGenres = useMovieGenres();
  const tvGenres = useTvGenres();

  const changeAvatar = useCallback(async () => {
    const uri = await pickAvatarImage();
    if (uri) {
      setAvatarUri(uri);
      toast('Foto de perfil atualizada', 'user');
    }
  }, [setAvatarUri]);

  const stats = useMemo<StatGridItem[]>(() => {
    const watched = entries.filter((e) => e.watched);
    const minutes = watched.reduce((sum, e) => sum + (e.snapshot.runtimeMinutes ?? 0), 0);
    return [
      { label: 'Assistidos', value: String(watched.length) },
      { label: 'Tempo de tela', value: formatHours(minutes) },
      { label: 'Favoritos', value: String(entries.filter((e) => e.favorite).length) },
      { label: 'Quero ver', value: String(entries.filter((e) => e.watchlist).length) },
    ];
  }, [entries]);

  const topGenres = useMemo<TopGenre[]>(() => {
    const names = new Map<number, string>();
    for (const g of movieGenres.data?.genres ?? []) names.set(g.id, g.name);
    for (const g of tvGenres.data?.genres ?? []) if (!names.has(g.id)) names.set(g.id, g.name);

    const counts = new Map<number, number>();
    for (const entry of entries) {
      if (!entry.watched && !entry.favorite) continue;
      for (const genreId of entry.snapshot.genreIds ?? []) {
        counts.set(genreId, (counts.get(genreId) ?? 0) + 1);
      }
    }

    return [...counts.entries()]
      .filter(([id]) => names.has(id))
      .sort((a, b) => b[1] - a[1])
      .slice(0, TOP_GENRES)
      .map(([id, count]) => ({ name: names.get(id)!, count }));
  }, [entries, movieGenres.data, tvGenres.data]);

  const recentWatched = useMemo(
    () =>
      entries
        .filter((e) => e.watched)
        .sort((a, b) => (b.watchedAt ?? b.addedAt) - (a.watchedAt ?? a.addedAt))
        .slice(0, RECENT_WATCHED),
    [entries],
  );

  return {
    user,
    displayName: user?.name ?? 'Visitante',
    email: user?.email ?? null,
    avatarUri,
    backdrop,
    changeAvatar,
    signOut,
    stats,
    topGenres,
    recentWatched,
    servicesCount,
    watchRegion,
    hasWrappedData: entries.some((e) => e.watched),
  };
}
