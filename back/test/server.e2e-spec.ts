import { ChildProcess, spawn } from 'child_process';
import { once } from 'events';
import { startDatabase } from './support/database';
import { startFakeCodeforces } from './support/fake-codeforces';

/**
 * Runs the real entry point as its own process. Inside Jest, an error thrown
 * after a response was sent goes unnoticed; here it kills the server.
 */
describe('Server process (e2e)', () => {
  let database: Awaited<ReturnType<typeof startDatabase>>;
  let codeforces: Awaited<ReturnType<typeof startFakeCodeforces>>;
  let server: ChildProcess;
  let url: string;
  let log = '';

  beforeAll(async () => {
    [database, codeforces] = await Promise.all([
      startDatabase(),
      startFakeCodeforces(),
    ]);
    codeforces.state.users.sam = {
      rating: 1500,
      submissions: [{ id: 1, contestId: 1, index: 'A', verdict: 'OK' }],
    };
    const port = 20000 + Math.floor(Math.random() * 20000);
    url = `http://127.0.0.1:${port}`;
    server = spawn(
      process.execPath,
      ['-r', 'ts-node/register/transpile-only', 'src/main.ts'],
      {
        env: {
          ...process.env,
          PORT: String(port),
          JWT_SECRET: 'e2e-secret-that-is-longer-than-32-characters',
          BACKGROUND_JOBS: 'off',
          CODEFORCES_API_URL: codeforces.url,
          CODEFORCES_MIN_INTERVAL_MS: '1',
        },
      },
    );
    server.stdout!.on('data', (data) => (log += data));
    server.stderr!.on('data', (data) => (log += data));
    while (!log.includes('successfully started')) {
      if (server.exitCode !== null) throw new Error(`Server exited:\n${log}`);
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  });

  afterAll(async () => {
    if (server?.exitCode === null) {
      server.kill();
      await once(server, 'exit');
    }
    await Promise.all([database?.stop(), codeforces?.stop()]);
  });

  it('survives a full session without logging an error', async () => {
    const send = (method: string, path: string, body?: object, cookie = '') =>
      fetch(url + path, {
        method,
        headers: { 'Content-Type': 'application/json', Cookie: cookie },
        body: body && JSON.stringify(body),
      });
    const password = 'Str0ng!Passw0rd';

    const user = {
      username: 'sam',
      email: 'sam@example.com',
      codeforcesHandle: 'sam',
    };
    expect(
      (await send('POST', '/auth/register', { ...user, password })).status,
    ).toBe(201);
    const login = await send('POST', '/auth/login', {
      username: 'sam',
      password,
    });
    expect(login.status).toBe(200);
    expect(await login.json()).toEqual({
      message: 'Logged in successfully',
      token: expect.any(String),
    });
    const setCookie = login.headers.get('set-cookie')!;
    expect(setCookie).toContain('HttpOnly');
    const cookie = setCookie.split(';')[0];

    const calls = [
      ['POST', '/progress/sync-codeforces', 201],
      ['GET', '/progress/summary', 200],
      ['GET', '/roadmap', 200],
      ['GET', '/recommendation', 200],
      ['GET', '/leaderboard', 200],
      ['POST', '/auth/logout', 200],
    ] as const;
    for (const [method, path, status] of calls) {
      const response = await send(method, path, undefined, cookie);
      expect([path, response.status]).toEqual([path, status]);
    }
    expect(server.exitCode).toBeNull();
    expect(log).not.toContain('ERROR');
  });
});
