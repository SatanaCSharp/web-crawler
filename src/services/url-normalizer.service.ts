import { assert } from '../utils/asserts';

const TRACKING_PARAMS = new Set([
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'fbclid',
  'gclid',
  'ref',
  'source',
]);

export const normalizeUrl = (rawUrl: string): string => {
  const url = new URL(rawUrl);

  url.protocol = 'https:';
  url.hash = '';

  const urlParams: [string, string][] = [...url.searchParams.entries()];

  const sortedParams = new URLSearchParams(
      urlParams
      .filter(([key]) => !TRACKING_PARAMS.has(key))
      .sort(([a], [b]) => a.localeCompare(b)),
  );

  url.search = sortedParams.toString() ? `?${sortedParams.toString()}` : '';
  url.pathname = url.pathname.replace(/\/+$/, '') || '/';

  return url.toString();
};

export const isAllowedDomain = (url: string, allowedDomain: string): boolean => {
  const { hostname } = new URL(url);
  assert(hostname.length > 0, `URL "${url}" has an empty hostname`);
  return hostname === allowedDomain || hostname.endsWith(`.${allowedDomain}`);
};

export const resolveUrl = (href: string, baseUrl: string): string | null => {
  try {
    const resolved = new URL(href, baseUrl);
    if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') {
      return null;
    }
    return resolved.toString();
  } catch {
    return null;
  }
};
