-- ============================================================================
-- Exclusão de conta — soft delete com carência de 7 dias.
--
-- Fluxo: o app chama `request_account_deletion` e faz sign-out na hora.
-- Se o usuário logar de novo antes dos 7 dias, `cancel_account_deletion`
-- roda automaticamente (stores/auth.ts) e a conta volta ao normal. Passados
-- os 7 dias, um job do pg_cron chama `hard_delete_expired_accounts`, que
-- apaga de `auth.users` (cascata cuida de profiles/user_lists/list_items) e
-- limpa o Storage de avatares (não é FK, precisa ser explícito).
-- ============================================================================

alter table public.profiles add column deleted_at timestamptz;

-- Marca a conta para exclusão (chamado pelo app ao confirmar em "Excluir conta").
create or replace function public.request_account_deletion()
returns void
language sql
security invoker
set search_path = public
as $$
  update public.profiles set deleted_at = now() where id = auth.uid();
$$;

-- Cancela a exclusão pendente (chamado automaticamente ao logar, se deleted_at estiver setado).
create or replace function public.cancel_account_deletion()
returns void
language sql
security invoker
set search_path = public
as $$
  update public.profiles set deleted_at = null where id = auth.uid() and deleted_at is not null;
$$;

revoke all on function public.request_account_deletion() from public;
revoke all on function public.cancel_account_deletion() from public;
grant execute on function public.request_account_deletion() to authenticated;
grant execute on function public.cancel_account_deletion() to authenticated;

-- ----------------------------------------------------------------------------
-- Hard delete agendado — requer a extensão pg_cron habilitada no projeto
-- (Dashboard → Database → Extensions, se o create extension abaixo falhar).
-- ----------------------------------------------------------------------------
create extension if not exists pg_cron with schema extensions;

create or replace function public.hard_delete_expired_accounts()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  expired_id uuid;
begin
  for expired_id in
    select id from public.profiles
    where deleted_at is not null and deleted_at <= now() - interval '7 days'
  loop
    delete from storage.objects
      where bucket_id = 'avatars' and (storage.foldername(name))[1] = expired_id::text;
    delete from auth.users where id = expired_id;
  end loop;
end;
$$;

select cron.schedule(
  'hard-delete-expired-accounts',
  '0 3 * * *',
  $$select public.hard_delete_expired_accounts();$$
);
