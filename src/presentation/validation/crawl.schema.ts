import * as yup from 'yup';
import type { CrawlRequest } from '../../types';

export const crawlBodySchema = yup.object<CrawlRequest>({
  url: yup.string().url().required(),
}).required();
