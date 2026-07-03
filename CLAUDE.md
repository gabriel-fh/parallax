# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Parallax — React Native / Expo Router app that browses TMDB (movies, TV, people, collections, companies). UI is in Portuguese (pt-BR).

## Commands

```bash
npm start            # expo start
npm run android      # expo start --android
npm run ios          # expo start --ios
npm run web          # expo start --web
npm run lint         # expo lint
```

No test runner is configured. After changing `.env`, restart Metro with `npx expo start --clear`.

## Environment

`.env` (Expo public env vars — every var must be prefixed `EXPO_PUBLIC_`):

- `EXPO_PUBLIC_API_KEY` — TMDB v3 API key (**required**)
- `EXPO_PUBLIC_API_URL` — TMDB base, optional, defaults to `https://api.themoviedb.org/3`
- `EXPO_PUBLIC_IMAGE_BASE_URL` — optional, defaults to `https://image.tmdb.org/t/p`
- `EXPO_PUBLIC_SUPABASE_URL` / `EXPO_PUBLIC_SUPABASE_ANON_KEY` — Supabase backend (auth, listas, perfil). Setup em [supabase/README.md](supabase/README.md).
- `EXPO_PUBLIC_APP_API_URL` — base for a custom REST backend (legacy `appClient`, unused by default).

## Architecture

### Layering (strict dependency direction)

```
app/             expo-router routes — 1-line re-exports of feature screens, nothing else
└── src/
    ├── features/   feature modules — can import shared, data, stores
    ├── data/       API client, endpoints, TanStack Query hooks — can import shared
    ├── stores/     Zustand stores — can import shared
    └── shared/     theme, UI primitives, helpers — NO internal deps
```

`features/` never imports another feature directly through deep paths — use the feature's `index.ts` barrel.

### View-model hook pattern

Every screen has a matching `useXxxViewModel(...)` in `features/<feature>/lib/`. The screen reads only from the VM and is purely declarative (JSX + props). Hooks (`useState`, `useEffect`, `useMemo`, `useQuery`, derivation) belong in the VM, not in the screen.

Example flow:
```
app/movie/[id].tsx          → re-exports MovieDetailScreen
MovieDetailScreen.tsx       → calls useMovieViewModel(useIdParam())
useMovieViewModel.ts        → wires queries, normalizes data, returns { loading, error, data, ... }
```

When adding a new screen, follow the same shape. List-style screens (CompanyMovies, PersonMovies, …) get their own list VM (`useCompanyMoviesListViewModel` etc.) — don't inline `useInfiniteXxx` + `useMemo` on the screen.

### Routing & params (typed, no string literals)

- Navigate via `routes.xxx()` from [src/shared/lib/routes.ts](src/shared/lib/routes.ts) — never write `router.push(\`/movie/${id}\` as any)`.
- Read URL params via the typed hooks in [src/shared/lib/searchParams.ts](src/shared/lib/searchParams.ts): `useIdParam()`, `useSeasonParams()`, `useEpisodeParams()`, `useKindIdParams<T>()`. Don't use `useLocalSearchParams() + Number(...)` directly.
- When adding a new route file under `app/`, also add it to the `<Stack.Screen>` list in [app/_layout.tsx](app/_layout.tsx) and add a builder to `routes` in `routes.ts`.

`typedRoutes: true` is enabled in `app.json`, so `Href` is checked at compile time.

### Data fetching

- HTTP goes through axios instances in [src/data/api/client.ts](src/data/api/client.ts) — never call `fetch` directly:
  - `tmdbClient.get<T>(path, { params, signal })` — TMDB. The client injects `api_key` and `language=pt-BR` automatically and retries 429/5xx/network with exponential backoff. Errors are normalized to `ApiError`.
  - `appClient` — pre-configured axios instance for your own backend. Inject the bearer token by calling `configureAppAuth({ getAccessToken, onAuthError })` once at app bootstrap. Handles 401 → `onAuthError`, retries 5xx/network.
- All TMDB endpoints live in [src/data/api/endpoints.ts](src/data/api/endpoints.ts) — add new ones there.
- TanStack Query hooks live in `src/data/queries/` (one file per resource), keyed via `queryKeys` in [src/data/queryClient.ts](src/data/queryClient.ts). When adding a query, add its key to `queryKeys` too.

`queryClient` has `retry: 2` and `staleTime: 10 min`. Axios already retries transient errors, so app-level retries layer on top — keep `MAX_RETRIES` modest if tuning.

### Backend (Supabase)

