import * as yup from 'yup';
import { SystemError } from '../utils/errors';

interface AppConfig {
  readonly port: number;
  readonly redisUrl: string;
  readonly mongodbUri: string;
  readonly rateLimitMax: number;
  readonly rateLimitDurationMs: number;
  readonly workerConcurrency: number;
  readonly maxCrawlingDepth: number;
}

const schema = yup.object<AppConfig>({
  port: yup.number().integer().min(1).max(65535).default(3000),
  redisUrl: yup.string().required(),
  mongodbUri: yup.string().required(),
  rateLimitMax: yup.number().integer().min(1).default(5),
  rateLimitDurationMs: yup.number().integer().min(100).default(1000),
  workerConcurrency: yup.number().integer().min(1).default(3),
  maxCrawlingDepth: yup.number().integer().min(0).default(5),
}).required();

const rawConfig = {
  port: process.env.PORT,
  redisUrl: process.env.REDIS_URL,
  mongodbUri: process.env.MONGODB_URI,
  rateLimitMax: process.env.RATE_LIMIT_MAX,
  rateLimitDurationMs: process.env.RATE_LIMIT_DURATION_MS,
  workerConcurrency: process.env.WORKER_CONCURRENCY,
  maxCrawlingDepth: process.env.MAX_CRAWLING_DEPTH,
};

let configValue: AppConfig;
try {
  configValue = schema.validateSync(rawConfig, { abortEarly: false, stripUnknown: true }) as AppConfig;
} catch (err) {
  const message = err instanceof yup.ValidationError ? JSON.stringify(err.errors) : String(err);
  throw new SystemError(`Config validation error: ${message}`);
}

export const config: AppConfig = Object.freeze(configValue);
