-- ============================================================================
-- Parallax — schema inicial (Supabase)
--
-- Padrão "cache parcial do TMDB": a tabela `media` NÃO espelha o TMDB.
-- Guarda apenas o necessário para renderizar cards nas listas + filtros
-- futuros (gênero, nota mínima). Imagens ficam no CDN do TMDB — só o
-- `poster_path`/`backdrop_path` (string) é persistido.
--
-- Obs.: o app trata filmes E séries, então o cache é `media` com uma coluna
-- `media_type` ('movie' | 'tv') e unicidade em (tmdb_id, media_type) —
-- `tmdb_id` sozinho
-- não é único entre os dois catálogos do TMDB.
-- ============================================================================

create extension if not exists unaccent;

create type public.media_type as enum ('movie', 'tv');
create type public.list_slug as enum ('watchlist', 'favorites', 'watched');

-- ----------------------------------------------------------------------------
-- profiles — estende auth.users (1:1). Guarda username + preferências que
-- antes viviam no AsyncStorage (avatar, capa, região, serviços de streaming).
-- ----------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text check (username ~ '^[a-z0-9_]{3,20}$'),
  display_name text not null default '',
  -- Foto enviada ao Storage (bucket `avatars`) — URL pública.
  avatar_url text,
  -- Capa do perfil: backdrop_path do TMDB + título de crédito.
  backdrop_path text,
  backdrop_title text,
  watch_region text not null default 'BR',
  -- IDs (TMDB) dos provedores de streaming assinados.
  provider_ids integer[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index profiles_username_key on public.profiles (lower(username));

-- ----------------------------------------------------------------------------
-- media — cache parcial do TMDB (fonte das imagens/metadados das listas).
-- Atualizada exclusivamente pela RPC `upsert_media` (security definer);
-- nenhum cliente escreve aqui direto.
-- ----------------------------------------------------------------------------
create table public.media (
  id uuid primary key default gen_random_uuid(),
  tmdb_id integer not null,
  media_type public.media_type not null,
  title text not null,
  poster_path text,
  backdrop_path text,
  -- release_date (filme) ou first_air_date (série).
  release_date date,
  vote_average numeric(3, 1),
  genre_ids integer[] not null default '{}',
  runtime_minutes integer,
  updated_at timestamptz not null default now(),
  unique (tmdb_id, media_type)
);

-- ----------------------------------------------------------------------------
-- user_lists — listas do usuário. As três de sistema ('watchlist',
-- 'favorites', 'watched') são criadas por trigger no signup; `slug` fica
-- null em listas customizadas futuras.
-- ----------------------------------------------------------------------------
create table public.user_lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  slug public.list_slug,
  name text not null,
  is_system boolean not null default false,
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, slug)
);

create index user_lists_user_idx on public.user_lists (user_id);

-- ----------------------------------------------------------------------------
-- list_items — pivô lista × mídia. `rating` (1–10) só é válido na lista
-- 'watched' (trigger abaixo). `watched_at` alimenta a retrospectiva.
-- ----------------------------------------------------------------------------
create table public.list_items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.user_lists (id) on delete cascade,
  media_id uuid not null references public.media (id) on delete cascade,
  rating smallint check (rating between 1 and 10),
  added_at timestamptz not null default now(),
  watched_at timestamptz,
  unique (list_id, media_id)
);

create index list_items_list_idx on public.list_items (list_id);
create index list_items_media_idx on public.list_items (media_id);

-- ============================================================================
-- Triggers utilitários
-- ============================================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger media_updated_at
  before update on public.media
  for each row execute function public.set_updated_at();

-- rating apenas na lista de assistidos
create or replace function public.enforce_rating_on_watched()
returns trigger
language plpgsql
as $$
declare
  v_slug public.list_slug;
begin
  if new.rating is null then
    return new;
  end if;
  select slug into v_slug from public.user_lists where id = new.list_id;
  if v_slug is distinct from 'watched' then
    raise exception 'rating só é permitido na lista "watched"';
  end if;
  return new;
