import { Injectable, Logger } from '@nestjs/common';
import axios, { AxiosError } from 'axios';

export interface CfProblem {
  contestId?: number;
  index: string;
  name: string;
  rating?: number;
  tags: string[];
}

export interface CfSubmission {
  id: number;
  creationTimeSeconds: number;
  verdict?: string;
  problem: CfProblem;
}

export interface CfUser {
  handle: string;
  rating?: number;
}

/** Codeforces answered, and the request itself was wrong (e.g. unknown handle). */
export class CodeforcesRequestError extends Error {}
/** Codeforces could not be reached, or kept failing after every retry. */
export class CodeforcesUnavailableError extends Error {}

const USER_CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_CACHE_ENTRIES = 1000;
const MAX_ATTEMPTS = 4;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * The only place that talks to Codeforces. Requests share one queue because
 * the API allows one call every two seconds per IP address.
 */
@Injectable()
export class CodeforcesClient {
  private readonly logger = new Logger(CodeforcesClient.name);
  private readonly baseUrl =
    process.env.CODEFORCES_API_URL ?? 'https://codeforces.com/api';
  private readonly minIntervalMs = Number(
    process.env.CODEFORCES_MIN_INTERVAL_MS ?? 2000,
  );

  private queue: Promise<unknown> = Promise.resolve();
  private lastRequestAt = 0;
  private readonly userCache = new Map<
    string,
    { expiresAt: number; value: Promise<CfUser> }
  >();

  getProblems(): Promise<CfProblem[]> {
    return this.request<{ problems: CfProblem[] }>(
      'problemset.problems',
      {},
    ).then((result) => result.problems);
  }

  /** Newest submissions first. `from` is 1-based. */
  getSubmissions(
    handle: string,
    from: number,
    count: number,
  ): Promise<CfSubmission[]> {
    return this.request<CfSubmission[]>('user.status', { handle, from, count });
  }

  getUser(handle: string): Promise<CfUser> {
    const key = handle.toLowerCase();
    const cached = this.userCache.get(key);
    if (cached && cached.expiresAt > Date.now()) return cached.value;

    // Caching the promise means simultaneous callers share one request.
    const value = this.request<CfUser[]>('user.info', { handles: handle }).then(
      (users) => users[0],
    );
    if (this.userCache.size >= MAX_CACHE_ENTRIES) {
      const oldest = this.userCache.keys().next().value;
      if (oldest !== undefined) this.userCache.delete(oldest);
    }
    this.userCache.set(key, {
      expiresAt: Date.now() + USER_CACHE_TTL_MS,
      value,
    });
    value.catch(() => this.userCache.delete(key));
    return value;
  }

  private async request<T>(
    method: string,
    params: Record<string, string | number>,
  ): Promise<T> {
    for (let attempt = 1; ; attempt++) {
      try {
        return await this.enqueue(() => this.send<T>(method, params));
      } catch (error) {
        if (error instanceof CodeforcesRequestError) throw error;
        if (attempt === MAX_ATTEMPTS) {
          throw new CodeforcesUnavailableError(
            `Codeforces ${method} failed after ${attempt} attempts: ${error.message}`,
          );
        }
        this.logger.warn(
          `Codeforces ${method} attempt ${attempt} failed: ${error.message}`,
        );
        await sleep(this.minIntervalMs * 2 ** (attempt - 1));
      }
    }
  }

  private enqueue<T>(task: () => Promise<T>): Promise<T> {
    const run = this.queue.then(async () => {
      const wait = this.lastRequestAt + this.minIntervalMs - Date.now();
      if (wait > 0) await sleep(wait);
      this.lastRequestAt = Date.now();
      return task();
    });
    this.queue = run.catch(() => undefined);
    return run;
  }

  private async send<T>(
    method: string,
    params: Record<string, string | number>,
  ): Promise<T> {
    try {
      const { data } = await axios.get(`${this.baseUrl}/${method}`, {
        params,
        timeout: 30_000,
      });
      if (data?.status !== 'OK') {
        throw new Error(data?.comment ?? 'Unexpected response');
      }
      return data.result;
    } catch (error) {
      const response = (error as AxiosError<{ comment?: string }>).response;
      const comment = response?.data?.comment ?? '';
      const rateLimited =
        response?.status === 429 || /limit exceeded/i.test(comment);
      if (
        response &&
        response.status >= 400 &&
        response.status < 500 &&
        comment &&
        !rateLimited
      ) {
        throw new CodeforcesRequestError(comment);
      }
      throw error;
    }
  }
}
