/**
 * Perfil do usuário (tabela `profiles`) — username, avatar, capa,
 * região e serviços de streaming. Substitui os antigos stores locais
 * `profile` e `preferences` como fonte de verdade quando há sessão.
 */
import { supabase } from '@/src/data/supabase/client';
import type { ProfileRow } from '@/src/data/supabase/types';

export interface ProfileUpdate {
  username?: string;
  display_name?: string;
  avatar_url?: string | null;
  backdrop_path?: string | null;
  backdrop_title?: string | null;
  watch_region?: string;
  provider_ids?: number[];
}

export const profileService = {
  fetchMine: async (userId: string): Promise<ProfileRow | null> => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();
    if (error) throw error;
    return data as ProfileRow | null;
  },

  update: async (userId: string, patch: ProfileUpdate): Promise<ProfileRow> => {
    const { data, error } = await supabase
      .from('profiles')
      .update(patch)
      .eq('id', userId)
      .select()
      .single();
    if (error) throw error;
    return data as ProfileRow;
  },

  isUsernameAvailable: async (candidate: string): Promise<boolean> => {
    const { data, error } = await supabase.rpc('is_username_available', { candidate });
    if (error) throw error;
    return data === true;
  },

  suggestUsername: async (base: string): Promise<string> => {
    const { data, error } = await supabase.rpc('suggest_username', { base });
    if (error) throw error;
    return data as string;
  },

  /** Soft delete — marca `deleted_at`; hard delete roda depois de 7 dias (pg_cron). */
  requestAccountDeletion: async (): Promise<void> => {
    const { error } = await supabase.rpc('request_account_deletion');
    if (error) throw error;
  },

  /** Cancela uma exclusão pendente — chamado automaticamente ao logar de novo. */
  cancelAccountDeletion: async (): Promise<void> => {
    const { error } = await supabase.rpc('cancel_account_deletion');
    if (error) throw error;
  },

  /**
   * Envia a foto de perfil (base64 vindo do image picker) ao bucket `avatars`
   * e devolve a URL pública. Caminho fixo por usuário — substitui a anterior.
   *
   * Recebe base64 em vez de uri: reabrir o arquivo pelo filesystem quebra no
   * Expo Go (diretório com `%` literais → uri re-codificada não resolve), e
   * fetch(file://...)/FormData também não são confiáveis no RN. Bytes em
   * memória é o único caminho que funciona em todos os ambientes.
   */
  uploadAvatar: async (userId: string, base64: string): Promise<string> => {
    const path = `${userId}/avatar.jpg`;
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    if (bytes.byteLength === 0) throw new Error('Arquivo do avatar está vazio');

    const { error } = await supabase.storage
      .from('avatars')
      .upload(path, bytes, { contentType: 'image/jpeg', upsert: true });
    if (error) throw error;

    const { data } = supabase.storage.from('avatars').getPublicUrl(path);
    // cache-buster: o caminho é sempre o mesmo, mas o conteúdo muda
    return `${data.publicUrl}?v=${Date.now()}`;
  },
};