end;
$$;

create trigger list_items_rating_guard
  before insert or update on public.list_items
  for each row execute function public.enforce_rating_on_watched();

-- Signup: cria o profile + as 3 listas de sistema.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'name',
      new.raw_user_meta_data ->> 'full_name',
      split_part(new.email, '@', 1)
    ),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;

  insert into public.user_lists (user_id, slug, name, is_system)
  values
    (new.id, 'watchlist', 'Quero Assistir', true),
    (new.id, 'favorites', 'Favoritos', true),
    (new.id, 'watched', 'Assistidos', true)
  on conflict (user_id, slug) do nothing;

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- RLS
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.media enable row level security;
alter table public.user_lists enable row level security;
alter table public.list_items enable row level security;

-- profiles: leitura pública (perfis/interações públicas no futuro),
-- escrita apenas do dono. INSERT acontece só via trigger (security definer).
create policy "profiles são legíveis por todos"
  on public.profiles for select
  to anon, authenticated
  using (true);

create policy "dono atualiza o próprio profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- media: cache é público para leitura; escrita SÓ via RPC upsert_media
-- (security definer) — sem policy de insert/update para clientes.
create policy "cache de mídia é público"
  on public.media for select
  to anon, authenticated
  using (true);

-- user_lists: dono vê/edita as próprias; listas públicas são legíveis
-- por qualquer um (feature futura).
create policy "listas visíveis: próprias ou públicas"
  on public.user_lists for select
  to authenticated
  using (auth.uid() = user_id or is_public);

create policy "dono cria listas"
  on public.user_lists for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "dono edita as próprias listas"
  on public.user_lists for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "dono apaga listas não-sistema"
  on public.user_lists for delete
  to authenticated
  using (auth.uid() = user_id and not is_system);

-- list_items: acesso segue a lista-pai.
create policy "itens visíveis: listas próprias ou públicas"
  on public.list_items for select
  to authenticated
  using (
    exists (
      select 1 from public.user_lists l
      where l.id = list_id and (l.user_id = auth.uid() or l.is_public)
    )
  );

create policy "dono insere itens nas próprias listas"
  on public.list_items for insert
  to authenticated
  with check (
    exists (
      select 1 from public.user_lists l
      where l.id = list_id and l.user_id = auth.uid()
    )
  );

create policy "dono atualiza itens das próprias listas"
  on public.list_items for update
  to authenticated
  using (
    exists (
      select 1 from public.user_lists l
      where l.id = list_id and l.user_id = auth.uid()
    )
  );

create policy "dono remove itens das próprias listas"
  on public.list_items for delete
  to authenticated
  using (
    exists (
      select 1 from public.user_lists l
      where l.id = list_id and l.user_id = auth.uid()
    )
  );

-- ============================================================================
-- RPCs
-- ============================================================================

