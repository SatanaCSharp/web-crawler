import type { JobsOptions } from 'bullmq';

/** Queue and job names for BullMQ. Use these in job definitions so names stay in sync. */
export enum QueueName {
  Crawl = 'crawl-jobs',
}

/** Job name passed to queue.add(); one per job type. */
export enum JobName {
  Crawl = 'crawl',
}

/** Minimal schema shape for validating job data (e.g. Yup object schema). */
export interface JobDataSchema<TData> {
  validate(
    value: unknown,
    options?: unknown,
  ): { value: TData; error?: undefined } | { error: unknown; value?: unknown };
}

/**
 * Generic job definition: queue name, job name, data validation schema, and optional default job options.
 * Used by both queue (enqueue) and worker creation so they stay in sync.
 */
export interface JobDefinition<TData> {
  readonly queueName: QueueName;
  readonly jobName: JobName;
  readonly dataSchema: JobDataSchema<TData>;
  readonly jobOptions?: JobsOptions;
}
