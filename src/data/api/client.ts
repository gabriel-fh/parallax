import { Dimensions, PixelRatio } from 'react-native';
import axios from 'axios';
import type { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';

// Extend axios config to carry retry state across interceptor re-calls
declare module 'axios' {
  interface InternalAxiosRequestConfig {
    _retryCount?: number;
  }
}

// ─── Environment ──────────────────────────────────────────────────────────────

const TMDB_BASE = (
  process.env.EXPO_PUBLIC_API_URL?.trim() || 'https://api.themoviedb.org/3'
).replace(/\/$/, '');

const TMDB_KEY = (process.env.EXPO_PUBLIC_API_KEY ?? '').trim();

const IMAGE_BASE = (
  process.env.EXPO_PUBLIC_IMAGE_BASE_URL?.trim() || 'https://image.tmdb.org/t/p'
).replace(/\/$/, '');

// EXPO_PUBLIC_APP_API_URL — define when your own backend is ready
const APP_BASE = (process.env.EXPO_PUBLIC_APP_API_URL?.trim() || '').replace(/\/$/, '');

/**
 * `true` quando o backend próprio está configurado via EXPO_PUBLIC_APP_API_URL.
 * A camada de serviços usa isto para escolher entre a implementação local
 * (mock persistido) e a remota (appClient).
 */
export const hasAppApi = APP_BASE.length > 0;

if (__DEV__) {
  const keyStatus = TMDB_KEY.length ? `${TMDB_KEY.length} chars` : 'MISSING ⚠';
  console.log(`[TMDB] base: ${TMDB_BASE} · key: ${keyStatus}`);
  if (!TMDB_KEY)
    console.warn(
      '[TMDB] EXPO_PUBLIC_API_KEY vazia — verifique .env e rode `npx expo start --clear`.',
    );
}

// ─── Error ────────────────────────────────────────────────────────────────────

export class ApiError extends Error {
  readonly status?: number;
  readonly code?: string;
  readonly retries: number;

  constructor(message: string, status?: number, code?: string, retries = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.retries = retries;
  }
}

/** @deprecated — prefer ApiError */
export { ApiError as TMDBApiError };

// ─── Shared retry/error helpers ───────────────────────────────────────────────

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

const MAX_RETRIES = 2;
const RETRYABLE_STATUSES = new Set([429, 500, 502, 503, 504]);

function isRetryable(error: AxiosError): boolean {
  if (!error.response) return true; // network / timeout
  return RETRYABLE_STATUSES.has(error.response.status);
}

function retryDelay(attempt: number, error: AxiosError): number {
  if (error.response?.status === 429) {
    const header = error.response.headers['retry-after'];
    if (header) return (Number(header) || 1) * 1000;
  }
  // exponential backoff: 300ms → 600ms → max 10s
  return Math.min(300 * 2 ** attempt, 10_000);
}

function toApiError(error: AxiosError, retries = 0): ApiError {
  if (!error.response) {
    return new ApiError(error.message || 'Falha de rede.', undefined, 'NETWORK', retries);
  }

  const status = error.response.status;
  const body = error.response.data as Record<string, unknown> | null;
  const message =
    (typeof body?.status_message === 'string' && body.status_message) ||
    (typeof body?.message === 'string' && body.message) ||
    `HTTP ${status}`;

  if (__DEV__)
    console.warn(`[API] ${status} → ${message}${retries ? ` (após ${retries} retries)` : ''}`);

  return new ApiError(message, status, String(status), retries);
}

/**
 * Response error interceptor with exponential-backoff retry.
 * Pass `onNonRetryable` to run a side-effect (e.g. auth sign-out) on
 * non-retryable errors before the promise is rejected.
 */
async function withRetry(
  instance: AxiosInstance,
  error: AxiosError,
  onNonRetryable?: (err: AxiosError) => void,
): Promise<unknown> {
  const config = error.config;

  if (!config || !isRetryable(error)) {
    onNonRetryable?.(error);
    return Promise.reject(toApiError(error));
  }

  config._retryCount = (config._retryCount ?? 0) + 1;

  if (config._retryCount > MAX_RETRIES) {
    return Promise.reject(toApiError(error, config._retryCount));
  }

  const delay = retryDelay(config._retryCount - 1, error);
  if (__DEV__)
    console.log(`[API] retry ${config._retryCount}/${MAX_RETRIES} in ${delay}ms — ${config.url}`);

  await sleep(delay);
  return instance(config);
}

// ─── TMDB client ──────────────────────────────────────────────────────────────

const _tmdb = axios.create({
  baseURL: `${TMDB_BASE}/`,
  timeout: 12_000,
  headers: { Accept: 'application/json' },
});

// Inject api_key + language into every request
_tmdb.interceptors.request.use((config) => {
  config.params = { api_key: TMDB_KEY, language: 'pt-BR', ...config.params };
  return config;
});

// Retry on transient errors, normalize all errors to ApiError
_tmdb.interceptors.response.use(
  undefined,
  (error: AxiosError) => withRetry(_tmdb, error),
);

export type RequestParams = Record<string, string | number | boolean | null | undefined>;

export interface RequestOptions {
  params?: RequestParams;
  signal?: AbortSignal;
}

export const tmdbClient = {
  get: async <T>(path: string, { params, signal }: RequestOptions = {}): Promise<T> => {
    const { data } = await _tmdb.get<T>(path, { params, signal });
    return data;
  },
};

// ─── App client (own backend — configure when ready) ─────────────────────────

type AuthHandlers = {
  /** Returns the current access token, or null if unauthenticated. */
  getAccessToken: () => string | null;
  /** Called when a 401 is received — use to trigger sign-out or token refresh. */
  onAuthError: () => void;
};

let _auth: AuthHandlers | null = null;

/**
 * Wire up Bearer-token injection from your auth store / SecureStore.
 * Call once during app bootstrap (e.g. inside your auth provider).
 *
 * @example
 * configureAppAuth({
 *   getAccessToken: () => useAuthStore.getState().accessToken,
 *   onAuthError: () => useAuthStore.getState().signOut(),
 * });
 */
export function configureAppAuth(handlers: AuthHandlers): void {
  _auth = handlers;
}

const _app = axios.create({
  baseURL: APP_BASE || undefined,
  timeout: 15_000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

// Inject Bearer token on every authenticated request
_app.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = _auth?.getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 (sign-out), retry on 5xx / network, normalize errors
_app.interceptors.response.use(undefined, (error: AxiosError) => {
  const is401 = error.response?.status === 401;
  return withRetry(_app, error, is401 ? () => _auth?.onAuthError() : undefined);
});

/** Pre-configured axios instance for your own backend. */
export const appClient = _app;

// ─── Image / video helpers ────────────────────────────────────────────────────

export type ImageSize =
  | 'w92'
  | 'w154'
  | 'w185'
  | 'w300'
  | 'w342'
  | 'w500'
  | 'w780'
  | 'w1280'
  | 'original';

/**
 * Tamanho de backdrop para heros em largura total, conforme a densidade da
 * tela: em aparelhos modernos (≥ ~780px físicos) o w780 sofre upscale e fica
 * borrado — sobe para w1280.
 */
export const heroBackdropSize: ImageSize =
  Dimensions.get('window').width * PixelRatio.get() > 780 ? 'w1280' : 'w780';

export function buildImageUrl(
  path: string | null | undefined,
  size: ImageSize = 'w500',
): string | null {
  if (!path) return null;
  const base = IMAGE_BASE.endsWith('/') ? IMAGE_BASE : `${IMAGE_BASE}/`;
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${base}${size}${cleanPath}`;
}

export const youtubeThumbUrl = (key: string) =>
  `https://img.youtube.com/vi/${key}/hqdefault.jpg`;

export const youtubeWatchUrl = (key: string) => `https://youtu.be/${key}`;
