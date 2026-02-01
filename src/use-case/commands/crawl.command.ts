import type { CrawlerDeps, CommandProcessor } from '../../types';
import type { CrawlJobData } from '../../queues/definitions/crawl.job-definition';
import { fetchPage } from '../../services/page-fetcher.service';
import { normalizeUrl, isAllowedDomain, resolveUrl } from '../../services/url-normalizer.service';
import { parseHtml } from '../../services/html-parser.service';
import { createChildLogger } from '../../config/logger';
import {assert, assertDefined} from '../../utils/asserts';
import { ApplicationError } from '../../utils/errors';

const log = createChildLogger('crawler');

const extractHostname = (url: string): string => new URL(url).hostname;

export const createCrawlCommand = (deps: CrawlerDeps): CommandProcessor<CrawlJobData> => {
  const { pageRepository, allowedDomainRepository, visitedUrlRepository, crawlQueue, maxCrawlingDepth } = deps;

  return async (payload: CrawlJobData): Promise<void> => {
    const { url, depth = 0 } = payload;

    if (depth > maxCrawlingDepth) {
      log.info({ url, depth, maxCrawlingDepth }, 'skipping: depth exceeds max');
      return;
    }
    const normalized = normalizeUrl(url);
    const hostname = extractHostname(normalized);

    const allowedDomain = await allowedDomainRepository.findByDomain(hostname);

    assertDefined(allowedDomain, new ApplicationError(`Domain "${hostname}" is not in allowed domains`))

    log.info({ url: normalized, allowedDomain }, 'processing');

    assert(
      isAllowedDomain(normalized, allowedDomain),
      `Job URL "${normalized}" does not belong to allowed domain "${allowedDomain}"`,
    );

    const { html, finalUrl } = await fetchPage(normalized);
    const { metadata, links } = parseHtml(html, finalUrl);

    await pageRepository.upsert({
      url: normalized,
      metadata,
      crawledAt: new Date(),
      depth,
    });

    log.info({ url: normalized, title: metadata.title }, 'stored page');

    const nextDepth = depth + 1;
    const canEnqueueChildren = nextDepth <= maxCrawlingDepth;

    let enqueued = 0;
    for (const href of links) {
      const resolved = resolveUrl(href, finalUrl);

      if (!resolved) {
        continue;
      }

      if (!isAllowedDomain(resolved, allowedDomain)) {
        continue;
      }

      const normalizedLink = normalizeUrl(resolved);
      const isNew = await visitedUrlRepository.add(normalizedLink);

      if (isNew && canEnqueueChildren) {
        await crawlQueue.enqueue({ url: normalizedLink, depth: nextDepth }, { delay: 1000 });
        enqueued++;
      }

    }

    log.info({ url: normalized, totalLinks: links.length, enqueued }, 'link extraction complete');
  };
};
