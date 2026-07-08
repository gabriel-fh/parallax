/**
 * Estado de autenticação da UI.
 *
 * A sessão em si vive no supabase-js (AsyncStorage) e é espelhada por
 * `useSession` (camada de dados). Este store deriva o `AppUser` exibido
 * (sessão + linha de `profiles`) e cuida da migração one-shot da biblioteca
 * local antiga (AsyncStorage) para o Supabase no primeiro login.
 */
import { queryClient, queryKeys } from "@/src/data/queryClient";
import type { AppUser } from "@/src/data/services";
import { authService, libraryService, profileService } from "@/src/data/services";
import { supabase } from "@/src/data/supabase/client";
import {
  clearLocalSession,
  getSessionUserId,
  startSessionListener,
  useSession,
} from "@/src/data/supabase/session";
import type { ProfileRow } from "@/src/data/supabase/types";
import { toast } from "@/src/stores/toast";
import type { Session } from "@supabase/supabase-js";
import { create } from "zustand";
import { useLegacyLibrary, type LibraryEntry } from "./library";
import { usePreferences } from "./preferences";
import { useProfile } from "./profile";

interface AuthState {
  user: AppUser | null;
  /** Perfil bruto (username, etc.) — null enquanto carrega ou sem sessão. */
  profile: ProfileRow | null;
  /** Entradas locais antigas que ainda não existem no servidor. */
  mergePrompt: LibraryEntry[];
  dismissMergePrompt: () => void;
  confirmMergePrompt: () => Promise<void>;
  signOut: () => Promise<void>;
  /** Recarrega o profile (após definir username, trocar avatar, ...). */
  refreshProfile: () => Promise<void>;
}

function toAppUser(session: Session, profile: ProfileRow | null): AppUser {
  return {
    id: session.user.id,
    name: profile?.display_name || (session.user.user_metadata?.name as string) || "",
    email: session.user.email ?? "",
    username: profile?.username ?? null,
    avatarUrl: profile?.avatar_url ?? null,
  };
}

export const useAuth = create<AuthState>()((set, get) => ({
  user: null,
  profile: null,
  mergePrompt: [],

  dismissMergePrompt: () => {
    // Recusou a migração — descarta o acervo local antigo para não
    // perguntar de novo a cada login.
    useLegacyLibrary.getState().clear();
    set({ mergePrompt: [] });
  },

  confirmMergePrompt: async () => {
    const userId = getSessionUserId();
    const entries = get().mergePrompt;
    if (!userId || entries.length === 0) {
      set({ mergePrompt: [] });
      return;
    }
    await libraryService.pushEntries(userId, entries);
    useLegacyLibrary.getState().clear();
    set({ mergePrompt: [] });
    await queryClient.invalidateQueries({ queryKey: queryKeys.library.all(userId) });
  },

  signOut: async () => {
    try {
      // Timeout de segurança: um fetch pendurado não pode deixar o botão
      // "Sair" morto — depois de 8s cai no fallback local.
      await Promise.race([
        authService.signOut(),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error("sign-out excedeu 8s")), 8_000),
        ),
      ]);
      // onAuthStateChange (SIGNED_OUT) cuida da limpeza de estado
    } catch (e) {
      // Se a revogação no servidor falha, o supabase-js mantém a sessão
      // local e o SIGNED_OUT nunca dispara — o botão "Sair" ficava morto.
      // Encerra localmente e roda a mesma limpeza do evento.
      console.warn("[auth] sign-out remoto falhou; encerrando sessão local:", e);
      await clearLocalSession();
      onSignedOut();
    }
  },

  refreshProfile: async () => {
    const session = useSession.getState().session;
    if (!session) return;
    const profile = await profileService.fetchMine(session.user.id).catch(() => null);
    set({ profile, user: toAppUser(session, profile) });
  },
}));

// ---------------------------------------------------------------------------
// Bootstrap — chamado uma vez em app/_layout.tsx
// ---------------------------------------------------------------------------

