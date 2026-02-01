import type { PageMetadata } from './page';

export interface ParseResult {
  readonly metadata: PageMetadata;
  readonly links: readonly string[];
}

export interface FetchResult {
  readonly html: string;
  readonly finalUrl: string;
}
