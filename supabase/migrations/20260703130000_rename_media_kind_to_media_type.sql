-- ============================================================================
-- Reparo: bancos criados com a primeira versão do schema têm o enum
-- `public.media_kind` e a coluna `media.kind`; o app e as migrations atuais
-- usam `media_type` nos dois. A RPC `upsert_media` publicada referencia
-- `public.media_type` e falhava em runtime com 42704
-- ("type public.media_type does not exist").
--
-- Em bancos novos (init já cria `media_type`) este arquivo é um no-op.
-- ============================================================================

do $$
begin
  if exists (
    select 1 from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public' and t.typname = 'media_kind'
  ) then
    alter type public.media_kind rename to media_type;
  end if;

  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'media' and column_name = 'kind'
  ) then
    alter table public.media rename column kind to media_type;
  end if;
end $$;
