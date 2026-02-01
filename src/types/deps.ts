import type {
  PageRepository,
  AllowedDomainRepository,
  VisitedUrlRepository,
  CrawlQueue,
} from './contracts';
import type {
  CrawlRequest,
  CrawlResponse,
  CrawlStatsResult,
  CreateAllowedDomainRequest,
  CreateAllowedDomainResponse,
} from './api';

export interface CrawlerDeps {
  readonly pageRepository: PageRepository;
  readonly allowedDomainRepository: AllowedDomainRepository;
  readonly visitedUrlRepository: VisitedUrlRepository;
  readonly crawlQueue: CrawlQueue;
  /** Max crawl depth (0 = seed only). Used to avoid spider traps. */
  readonly maxCrawlingDepth: number;
}

export interface ControllerDeps {
  readonly enqueueCrawlCommand: (payload: CrawlRequest) => Promise<CrawlResponse>;
  readonly crawlStatsQuery: () => Promise<CrawlStatsResult>;
  readonly createAllowedDomainCommand: (
    payload: CreateAllowedDomainRequest,
  ) => Promise<CreateAllowedDomainResponse>;
}
