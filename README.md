# Web Crawler
A crawler at its core downloads URLs, discovers new URLs in the downloaded content, and schedules download of new discovered URLs.

Example:
- Fetch the content of a discovered URL
- Discover any new URLs by extracting them from the fetched content
- Crawl any new URLs
- Seed the crawler with https://ipfabric.io/ as the start URL (first
discovered URL)
- State your assumptions and limitations of your solution. Evaluate the weaknesses of this solution. Suggestions for future improvements of your crawler is a plus. How it might be scaled to run on a large grid of machines.
Please design a solution that can run on multiple nodes, ensures a complete scan (when compared to single node/thread solution). Focus on horizontal scalability.

## Pros of the solution

1. **Well-structured** — clear architecture and organization.
2. **Easy to extend** — business logic can be extended without major refactors.
3. **Horizontally scalable** — can scale out by adding more workers/instances.
4. **BullMQ-based queues** — no extra queue infrastructure; runs on Redis.
5. **Low coupling, single contract** — queue integration has minimal coupling and one clear connection contract.
6. **Configurable crawl depth** — depth is set in `.env` to avoid spider traps.
7. **Allowed Domains** — crawling is restricted to configured allowed domains.
8. **Retry on 503** — BullMQ retry strategies handle fetching 503 errors.
9. **Throttled scheduling** — jobs are scheduled with a 1-second delay to avoid overloading target sites.
10. **Rate limits** — `RATE_LIMIT_MAX` jobs per `RATE_LIMIT_DURATION_MS`.
11. **Graceful shutdown** — clean shutdown of workers and connections.

## Cons of the solution

1. **No JavaScript execution** — some pages are not parsed if content depends on JS (could be improved).
2. **Manual Allowed Domains** — allowed domains are manually configured; could be improved.
3. **No subdomain matching** — e.g. `docs.example.com` is not allowed when only `example.com` is in allowed domains (could be improved by changing from strict domain match to “domain contained in” in `findByDomain`).
4. **Strict domain handling** — links to other domains are not parsed and produce an error.
5. **No precommit hooks** — no pre commit linting or prettier running scripts
6. **No CI/CD adjusted** — no GitHub actions and adjusted cd flow
7. **No auto testing** — there are no e2e, integration or/and unit-testing
8. **Scalable run** — there is no scalable run now, but it could be fixed, running new instance worker, it could be deployed with k8s with autoscaling mode or use other orchestration mechanisms, like docker in swarm mode

---

## How to run

### 1. Copy environment file

```bash
cp .env.example .env
```

Edit `.env` if needed (e.g. ports, `MAX_CRAWLING_DEPTH`, `RATE_LIMIT_*`).

### 2. Start infrastructure with Docker Compose

Start Redis and MongoDB (and optionally the API, worker, and Bull Board):

```bash
docker-compose up -d redis mongodb
```

To run the full stack (API, worker, Bull Board):

```bash
docker-compose up -d
```

- **API**: http://localhost:3000  
- **Bull Board** (queue UI): http://localhost:4000  

### 3. Run in development

Install dependencies and run the API and worker locally (with `tsx`, no build step):

```bash
npm install
npm run dev:api    # in one terminal — HTTP API
npm run dev:worker # in another terminal — crawl job processor
```

Ensure Redis and MongoDB are up (e.g. via `docker-compose up -d redis mongodb`) and `.env` points to `localhost`.

---

## Project structure

```
src/
├── api.ts                    # API entry: HTTP server, router, graceful shutdown
├── worker.ts                 # Worker entry: BullMQ worker, crawl job processor
├── server.ts                 # Express app (middleware, router)
├── init.ts                   # Shared init: MongoDB, Redis, queues, repositories
├── config/
│   ├── env.ts                # Env config (PORT, REDIS_URL, MAX_CRAWLING_DEPTH, etc.)
│   └── logger.ts             # Pino logger
├── connections/
│   ├── mongo.ts              # MongoDB connection
│   └── redis.ts              # Redis connection
├── domain/
│   ├── models/               # Mongoose models (Page, AllowedDomain)
│   └── repositories/        # Data access (page, visited-url, allowed-domain)
├── queues/
│   ├── definitions/          # Crawl job definition (name, schema, retry options)
│   ├── queue.ts              # BullMQ queue factory
│   └── worker.ts             # BullMQ worker factory
├── routes/                   # Express routes (crawl, allowed-domains, health)
├── presentation/
│   ├── controllers/          # HTTP handlers (crawl, allowed-domain, health)
│   └── validation/           # Request schemas (yup)
├── use-case/
│   ├── commands/             # Enqueue crawl, create allowed domain, crawl job handler
│   └── queries/              # Crawl stats
├── services/
│   ├── page-fetcher.service.ts   # HTTP fetch (axios, retries)
│   ├── html-parser.service.ts   # Cheerio: extract title, links
│   └── url-normalizer.service.ts # Normalize URL, resolve relative, allowed-domain check
├── middleware/               # validate, async-handler, error-handler, request-logger
├── common/                   # Job definition types, BullMQ processor adapter
├── types/                    # API/domain types, contracts
└── utils/                    # Assertions, errors, predicates
```

