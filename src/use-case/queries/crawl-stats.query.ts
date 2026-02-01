import type { CrawlStatsResult, QueryProcessor, VisitedUrlRepository, PageRepository } from '../../types';

export interface CrawlStatsQueryDeps {
  readonly visitedUrlRepository: VisitedUrlRepository;
  readonly pageRepository: PageRepository;
}

export const createCrawlStatsQuery = (deps: CrawlStatsQueryDeps): QueryProcessor<void, CrawlStatsResult> => {
  const { visitedUrlRepository, pageRepository } = deps;

  return async (): Promise<CrawlStatsResult> => {
    const [visitedUrls, storedPages] = await Promise.all([
      visitedUrlRepository.count(),
      pageRepository.countPages(),
    ]);

    return {
      visitedUrls,
      storedPages,
    };
  };
};
