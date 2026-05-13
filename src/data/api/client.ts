const BASE_URL = (
  process.env.EXPO_PUBLIC_API_URL && process.env.EXPO_PUBLIC_API_URL.trim().length > 0
    ? process.env.EXPO_PUBLIC_API_URL
    : 'https://api.themoviedb.org/3/'
).trim();

const API_KEY = (process.env.EXPO_PUBLIC_API_KEY ?? '').trim();

const IMAGE_BASE = (
  process.env.EXPO_PUBLIC_IMAGE_BASE_URL &&
  process.env.EXPO_PUBLIC_IMAGE_BASE_URL.trim().length > 0
    ? process.env.EXPO_PUBLIC_IMAGE_BASE_URL
    : 'https://image.tmdb.org/t/p/'
).trim();

if (__DEV__) {
  console.log('[TMDB] base:', BASE_URL, '· key length:', API_KEY.length);
  if (!API_KEY) {
    console.warn('[TMDB] EXPO_PUBLIC_API_KEY vazia. Verifique .env e rode `npx expo start --clear`.');
  }
}

export class TMDBApiError extends Error {
  status?: number;
  code?: string;
  constructor(message: string, status?: number, code?: string) {
    super(message);
    this.name = 'TMDBApiError';
    this.status = status;
    this.code = code;
  }
}

type ParamPrimitive = string | number | boolean | null | undefined;
export type RequestParams = Record<string, ParamPrimitive>;

export interface RequestOptions {
  params?: RequestParams;
  signal?: AbortSignal;
}

const encode = (v: string) => encodeURIComponent(v);

function buildUrl(path: string, params?: RequestParams): string {
  const base = BASE_URL.endsWith('/') ? BASE_URL : `${BASE_URL}/`;
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;

  const query: string[] = [
    `api_key=${encode(API_KEY)}`,
    `language=${encode('pt-BR')}`,
  ];

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null) continue;
      query.push(`${encode(key)}=${encode(String(value))}`);
    }
  }
  return `${base}${cleanPath}?${query.join('&')}`;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const url = buildUrl(path, options.params);
  let response: Response;
  try {
    response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: options.signal,
    });
  } catch (err: any) {
    const message = err?.message ?? err?.toString?.() ?? 'Falha de rede ao consultar o TMDB.';
    if (__DEV__) {
      console.warn('[TMDB] fetch falhou ::', path);
      console.warn('       url:', url);
      console.warn('       erro:', message);
    }
    throw new TMDBApiError(message, undefined, 'NETWORK');
  }

  if (!response.ok) {
    let message = `HTTP ${response.status}`;
    try {
      const data = await response.json();
      if (data?.status_message) message = data.status_message;
    } catch {}
    if (__DEV__) console.warn('[TMDB]', response.status, path, '→', message);
    throw new TMDBApiError(message, response.status);
  }

  return (await response.json()) as T;
}

export const tmdbClient = {
  get: <T>(path: string, options: RequestOptions = {}) => request<T>(path, options),
};

export type ImageSize = 'w92' | 'w154' | 'w185' | 'w300' | 'w342' | 'w500' | 'w780' | 'original';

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
