import { Queue } from 'bullmq';
import type { Redis } from 'ioredis';
import type { JobDefinition } from '../common/jobs/job-definition';
import type { JobsOptions } from 'bullmq';
import { assertDefined } from '../utils/asserts';
import { SystemError } from '../utils/errors';
import { ApplicationError } from '../utils/errors';

export interface QueueClient<TData> {
  readonly enqueue: (data: TData, jobOptions?: JobsOptions) => Promise<string>;
  readonly close: () => Promise<void>;
}

export const createQueue = <TData>(
  connection: Redis,
  jobDefinition: JobDefinition<TData>,
): QueueClient<TData> => {
  const queue = new Queue<TData>(jobDefinition.queueName as string, { connection });
  const { dataSchema, jobOptions: defaultJobOptions, jobName } = jobDefinition;

  return {
    enqueue: async (data: TData, jobOptions?: JobsOptions): Promise<string> => {
      const result = dataSchema.validate(data, { abortEarly: false, stripUnknown: true });
      if (result.error) {
        const message = result.error instanceof Error ? result.error.message : String(result.error);
        throw new ApplicationError(`Job data validation failed: ${message}`);
      }
      const validatedData = result.value as TData;

      // BullMQ add() has strict generics; job name and data are validated at runtime via jobDefinition
      const job = await queue.add(
        jobName as never,
        validatedData as never,
        { ...defaultJobOptions, ...jobOptions },
      );

      assertDefined(job.id, new SystemError('BullMQ failed to assign a job ID'));

      return job.id;
    },
    close: async (): Promise<void> => {
      await queue.close();
    },
  };
};
