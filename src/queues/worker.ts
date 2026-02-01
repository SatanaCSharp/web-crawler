import { Worker } from 'bullmq';
import type { Job } from 'bullmq';
import type { Redis } from 'ioredis';
import type { JobDefinition } from '../common/jobs/job-definition';
import { createChildLogger } from '../config/logger';

const log = createChildLogger('worker');

export interface WorkerOptions {
  readonly concurrency: number;
  readonly rateLimitMax: number;
  readonly rateLimitDurationMs: number;
}

export const createWorker = <TData>(
  connection: Redis,
  jobDefinition: JobDefinition<TData>,
  processor: (job: Job<TData>) => Promise<void>,
  options: WorkerOptions,
): Worker<TData> => {
  const worker = new Worker<TData>(
    jobDefinition.queueName as string,
    processor,
    {
      connection,
      concurrency: options.concurrency,
      limiter: {
        max: options.rateLimitMax,
        duration: options.rateLimitDurationMs,
      },
    },
  );

  worker.on('completed', (job) => {
    log.info({ jobId: job.id, queueName: jobDefinition.queueName }, 'job completed');
  });

  worker.on('failed', (job, err) => {
    log.error({ jobId: job?.id, queueName: jobDefinition.queueName, err }, 'job failed');
  });

  return worker;
};
