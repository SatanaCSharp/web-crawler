import { Router } from 'express';
import type { ControllerDeps } from '../types';
import { createCrawlController } from '../presentation/controllers/crawl.controller';
import { createAllowedDomainController } from '../presentation/controllers/allowed-domain.controller';
import { createHealthController } from '../presentation/controllers/health.controller';
import { createCrawlRoutes } from './crawl.routes';
import { createAllowedDomainRoutes } from './allowed-domain.routes';
import { createHealthRoutes } from './health.routes';

export const createRouter = (deps: ControllerDeps): Router => {
  const router = Router();

  const crawlController = createCrawlController({
    enqueueCrawlCommand: deps.enqueueCrawlCommand,
    crawlStatsQuery: deps.crawlStatsQuery,
  });
  const allowedDomainController = createAllowedDomainController({
    createAllowedDomainCommand: deps.createAllowedDomainCommand,
  });
  const healthController = createHealthController();

  router.use(createCrawlRoutes(crawlController));
  router.use(createAllowedDomainRoutes(allowedDomainController));
  router.use(createHealthRoutes(healthController));

  return router;
};
