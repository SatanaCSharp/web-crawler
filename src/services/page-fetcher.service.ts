import axios from 'axios';
import axiosRetry from 'axios-retry';
import { assert } from '../utils/asserts';
import { ApplicationError } from '../utils/errors';

const httpClient = axios.create({
  timeout: 15_000,
  headers: { 'User-Agent': 'DistributedWebCrawler/1.0' },
  maxRedirects: 5,
});

axiosRetry(httpClient, {
  retries: 3,
  retryDelay: (...args: Parameters<typeof axiosRetry.exponentialDelay>) =>
    axiosRetry.exponentialDelay(...args),
  retryCondition: (error) =>
    axiosRetry.isNetworkOrIdempotentRequestError(error) ||
    error.response?.status === 429,
});

export const fetchPage = async (url: string): Promise<{ readonly html: string; readonly finalUrl: string }> => {
  const response = await httpClient.get<string>(url, { responseType: 'text' });
  const contentType = String(response.headers['content-type'] ?? '');
  assert(contentType.includes('text/html'), new ApplicationError(`Non-HTML content type: ${contentType}`) );

  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access -- axios request.res.responseUrl is untyped
  const finalUrl = (response.request?.res?.responseUrl as string | undefined) ?? url;
  return Object.freeze({
    html: response.data,
    finalUrl,
  });
};
