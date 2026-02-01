export interface PageMetadata {
  readonly title: string;
  readonly description: string;
  readonly keywords: string;
}

export interface CrawledPage {
  readonly url: string;
  readonly metadata: PageMetadata;
  readonly crawledAt: Date;
  /** Depth at which this page was discovered (0 = seed URL). */
  readonly depth: number;
}