---

## Endpoints

| Method | Path               | Description |
|--------|--------------------|-------------|
| `POST` | `/crawl`           | Enqueue a crawl job. Body: `{ "url": "https://example.com" }`. Returns `202` with `jobId`, `url`, `message`. |
| `GET`  | `/stats`           | Crawl statistics: `visitedUrls` (count of URLs seen), `storedPages` (count of pages stored). |
| `POST` | `/allowed-domains` | Add an allowed domain. Body: `{ "domain": "example.com" }`. Crawling is only allowed for URLs whose host matches an allowed domain. |
| `GET`  | `/health`          | Health check. |

Base URL when running locally: `http://localhost:3000`.

---

## Business logic (how it works)

1. **Allowed domains**  
   Before crawling a URL, its host must be in the **allowed domains** list. Add domains via `POST /allowed-domains`. If the host is not allowed, the job fails.

2. **Enqueueing a crawl**  
   `POST /crawl` with a `url` creates a BullMQ job with `depth: 0` and returns immediately (202). The job is processed by a **worker** (separate process).

3. **Processing a crawl job (worker)**  
   For each job the worker:
   - Checks `depth` does not exceed `MAX_CRAWLING_DEPTH` (from `.env`); if it does, the job is skipped.
   - Normalizes the URL and ensures its host is in allowed domains.
   - Fetches the page (HTTP GET; retries on 503 via BullMQ and axios-retry).
   - Parses HTML with Cheerio: extracts title and all links.
   - Upserts the page into MongoDB (url, metadata, depth, crawledAt).
   - For each link: resolves to absolute URL, checks allowed domain, normalizes, and if the URL was not yet visited and `depth + 1 <= MAX_CRAWLING_DEPTH`, enqueues a new job with a **1 second delay** (to avoid overloading the target site).
   - Marks the URL as visited (Redis/store) so the same URL is not enqueued again.

4. **Rate limiting and concurrency**  
   The worker runs with a limited concurrency (`WORKER_CONCURRENCY`) and optional BullMQ rate limit: at most `RATE_LIMIT_MAX` jobs per `RATE_LIMIT_DURATION_MS`. This protects the target site and the crawler.

5. **Stats**  
   `GET /stats` returns the total number of visited URLs and stored pages from the repositories (MongoDB / Redis).

6. **Flow summary**  
   User adds allowed domains → user or system calls `POST /crawl` with a seed URL → worker fetches the page, stores it, discovers links, and enqueues allowed links with depth + 1 and 1s delay → other workers (or the same) process those jobs until depth limit or no new links. No JavaScript is executed; only static HTML is parsed.

---

## Job scheduling, definitions, and processing

### How job scheduling works

- **BullMQ** is used for queues; Redis is the backing store. No separate queue server is required.
- Each **queue** is identified by a **queue name** (e.g. `crawl-jobs`). Multiple **job types** can live in one queue; in this project there is one job type per queue.
- When you **add a job**, you pass a **job name** (e.g. `crawl`), **job data** (validated by a schema), and optional **job options** (e.g. `delay`, `attempts`, `backoff`). BullMQ stores the job in Redis; a **worker** process picks it up and runs a **processor** function.
- **Scheduling** is controlled by **job options** when enqueueing:
  - **`delay`** (ms) — job becomes processable after that time (e.g. crawl uses `delay: 1000` to space out requests).
  - **`attempts`** and **`backoff`** — retries on failure (e.g. crawl uses 3 attempts with exponential backoff for 503).
- The **worker** applies **concurrency** (how many jobs run at once) and an optional **rate limiter** (`max` jobs per `duration` ms) so the target system is not overloaded.

### Business logic: job definition and processing

1. **Job definition** (`JobDefinition<TData>`) — single source of truth for a job type:
   - **`queueName`** — BullMQ queue name (from `QueueName` enum).
   - **`jobName`** — name passed to `queue.add()` (from `JobName` enum).
   - **`dataSchema`** — validates job payload (e.g. Yup schema + adapter returning `{ value }` or `{ error }`).
   - **`jobOptions`** — default BullMQ options (attempts, backoff, etc.).

2. **Queue** (`createQueue(connection, jobDefinition)`) — used to enqueue jobs:
   - **`enqueue(data, jobOptions?)`** — validates `data` with the definition’s schema, then `queue.add(jobName, data, { ...defaultJobOptions, ...jobOptions })`. Returns job ID. Optional overrides (e.g. `delay`) can be passed per call.

