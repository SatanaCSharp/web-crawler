import type { Job, JobsOptions } from 'bullmq';
import type { CrawledPage } from './page';
import type { CrawlJobData } from '../queues/definitions/crawl.job-definition';

export interface PageRepository {
  readonly upsert: (page: CrawledPage) => Promise<void>;
  readonly countPages: () => Promise<number>;
}

export interface AllowedDomainRepository {
  readonly findByDomain: (domain: string) => Promise<string | null>;
  readonly ensure: (domain: string) => Promise<void>;
  readonly upsert: (domain: string) => Promise<void>;
}

export interface VisitedUrlRepository {
  readonly add: (url: string) => Promise<boolean>;
  readonly count: () => Promise<number>;
}

export interface CrawlQueue {
  readonly enqueue: (data: CrawlJobData, jobOptions?: JobsOptions) => Promise<string>;
  readonly close: () => Promise<void>;
}

export type CrawlProcessor = (job: Job<CrawlJobData>) => Promise<void>;
