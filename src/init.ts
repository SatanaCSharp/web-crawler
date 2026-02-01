import type { Redis } from 'ioredis';
import { config } from './config/env';
import { createChildLogger } from './config/logger';
import { createRedisConnection } from './connections/redis';
import { connectMongo } from './connections/mongo';
import { createQueue, crawlJobDefinition } from './queues';
import * as pageRepository from './domain/repositories/page.repository';
import * as allowedDomainRepository from './domain/repositories/allowed-domain.repository';
import { createVisitedUrlRepository } from './domain/repositories/visited-url.repository';
import type { CrawlQueue, PageRepository, AllowedDomainRepository, VisitedUrlRepository } from './types';

const log = createChildLogger('init');

export interface AppResources {
  readonly pageRepository: PageRepository;
  readonly allowedDomainRepository: AllowedDomainRepository;
  readonly visitedUrlRepository: VisitedUrlRepository;
  readonly crawlQueue: CrawlQueue;
  readonly queueConnection: Redis;
  readonly teardown: () => Promise<void>;
}

export const initialize = async (): Promise<AppResources> => {
  log.info('connecting to MongoDB...');
  await connectMongo(config.mongodbUri);
  log.info('MongoDB connected');

  const queueConnection = createRedisConnection(config.redisUrl);
  const storeConnection = createRedisConnection(config.redisUrl);
  log.info('Redis connections created');

  const crawlQueue = createQueue(queueConnection, crawlJobDefinition);
  const visitedUrlRepository = createVisitedUrlRepository(storeConnection);

  const teardown = async (): Promise<void> => {
    const shutdownLog = createChildLogger('shutdown');

    shutdownLog.info('closing queue...');
    await crawlQueue.close();
    shutdownLog.info('queue closed');

    shutdownLog.info('disconnecting Redis...');
    queueConnection.disconnect();
    storeConnection.disconnect();
    shutdownLog.info('Redis disconnected');

    shutdownLog.info('disconnecting MongoDB...');
    const mongoose = await import('mongoose');
    await mongoose.default.disconnect();
    shutdownLog.info('MongoDB disconnected');

    shutdownLog.info('teardown complete');
  };

  return Object.freeze({
    pageRepository,
    allowedDomainRepository,
    visitedUrlRepository,
    crawlQueue,
    queueConnection,
    teardown,
  });
};
