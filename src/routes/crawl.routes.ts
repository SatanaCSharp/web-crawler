import { Router } from 'express';
import { validate } from '../middleware/validate';
import { asyncHandler } from '../middleware/async-handler';
import { crawlBodySchema } from '../presentation/validation/crawl.schema';
import type { createCrawlController } from '../presentation/controllers/crawl.controller';

export const createCrawlRoutes = (
  controller: ReturnType<typeof createCrawlController>,
): Router => {
  const router = Router();

  router.post('/crawl', validate(crawlBodySchema), asyncHandler(controller.enqueue));
  router.get('/stats', asyncHandler(controller.stats));

  return router;
};
