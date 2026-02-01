export interface CrawlRequest {
  readonly url: string;
}

export interface CrawlResponse {
  readonly jobId: string;
  readonly url: string;
  readonly message: string;
}

export interface CrawlStatsResult {
  readonly visitedUrls: number;
  readonly storedPages: number;
}

export interface CreateAllowedDomainRequest {
  readonly domain: string;
}

export interface CreateAllowedDomainResponse {
  readonly domain: string;
}
