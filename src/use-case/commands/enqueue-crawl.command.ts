import type { CrawlRequest, CrawlResponse, CrawlQueue } from '../../types';

export interface EnqueueCrawlDeps {
  readonly crawlQueue: CrawlQueue;
}

export type EnqueueCrawlCommand = (payload: CrawlRequest) => Promise<CrawlResponse>;

export const createEnqueueCrawlCommand = (deps: EnqueueCrawlDeps): EnqueueCrawlCommand => {
  const { crawlQueue } = deps;

  return async (payload: CrawlRequest): Promise<CrawlResponse> => {
    const { url } = payload;
    const jobId = await crawlQueue.enqueue({ url, depth: 0 });

    return {
      jobId,
      url,
      message: 'Crawl job enqueued',
    };
  };
};
