-- ============================================================================
-- Fix: upsert_media devolvia vazio para títulos novos.
--
-- Linhas escritas por um CTE data-modifying não são visíveis ao SELECT final
-- da mesma query (snapshot). Na primeira gravação de um título, a função
-- inseria a linha mas retornava 0 linhas — e o app tratava como falha
-- (rollback do toggle de lista). Agora o retorno combina o RETURNING do
-- upsert (linhas novas/alteradas) com o snapshot (linhas já existentes e
-- inalteradas, que o WHERE anti-write-amplification pula).
-- ============================================================================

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
  -- Linhas novas/alteradas (RETURNING do CTE) ...
  select u.* from upserted u
  union all
  -- ... + as já existentes e inalteradas (visíveis no snapshot).
  select m.* from public.media m
  join incoming inc
    on inc.tmdb_id = m.tmdb_id and inc.media_type = m.media_type
  where not exists (
    select 1 from upserted u2
    where u2.tmdb_id = m.tmdb_id and u2.media_type = m.media_type
  );
end;
$$;
