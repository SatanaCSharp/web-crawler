import type { CrawledPage } from '../../types';
import { PageModel } from '../models/page.model';

export const upsert = async (page: CrawledPage): Promise<void> => {
  await PageModel.findOneAndUpdate(
    { url: page.url },
    {
      url: page.url,
      metadata: page.metadata,
      crawledAt: page.crawledAt,
      depth: page.depth,
    },
    { upsert: true },
  );
};

export const countPages = async (): Promise<number> => {
  return PageModel.countDocuments();
};