/** Evita eco ao hidratar os stores locais com dados vindos do servidor. */
let hydratingPrefs = false;

async function onSignedIn(session: Session): Promise<void> {
  let profile = await profileService.fetchMine(session.user.id).catch(() => null);

  // Logou de novo dentro da carência de 7 dias — cancela a exclusão pendente.
  if (profile?.deleted_at) {
    await profileService.cancelAccountDeletion().catch(() => {});
    profile = await profileService.fetchMine(session.user.id).catch(() => profile);
    toast("Sua conta foi reativada — a exclusão foi cancelada", "user-check");
  }

  useAuth.setState({ profile, user: toAppUser(session, profile) });

  // Preferências remotas → stores locais (cache de leitura para a UI)
  if (profile) {
    hydratingPrefs = true;
    try {
      usePreferences.setState({
        watchRegion: profile.watch_region,
        myProviderIds: profile.provider_ids,
      });
      useProfile.setState({
        avatarUri: profile.avatar_url,
        backdrop: profile.backdrop_path
          ? { path: profile.backdrop_path, title: profile.backdrop_title ?? "" }
          : null,
      });
    } finally {
      hydratingPrefs = false;
    }
  }

  // Migração da biblioteca local antiga (uma vez): oferece merge do que
  // ainda não existe no servidor.
  const legacy = useLegacyLibrary.getState().entries;
  if (legacy.length > 0) {
    const remote = await libraryService.fetchLibrary(session.user.id).catch(() => []);
    const remoteKeys = new Set(remote.map((e) => `${e.kind}-${e.id}`));
    const unique = legacy.filter((e) => !remoteKeys.has(`${e.kind}-${e.id}`));
    if (unique.length > 0) {
      useAuth.setState({ mergePrompt: unique });
    } else {
      useLegacyLibrary.getState().clear();
    }
  }
}

function onSignedOut(): void {
  libraryService.reset();
  useAuth.setState({ user: null, profile: null, mergePrompt: [] });
  // Espelhos locais de dados da conta — sem isso o perfil continuaria
  // exibindo avatar/capa/serviços do usuário que saiu.
  useProfile.setState({ avatarUri: null, backdrop: null });
  usePreferences.setState({ watchRegion: "BR", myProviderIds: [] });
  queryClient.removeQueries({ queryKey: ["library"] });
  queryClient.removeQueries({ queryKey: ["profile"] });
  queryClient.removeQueries({ queryKey: ["auth"] });
}

/** Liga o listener de sessão do Supabase a este store. */
export function bootstrapAuth(): void {
  startSessionListener((event, session) => {
    if (session && (event === "INITIAL_SESSION" || event === "SIGNED_IN")) {
      onSignedIn(session).catch(() => {});
    } else if (event === "SIGNED_OUT") {
      onSignedOut();
    } else if (event === "USER_UPDATED" && session) {
      useAuth.getState().refreshProfile().catch(() => {});
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.identities() });
    }
  });
}

/**
 * Sincroniza preferências locais → Supabase enquanto houver sessão
 * (região, serviços de streaming e capa do perfil), com debounce.
 * A foto de perfil sobe via upload no próprio fluxo de troca (VM).
 */
export function bootstrapProfileSync(): void {
  let timer: ReturnType<typeof setTimeout> | undefined;

  const push = () => {
    if (hydratingPrefs) return;
    const userId = getSessionUserId();
    if (!userId) return;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      const prefs = usePreferences.getState();
      const prof = useProfile.getState();
      supabase
        .from("profiles")
        .update({
          watch_region: prefs.watchRegion,
          provider_ids: prefs.myProviderIds,
          backdrop_path: prof.backdrop?.path ?? null,
          backdrop_title: prof.backdrop?.title ?? null,
        })
        .eq("id", userId)
        .then(({ error }) => {
          if (!error) {
            queryClient.invalidateQueries({ queryKey: queryKeys.profile.me(userId) });
          }
        });
    }, 2_000);
  };

  usePreferences.subscribe(push);
  useProfile.subscribe(push);
}