-- ----------------------------------------------------------------------------
-- upsert_media — a "regra do UPSERT" do fluxo Home/Pesquisa.
-- Recebe um lote de itens vindos do TMDB, atualiza o cache (poster novo,
-- nota nova, etc.) e devolve as linhas canônicas do banco. Roda como
-- security definer: é o único caminho de escrita na tabela `media`,
-- substituindo uma Edge Function (sem hop extra e transacional).
--
-- items: [{ "tmdb_id": 550, "media_type": "movie", "title": "...",
--           "poster_path": "/x.jpg", "backdrop_path": "/y.jpg",
--           "release_date": "1999-10-15", "vote_average": 8.4,
--           "genre_ids": [18], "runtime_minutes": 139 }, ...]
-- ----------------------------------------------------------------------------
create or replace function public.upsert_media(items jsonb)
returns setof public.media
language plpgsql
security definer
set search_path = public
as $$
begin
  if jsonb_typeof(items) is distinct from 'array' or jsonb_array_length(items) = 0 then
    return;
  end if;
  if jsonb_array_length(items) > 100 then
    raise exception 'máximo de 100 itens por chamada';
  end if;

  return query
  with incoming as (
    select
      (i ->> 'tmdb_id')::integer as tmdb_id,
      (i ->> 'media_type')::public.media_type as media_type,
      nullif(trim(i ->> 'title'), '') as title,
      i ->> 'poster_path' as poster_path,
      i ->> 'backdrop_path' as backdrop_path,
      nullif(i ->> 'release_date', '')::date as release_date,
      (i ->> 'vote_average')::numeric(3, 1) as vote_average,
      coalesce(
        (select array_agg(g::integer) from jsonb_array_elements_text(i -> 'genre_ids') g),
        '{}'
      ) as genre_ids,
      (i ->> 'runtime_minutes')::integer as runtime_minutes
    from jsonb_array_elements(items) i
    where (i ->> 'tmdb_id') is not null
      and nullif(trim(i ->> 'title'), '') is not null
  ),
  upserted as (
    insert into public.media
      (tmdb_id, media_type, title, poster_path, backdrop_path,
       release_date, vote_average, genre_ids, runtime_minutes)
    select * from incoming
    on conflict (tmdb_id, media_type) do update set
      title = excluded.title,
      poster_path = excluded.poster_path,
      backdrop_path = excluded.backdrop_path,
      release_date = excluded.release_date,
      vote_average = excluded.vote_average,
      genre_ids = excluded.genre_ids,
      runtime_minutes = excluded.runtime_minutes
    -- Evita write amplification: só grava quando algo realmente mudou.
    where (media.title, media.poster_path, media.backdrop_path, media.release_date,
           media.vote_average, media.genre_ids, media.runtime_minutes)
      is distinct from
          (excluded.title, excluded.poster_path, excluded.backdrop_path, excluded.release_date,
           excluded.vote_average, excluded.genre_ids, excluded.runtime_minutes)
    returning media.*
  )
  -- Devolve TODAS as linhas pedidas (o WHERE acima omite as inalteradas).
  select m.* from public.media m
  join incoming inc on inc.tmdb_id = m.tmdb_id and inc.media_type = m.media_type;
end;
$$;

revoke all on function public.upsert_media(jsonb) from public;
grant execute on function public.upsert_media(jsonb) to authenticated;

-- ----------------------------------------------------------------------------
-- Username — checagem de disponibilidade + sugestão.
-- ----------------------------------------------------------------------------
create or replace function public.is_username_available(candidate text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select candidate ~ '^[a-z0-9_]{3,20}$'
    and not exists (
      select 1 from public.profiles
      where lower(username) = lower(candidate)
        and id is distinct from auth.uid()
    );
$$;

create or replace function public.suggest_username(base text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  normalized text;
  candidate text;
  n integer := 0;
begin
  -- normaliza: minúsculas, sem acentos, só [a-z0-9_]
  normalized := lower(unaccent(coalesce(base, '')));
  normalized := regexp_replace(normalized, '[^a-z0-9_]', '', 'g');
  normalized := left(normalized, 16);
  if length(normalized) < 3 then
    normalized := 'cinefilo';
  end if;

  loop
    candidate := normalized || case when n = 0 then '' else n::text end;
    exit when public.is_username_available(candidate);
    n := n + 1;
    if n > 9999 then
      candidate := normalized || floor(random() * 100000)::text;
      exit;
    end if;
  end loop;
  return candidate;
end;
$$;

revoke all on function public.is_username_available(text) from public;
revoke all on function public.suggest_username(text) from public;
grant execute on function public.is_username_available(text) to anon, authenticated;
grant execute on function public.suggest_username(text) to authenticated;

-- ============================================================================
-- Storage — bucket público de avatares. Cada usuário escreve apenas na
-- pasta com o próprio uid (`<uid>/avatar.jpg`).
-- ============================================================================

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

create policy "avatares são públicos"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'avatars');

create policy "dono envia o próprio avatar"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "dono substitui o próprio avatar"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "dono remove o próprio avatar"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
