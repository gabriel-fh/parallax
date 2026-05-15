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
- `EXPO_PUBLIC_APP_API_URL` — base for your own backend (auth, lists). Wire it via `configureAppAuth(...)` when you add it.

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

### State

- Server state → TanStack Query.
- Client state → Zustand stores in `src/stores/` (e.g. `useBookmark`, `preferences`).
- No Redux, no Context for state.

### Components

- **One component per file.** Files with multiple `function Component(...)` definitions (even unexported ones) get split — see the audit history. Tiny one-line wrappers should be inlined instead of extracted.
- Shared primitives (`Text`, `Pill`, `BackButton`, `Section`, `ListHeader`, `RatingBadge`, ...) live in [src/shared/ui/](src/shared/ui/) and are re-exported via `src/shared/ui/index.ts`.
- Feature-internal components live in `features/<feature>/components/`.
- Reuse `ListHeader` for any "back button + eyebrow + title" header (media list, cast list, gallery, etc.) — don't create per-feature copies.
- Reuse `MediaSummaryRow` / `MediaList` for any paginated list of movies/TV.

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
