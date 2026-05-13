import type { ExternalLinkData } from '@/src/shared/ui';
import type { ExternalIds } from '@/src/data/api/types';

export function buildMovieExternalLinks(
  external: ExternalIds | undefined,
  homepage: string | null,
): ExternalLinkData[] {
  if (!external) return [];
  const links: ExternalLinkData[] = [];
  if (external.imdb_id) {
    links.push({ label: 'IMDb', url: `https://www.imdb.com/title/${external.imdb_id}` });
  }
  if (homepage) links.push({ label: 'Site oficial', url: homepage });
  if (external.facebook_id)
    links.push({ label: 'Facebook', url: `https://facebook.com/${external.facebook_id}` });
  if (external.instagram_id)
    links.push({ label: 'Instagram', url: `https://instagram.com/${external.instagram_id}` });
  if (external.twitter_id)
    links.push({ label: 'Twitter', url: `https://twitter.com/${external.twitter_id}` });
  return links;
}

export function buildTvExternalLinks(
  external: ExternalIds | undefined,
  homepage: string | null,
): ExternalLinkData[] {
  return buildMovieExternalLinks(external, homepage);
}

export function buildPersonExternalLinks(
  external: ExternalIds | undefined,
  homepage: string | null,
): ExternalLinkData[] {
  if (!external) return [];
  const links: ExternalLinkData[] = [];
  if (external.imdb_id) {
    links.push({ label: 'IMDb', url: `https://www.imdb.com/name/${external.imdb_id}` });
  }
  if (homepage) links.push({ label: 'Site', url: homepage });
  if (external.instagram_id)
    links.push({ label: 'Instagram', url: `https://instagram.com/${external.instagram_id}` });
  if (external.twitter_id)
    links.push({ label: 'Twitter', url: `https://twitter.com/${external.twitter_id}` });
  if (external.facebook_id)
    links.push({ label: 'Facebook', url: `https://facebook.com/${external.facebook_id}` });
  return links;
}
