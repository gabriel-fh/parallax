# Parallax × Supabase

Backend do app: autenticação, listas da biblioteca e cache parcial do TMDB.

## Setup

1. Crie um projeto no [Supabase](https://supabase.com) e rode a migração:

   ```bash
   npx supabase link --project-ref <ref>
   npx supabase db push          # aplica supabase/migrations/*.sql
   ```

2. `.env` do app (reinicie o Metro com `npx expo start --clear`):

   ```
   EXPO_PUBLIC_SUPABASE_URL=https://<ref>.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=<anon key>
   ```

3. **Auth → URL Configuration**: adicione `parallax://auth` aos Redirect
   URLs (deep link do OAuth no app). **Sem isso o login Google trava**: o
   Supabase redireciona para o Site URL e o browser nunca volta ao app.
   - Testando no **Expo Go**, o deep link é outro (`exp://<ip>:8081/--/auth`)
     — o valor exato é logado no console como `[auth] OAuth redirectTo:`;
     adicione-o também (ou use `exp://**` em dev).

4. **Auth → Providers**:
   - *Email*: para o fluxo do app funcionar sem fricção, desative
     "Confirm email" (ou trate o e-mail de confirmação) e **"Secure email
     change"** (Auth → Settings) — sem isso, trocar o e-mail na tela de
     Editar perfil fica pendente de um link de confirmação.
   - *Google*: configure client ID/secret (OAuth via browser do sistema).

5. **Auth → Settings**: habilite **Manual linking** (a tela de Conexões usa
   `linkIdentity` para vincular o Google a contas e-mail/senha).

6. **Database → Extensions**: habilite **pg_cron** — usado para apagar de
   vez as contas com exclusão pendente há mais de 7 dias (ver
   `hard_delete_expired_accounts` na migração `20260708000000`). Se
   `npx supabase db push` falhar no `create extension pg_cron`, habilite
   pela extensão no dashboard primeiro e rode o push de novo.

## Arquitetura de dados — cache parcial do TMDB

- `media` NÃO espelha o TMDB: guarda só o necessário para renderizar cards
  (título, poster/backdrop *paths*, data, nota TMDB, gêneros, duração).
  As imagens continuam no CDN do TMDB — persistimos apenas a string do path.
- **Regra do UPSERT**: o que a Home/Pesquisa exibe passa pela RPC
  `upsert_media` (security definer — único caminho de escrita na tabela),
  que atualiza poster/nota se mudaram. As listas dos usuários leem sempre
  do banco, já consistentes, sem bater no TMDB.
- `user_lists` (sistema: `watchlist`, `favorites`, `watched`) +
  `list_items` (pivô com `rating` 1–10, válido só em `watched` — trigger).
- RLS: `media` é leitura pública; `profiles` legíveis por todos (perfis
  públicos futuros) e editáveis só pelo dono; listas/itens visíveis apenas
  ao dono (ou quando `is_public`, feature futura).

## Fluxo no app

```
TMDB ──(React Query)──▶ Home/Pesquisa ──(useTmdbCacheSync, background)──▶ upsert_media
                                                                              │
Biblioteca/Perfil ◀──(useLibraryEntries / useMyProfile, React Query)──── Supabase
```

Escritas (marcar "quero ver", nota, etc.) usam `useLibraryMutations` com
update otimista no cache do React Query e rollback em erro.
