import * as yup from 'yup';
import type { JobDefinition } from '../../common/jobs/job-definition';
import { QueueName, JobName } from '../../common/jobs/job-definition';

const crawlJobDataSchema = yup.object({
  url: yup.string().url().required(),
  depth: yup.number().integer().min(0).default(0),
}).required();

/** Type inferred from the crawl job data Yup schema. */
export type CrawlJobData = yup.InferType<typeof crawlJobDataSchema>;

const crawlJobDataSchemaAdapter: JobDefinition<CrawlJobData>['dataSchema'] = {
  validate(value: unknown) {
    try {
      const validated = crawlJobDataSchema.validateSync(value);
      return { value: validated as CrawlJobData };
    } catch (err) {
      return { error: err };
    }
  },
};

export const crawlJobDefinition: JobDefinition<CrawlJobData> = {
  queueName: QueueName.Crawl,
  jobName: JobName.Crawl,
  dataSchema: crawlJobDataSchemaAdapter,
  jobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
  },
};
