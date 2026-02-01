import { config } from './config/env';
import { createChildLogger } from './config/logger';
import { initialize } from './init';
import { createRouter } from './routes';
import { createApp } from './server';
import { createEnqueueCrawlCommand } from './use-case/commands/enqueue-crawl.command';
import { createCreateAllowedDomainCommand } from './use-case/commands/create-allowed-domain.command';
import { createCrawlStatsQuery } from './use-case/queries/crawl-stats.query';
import type { Server } from 'node:http';

const log = createChildLogger('api');

const main = async (): Promise<void> => {
  const resources = await initialize();

  const enqueueCrawlCommand = createEnqueueCrawlCommand({
    crawlQueue: resources.crawlQueue,
  });

  const crawlStatsQuery = createCrawlStatsQuery({
    visitedUrlRepository: resources.visitedUrlRepository,
    pageRepository: resources.pageRepository,
  });

   const createAllowedDomainCommand= createCreateAllowedDomainCommand({
    allowedDomainRepository: resources.allowedDomainRepository,
  });

  const router = createRouter({
    enqueueCrawlCommand,
    crawlStatsQuery,
    createAllowedDomainCommand
  });

  const app = createApp(router);

  const server: Server = app.listen(config.port, () => {
    log.info({ port: config.port }, 'HTTP server listening');
  });

  const shutdown = async (signal: string): Promise<void> => {
    const shutdownLog = createChildLogger('shutdown');
    shutdownLog.info({ signal }, 'starting graceful shutdown');

    server.close(() => {
      shutdownLog.info('HTTP server closed');
    });

    await resources.teardown();
    shutdownLog.info('graceful shutdown complete');
    process.exit(0);
  };

  process.on('SIGTERM', () => { void shutdown('SIGTERM'); });
  process.on('SIGINT', () => { void shutdown('SIGINT'); });
};

main().catch((err: unknown) => {
  const fatalLog = createChildLogger('fatal');
  fatalLog.fatal({ err }, 'unhandled error');
  process.exit(1);
});