- Schema/RLS/RPCs live in `supabase/migrations/` (docs: [supabase/README.md](supabase/README.md)). Client in [src/data/supabase/client.ts](src/data/supabase/client.ts); session mirror in [src/data/supabase/session.ts](src/data/supabase/session.ts) (`useSession`, started once by `bootstrapAuth`).
- Services in `src/data/services/` — `authService` (e-mail/senha, Google OAuth, conexões), `profileService` (username/avatar/preferências), `libraryService` (listas + cache de mídia via RPC `upsert_media`).
- Library/profile reads and writes go through React Query hooks in [src/data/queries/library.ts](src/data/queries/library.ts) / [src/data/queries/profile.ts](src/data/queries/profile.ts) (optimistic updates). Never call `supabase` directly from screens.
- "UPSERT rule": everything Home/Search renders is pushed in background to the `media` cache via `useTmdbCacheSync`; list screens read only from Supabase.
- Guest actions that need an account open the global auth-gate modal (`useAuthGate`) — `useLibraryActions` already does this.
- Forms use `react-hook-form` + `zod` (`zodResolver`); account schemas in `features/profile/lib/authSchemas.ts`.

### State

- Server state (TMDB **and** Supabase) → TanStack Query.
- Client state → Zustand stores in `src/stores/` (e.g. `preferences`). `stores/library.ts` is legacy — only the one-shot local→Supabase migration reads it.
- No Redux, no Context for state.

### Components

- **One component per file.** Files with multiple `function Component(...)` definitions (even unexported ones) get split — see the audit history. Tiny one-line wrappers should be inlined instead of extracted.
- Shared primitives (`Text`, `Pill`, `BackButton`, `Section`, `ListHeader`, `RatingBadge`, ...) live in [src/shared/ui/](src/shared/ui/) and are re-exported via `src/shared/ui/index.ts`.
- Feature-internal components live in `features/<feature>/components/`.
- Reuse `ListHeader` for any "back button + eyebrow + title" header (media list, cast list, gallery, etc.) — don't create per-feature copies.
- Reuse `MediaSummaryRow` / `MediaList` for any paginated list of movies/TV.

#### Before creating a new component

1. **Search first.** Check `src/shared/ui/` and the relevant `features/<feature>/components/` for an existing component that covers the same visual or behavioral need.
2. **Adapt, don't duplicate.** If a similar component exists, extend it via props or minor refactoring instead of creating a parallel copy.
3. **Create only when justified.** A new component is warranted only when the use case has meaningfully different behavior or structure that would make adapting the existing one a worse abstraction. In that case, create the new component following the architecture rules (shared vs. feature-internal placement, one-component-per-file, etc.).
4. **Communicate the decision.** Whether you reuse, adapt, or create, state which choice you made and why before writing code.

#### Styling — always use the theme tokens

- All colors, spacing, radii, font sizes, and other design values must come from `src/shared/theme/` — never use raw literals (e.g. `'#fff'`, `16`, `8`) for visual properties.
- The theme is the single source of truth for the visual language. If a design requirement cannot be satisfied with existing tokens, **stop and report the gap** before introducing a new hard-coded value. Propose the new token name and value so it can be added to `src/shared/theme/tokens.ts` (or the relevant token file) first, then reference it.
- `StyleSheet.create` objects must reference theme values, not literals.
- Inline styles are allowed only for truly dynamic values (e.g. `{ width: progress * 100 + '%' }`) — not for static design values.

### Image & video helpers

`buildImageUrl(path, size)`, `youtubeThumbUrl(key)`, `youtubeWatchUrl(key)` from `@/src/data/api/client`. Always go through these instead of constructing URLs inline.

### Credits normalization

Movie/TV cast often has `character`, while season aggregate credits use `roles[]`. Use `normalizeCast` / `normalizeCrew` from [src/shared/lib/credits.ts](src/shared/lib/credits.ts) so both shapes feed the same `CastCard` props.

## Working conventions

Follow the practices established during the recent refactor:

- Keep logic out of screens — extract to a VM hook.
- Keep files to a single component. If a sub-piece is non-trivial, give it its own file; if it's a one-line wrapper, inline it.
- When you spot two components doing the same thing in different features, consolidate into `src/shared/ui/` rather than duplicating.
- Don't use `useLocalSearchParams` or inline route strings — use the typed helpers.
- Don't call `fetch` directly — use `tmdbClient` / `appClient`.
- Don't add files outside this structure (no `components/`, `hooks/`, `utils/` at the repo root — those were removed deliberately).
- UI strings are in Portuguese (pt-BR). Keep formatters (`formatDate`, `formatRuntime`, etc.) in `src/shared/lib/formatters.ts`.
