import { config } from './config/env';
import { createChildLogger } from './config/logger';
import { initialize } from './init';
import { createRedisConnection } from './connections/redis';
import { createWorker, crawlJobDefinition } from './queues';
import { createCrawlCommand, createBullMqJobProcessor } from './use-case';

const log = createChildLogger('worker');

const main = async (): Promise<void> => {
  const resources = await initialize();

  const workerConnection = createRedisConnection(config.redisUrl);

  const processor = createBullMqJobProcessor(createCrawlCommand({
    pageRepository: resources.pageRepository,
    allowedDomainRepository: resources.allowedDomainRepository,
    visitedUrlRepository: resources.visitedUrlRepository,
    crawlQueue: resources.crawlQueue,
    maxCrawlingDepth: config.maxCrawlingDepth,
  }));

  const worker = createWorker(
    workerConnection,
    crawlJobDefinition,
    processor,
    {
      concurrency: config.workerConcurrency,
      rateLimitMax: config.rateLimitMax,
      rateLimitDurationMs: config.rateLimitDurationMs,
    },
  );

  log.info('BullMQ worker started');

  const shutdown = async (signal: string): Promise<void> => {
    const shutdownLog = createChildLogger('shutdown');
    shutdownLog.info({ signal }, 'starting graceful shutdown');

    shutdownLog.info('closing worker...');
    await worker.close();
    shutdownLog.info('worker closed');

    workerConnection.disconnect();
    shutdownLog.info('worker Redis connection closed');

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
