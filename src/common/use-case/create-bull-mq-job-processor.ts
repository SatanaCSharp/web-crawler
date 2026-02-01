import type { Job } from 'bullmq';
import type { CommandProcessor } from '../../types';

/**
 * Wraps a payload-only command processor into a BullMQ job processor.
 * Extracts job.data and passes it to the command. Generic and reusable for any job payload type.
 */
export const createBullMqJobProcessor = <TPayload>(
  command: CommandProcessor<TPayload>,
): ((job: Job<TPayload>) => Promise<void>) => {
  return async (job: Job<TPayload>): Promise<void> => {
    await command(job.data);
  };
};