3. **Processor** — the function that runs for each job. It receives the full BullMQ **Job** (with `job.data`, `job.id`, etc.). This project uses a **payload-only** command: a **`CommandProcessor<TPayload>`** is `(payload: TPayload) => Promise<void>`. **`createBullMqJobProcessor(command)`** wraps it and passes `job.data` to `command`, so the command stays unaware of BullMQ.

4. **Worker** (`createWorker(connection, jobDefinition, processor, options)`) — BullMQ **Worker** that:
   - Listens to the queue named in `jobDefinition`.
   - Runs `processor(job)` for each job, with **concurrency** and **rate limiter** from `options`.
   - Emits `completed` / `failed` for logging.

So: **definition** describes the job type and validation; **queue** enqueues validated jobs (with optional scheduling); **processor** is the business logic (payload → side effects); **worker** runs the processor in one or more processes.

### Example: adding a new job type (e.g. “Notify”)

Follow these steps to add a new job worker, job definition, and enqueue calls.

**Step 1 — Extend queue and job names**  
In `src/common/jobs/job-definition.ts`, add:

```ts
export enum QueueName {
  Crawl = 'crawl-jobs',
  Notify = 'notify-jobs',   // new
}

export enum JobName {
  Crawl = 'crawl',
  Notify = 'notify',       // new
}
```

**Step 2 — Create the job definition**  
New file `src/queues/definitions/notify.job-definition.ts`:

```ts
import * as yup from 'yup';
import type { JobDefinition } from '../../common/jobs/job-definition';
import { QueueName, JobName } from '../../common/jobs/job-definition';

const notifyJobDataSchema = yup.object({
  userId: yup.string().required(),
  message: yup.string().required(),
}).required();

export type NotifyJobData = yup.InferType<typeof notifyJobDataSchema>;

const dataSchemaAdapter: JobDefinition<NotifyJobData>['dataSchema'] = {
  validate(value: unknown) {
    try {
      const validated = notifyJobDataSchema.validateSync(value);
      return { value: validated as NotifyJobData };
    } catch (err) {
      return { error: err };
    }
  },
};

export const notifyJobDefinition: JobDefinition<NotifyJobData> = {
  queueName: QueueName.Notify,
  jobName: JobName.Notify,
  dataSchema: dataSchemaAdapter,
  jobOptions: {
    attempts: 2,
    backoff: { type: 'exponential', delay: 1000 },
  },
};
```

**Step 3 — Create the command (business logic)**  
New file `src/use-case/commands/notify.command.ts`:

```ts
import type { CommandProcessor } from '../../types';
import type { NotifyJobData } from '../../queues/definitions/notify.job-definition';

export const createNotifyCommand = (): CommandProcessor<NotifyJobData> => {
  return async (payload) => {
    const { userId, message } = payload;
    // e.g. send email, push notification, etc.
    console.log(`Notify ${userId}: ${message}`);
  };
};
```

**Step 4 — Register queue and expose it**  
In `src/init.ts`: create the queue with the same Redis connection and add it to returned resources (and to `teardown` if you want to close it on shutdown). In `src/queues/index.ts`, export `notifyJobDefinition` and `NotifyJobData`.

**Step 5 — Add job to the queue**  
Where you want to schedule a notify job (e.g. API or another command):

```ts
// Enqueue immediately
const jobId = await notifyQueue.enqueue({ userId: 'u1', message: 'Hello' });

// Enqueue with delay (e.g. 5 seconds)
const jobId = await notifyQueue.enqueue(
  { userId: 'u1', message: 'Reminder' },
  { delay: 5000 },
);
```

**Step 6 — Run a worker for the new queue**  
Create a worker entry (e.g. `src/worker-notify.ts`) or reuse an existing one:

```ts
import { createRedisConnection } from './connections/redis';
import { createWorker } from './queues/worker';
import { notifyJobDefinition } from './queues/definitions/notify.job-definition';
import { createBullMqJobProcessor } from './common/use-case/create-bull-mq-job-processor';
import { createNotifyCommand } from './use-case/commands/notify.command';

const connection = createRedisConnection(config.redisUrl);
const processor = createBullMqJobProcessor(createNotifyCommand());
const worker = createWorker(connection, notifyJobDefinition, processor, {
  concurrency: 5,
  rateLimitMax: 10,
  rateLimitDurationMs: 1000,
});
```

Summary: **job definition** = queue name + job name + schema + default options; **queue** = enqueue validated data + optional scheduling; **command** = `(payload) => Promise<void>`; **worker** = BullMQ worker using `createBullMqJobProcessor(command)` so the command only sees the payload.
