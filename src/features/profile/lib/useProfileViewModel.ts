import type { ProviderItem } from "@/src/data/api/types";
import { useLibraryEntries, useMovieGenres, useProviderList, useTvGenres } from "@/src/data/queries";
import type { AppUser } from "@/src/data/services";
import { profileService } from "@/src/data/services";
import { getSessionUserId } from "@/src/data/supabase/session";
import { useAuth } from "@/src/stores/auth";
import { type LibraryEntry } from "@/src/stores/library";
import { usePreferences } from "@/src/stores/preferences";
import { useProfile, type ProfileBackdrop } from "@/src/stores/profile";
import { toast } from "@/src/stores/toast";
import { useCallback, useMemo } from "react";
import { pickAvatarImage } from "./pickAvatarImage";

export interface TopGenre {
  name: string;
  count: number;
}

export interface WatchPace {
  monthCount: number;
  monthHours: string;
  prevMonthCount: number;
}

export interface ProfileStat {
  icon: "check-circle" | "clock" | "heart" | "bookmark";
  label: string;
  value: string;
}

export interface ProfileViewModel {
  user: AppUser | null;
  isSignedIn: boolean;
  displayName: string;
  email: string | null;
  avatarUri: string | null;
  backdrop: ProfileBackdrop | null;
  changeAvatar: () => Promise<void>;
  signOut: () => void;
  stats: ProfileStat[];
  topGenres: TopGenre[];
  /** Atividade do mês atual vs. anterior — null sem dados. */
  pace: WatchPace | null;
  /** Backdrop do assistido mais recente — capa da Retrospectiva. */
  wrappedBackdropPath: string | null;
  /** Total de títulos assistidos. */
  watchedCount: number;
  /** Últimos títulos marcados como assistidos. */
  recentWatched: LibraryEntry[];
  /** Próximos da lista "quero ver". */
  watchlist: LibraryEntry[];
  /** Melhores notas dadas pelo usuário. */
  topRated: LibraryEntry[];
  /** Serviços que o usuário assina (com logo). */
  myProviders: ProviderItem[];
  /** Há dados suficientes para a Retrospectiva. */
  hasWrappedData: boolean;
}

const formatHours = (minutes: number) => {
  if (minutes <= 0) return "0h";
  const hours = minutes / 60;
  if (hours >= 100) return `${Math.round(hours)}h`;
  return `${hours.toFixed(hours >= 10 ? 0 : 1)}h`;
};

const TOP_GENRES = 4;
const RAIL_LIMIT = 12;
const TOP_RATED = 3;

export function useProfileViewModel(): ProfileViewModel {
  const user = useAuth((s) => s.user);
  const signOut = useAuth((s) => s.signOut);
  const { entries } = useLibraryEntries();
  const avatarUri = useProfile((s) => s.avatarUri);
  const setAvatarUri = useProfile((s) => s.setAvatarUri);
  const backdrop = useProfile((s) => s.backdrop);
  const myProviderIds = usePreferences((s) => s.myProviderIds);
  const watchRegion = usePreferences((s) => s.watchRegion);

  const movieGenres = useMovieGenres();
  const tvGenres = useTvGenres();
  const providerList = useProviderList("movie", watchRegion);

  const changeAvatar = useCallback(async () => {
    const picked = await pickAvatarImage();
    if (!picked) return;
    const userId = getSessionUserId();
    if (!userId) {
      setAvatarUri(picked.uri);
      toast("Foto de perfil atualizada", "user");
      return;
    }
    try {
      // Sobe para o Storage do Supabase e persiste a URL pública no profile
      const url = await profileService.uploadAvatar(userId, picked.base64);
      await profileService.update(userId, { avatar_url: url });
      setAvatarUri(url);
      void useAuth.getState().refreshProfile();
      toast("Foto de perfil atualizada", "user");
    } catch (e) {
      console.warn("[avatar] upload falhou:", e);
      toast("Não foi possível atualizar a foto", "alert-circle");
    }
  }, [setAvatarUri]);

  const stats = useMemo<ProfileStat[]>(() => {
    const watched = entries.filter((e) => e.watched);
    const minutes = watched.reduce((sum, e) => sum + (e.snapshot.runtimeMinutes ?? 0), 0);
    return [
      { icon: "check-circle", label: "Assistidos", value: String(watched.length) },
      { icon: "clock", label: "Tempo de tela", value: formatHours(minutes) },
      { icon: "heart", label: "Favoritos", value: String(entries.filter((e) => e.favorite).length) },
      { icon: "bookmark", label: "Quero ver", value: String(entries.filter((e) => e.watchlist).length) },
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

  const pace = useMemo<WatchPace | null>(() => {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1).getTime();

    let monthCount = 0;
    let monthMinutes = 0;
    let prevMonthCount = 0;
    for (const entry of entries) {
      if (!entry.watched || entry.watchedAt === undefined) continue;
      if (entry.watchedAt >= monthStart) {
        monthCount += 1;
        monthMinutes += entry.snapshot.runtimeMinutes ?? 0;
      } else if (entry.watchedAt >= prevMonthStart) {
        prevMonthCount += 1;
      }
    }

    if (monthCount === 0 && prevMonthCount === 0) return null;
    return { monthCount, monthHours: formatHours(monthMinutes), prevMonthCount };
  }, [entries]);

  const recentWatched = useMemo(
    () =>
      entries
        .filter((e) => e.watched)
        .sort((a, b) => (b.watchedAt ?? b.addedAt) - (a.watchedAt ?? a.addedAt))
        .slice(0, RAIL_LIMIT),
    [entries],
  );

  const watchlist = useMemo(
    () =>
      entries
        .filter((e) => e.watchlist)
        .sort((a, b) => b.addedAt - a.addedAt)
        .slice(0, RAIL_LIMIT),
    [entries],
  );

  const topRated = useMemo(
    () =>
      entries
        .filter((e) => e.watched && e.rating !== undefined)
        .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
        .slice(0, TOP_RATED),
    [entries],
  );

  const myProviders = useMemo(
    () =>
      (providerList.data?.results ?? [])
        .filter((p) => myProviderIds.includes(p.provider_id))
        .slice()
        .sort((a, b) => a.display_priority - b.display_priority),
    [providerList.data, myProviderIds],
  );

  return {
    user,
    isSignedIn: !!user,
    displayName: user?.name ?? "Visitante",
    email: user?.email ?? null,
    avatarUri,
    backdrop,
    changeAvatar,
    signOut,
    stats,
    topGenres,
    pace,
    wrappedBackdropPath: recentWatched.find((e) => e.snapshot.backdropPath)?.snapshot.backdropPath ?? null,
    watchedCount: entries.filter((e) => e.watched).length,
    recentWatched,
    watchlist,
    topRated,
    myProviders,
    hasWrappedData: entries.some((e) => e.watched),
  };
}
