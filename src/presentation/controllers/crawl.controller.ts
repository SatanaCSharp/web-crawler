import type { Request, Response } from 'express';
import type { CrawlRequest, CrawlResponse, CrawlStatsResult } from '../../types';

interface CrawlControllerDeps {
  readonly enqueueCrawlCommand: (payload: CrawlRequest) => Promise<CrawlResponse>;
  readonly crawlStatsQuery: () => Promise<CrawlStatsResult>;
}

export const createCrawlController = (deps: CrawlControllerDeps) => {
  const { enqueueCrawlCommand, crawlStatsQuery } = deps;

  const enqueue = async (req: Request, res: Response): Promise<void> => {
    const payload = req.body as CrawlRequest;
    const response = await enqueueCrawlCommand(payload);
    res.status(202).json(response);
  };

  const stats = async (_req: Request, res: Response): Promise<void> => {
    const result = await crawlStatsQuery();
    res.json(result);
  };

  return Object.freeze({ enqueue, stats });
};
