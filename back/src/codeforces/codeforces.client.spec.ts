import axios from 'axios';
import {
  CodeforcesClient,
  CodeforcesRequestError,
  CodeforcesUnavailableError,
} from './codeforces.client';

jest.mock('axios');
const get = jest.mocked(axios.get);
const ok = (result: unknown) => ({ data: { status: 'OK', result } });
const failure = (status: number, comment?: string) =>
  Object.assign(new Error(`HTTP ${status}`), {
    response: { status, data: { comment } },
  });

function createClient(intervalMs = 1) {
  process.env.CODEFORCES_MIN_INTERVAL_MS = String(intervalMs);
  const client = new CodeforcesClient();
  delete process.env.CODEFORCES_MIN_INTERVAL_MS;
  jest.spyOn(client['logger'], 'warn').mockImplementation();
  return client;
}

describe('CodeforcesClient', () => {
  beforeEach(() => get.mockReset());

  it('spaces out simultaneous requests', async () => {
    const times: number[] = [];
    get.mockImplementation(() => {
      times.push(Date.now());
      return Promise.resolve(ok([]));
    });
    const client = createClient(60);
    await Promise.all([1, 2, 3].map((n) => client.getSubmissions('u', n, 1)));
    // Timers may fire a few milliseconds early
    expect(times[1] - times[0]).toBeGreaterThanOrEqual(50);
    expect(times[2] - times[1]).toBeGreaterThanOrEqual(50);
  });

  it('caches users, whatever the case, and shares requests in flight', async () => {
    get.mockResolvedValue(ok([{ handle: 'Tourist', rating: 3800 }]));
    const client = createClient();
    const [a, b] = await Promise.all([
      client.getUser('tourist'),
      client.getUser('Tourist'),
    ]);
    expect(a).toEqual(b);
    await client.getUser('TOURIST');
    expect(get).toHaveBeenCalledTimes(1);
  });

  it('retries outages and rate limits', async () => {
    get
      .mockRejectedValueOnce(failure(503))
      .mockRejectedValueOnce(failure(400, 'Call limit exceeded'))
      .mockResolvedValueOnce(ok([]));
    await expect(createClient().getSubmissions('u', 1, 1)).resolves.toEqual([]);
    expect(get).toHaveBeenCalledTimes(3);
  });

  it('gives up after four attempts', async () => {
    get.mockRejectedValue(failure(503));
    await expect(createClient().getProblems()).rejects.toThrow(
      CodeforcesUnavailableError,
    );
    expect(get).toHaveBeenCalledTimes(4);
  });

  it('does not retry an unknown handle, nor cache the failure', async () => {
    get.mockRejectedValueOnce(failure(400, 'User with handle x not found'));
    const client = createClient();
    await expect(client.getUser('x')).rejects.toThrow(CodeforcesRequestError);
    expect(get).toHaveBeenCalledTimes(1);
    get.mockResolvedValueOnce(ok([{ handle: 'x' }]));
    await expect(client.getUser('x')).resolves.toEqual({ handle: 'x' });
  });
});
