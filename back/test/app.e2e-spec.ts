import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as cookieParser from 'cookie-parser';
import * as request from 'supertest';
import { DataSource } from 'typeorm';
import { startDatabase } from './support/database';
import { startFakeCodeforces } from './support/fake-codeforces';
import { startStub } from './support/stub-server';

const PASSWORD = 'Str0ng!Passw0rd';

/** Deterministic stand-in for the embedding model: one dimension per keyword. */
const VOCABULARY = ['binary', 'search', 'segment', 'tree', 'graph', 'knapsack'];
const fakeEmbedder = {
  embed: (texts: string[]) =>
    Promise.resolve(
      texts.map((text) =>
        VOCABULARY.map((word) => text.toLowerCase().split(word).length - 1),
      ),
    ),
};

describe('API (e2e)', () => {
  let app: INestApplication;
  let db: DataSource;
  let database: Awaited<ReturnType<typeof startDatabase>>;
  let codeforces: Awaited<ReturnType<typeof startFakeCodeforces>>;
  let groq: Awaited<ReturnType<typeof startStub>>;
  let llmReply: { status?: number; body: unknown };

  const say = (content: string) =>
    (llmReply = { body: { choices: [{ message: { content } }] } });
  const http = () => request(app.getHttpServer());

  /** Registers a user, signs in, and returns their id and session cookie. */
  async function signUp(
    name: string,
    cf: (typeof codeforces.state.users)[string],
  ) {
    codeforces.state.users[name] = cf;
    await http()
      .post('/auth/register')
      .send({
        username: name,
        email: `${name}@example.com`,
        codeforcesHandle: name,
        password: PASSWORD,
      })
      .expect(201);
    const login = await http()
      .post('/auth/login')
      .send({ username: name, password: PASSWORD })
      .expect(200);
    const [{ id }] = await db.query(
      'SELECT id FROM "AuthUser" WHERE username = $1',
      [name],
    );
    return { id, cookie: login.headers['set-cookie'][0].split(';')[0] };
  }
  const get = (path: string, cookie: string) =>
    http().get(path).set('Cookie', cookie);
  const post = (path: string, cookie: string, body = {}) =>
    http().post(path).set('Cookie', cookie).send(body);
  const sync = (cookie: string) => post('/progress/sync-codeforces', cookie);

  beforeAll(async () => {
    [database, codeforces, groq] = await Promise.all([
      startDatabase(),
      startFakeCodeforces(),
      startStub(() => llmReply),
    ]);
    Object.assign(process.env, {
      JWT_SECRET: 'e2e-secret-that-is-longer-than-32-characters',
      BACKGROUND_JOBS: 'off',
      CODEFORCES_API_URL: codeforces.url,
      CODEFORCES_MIN_INTERVAL_MS: '1',
      GROQ_BASE_URL: groq.url,
      GROQ_API_KEY: 'test',
    });

    // Loaded only now, because AppModule reads the environment when imported
    const { AppModule } = await import('../src/app.module');
    const { Embedder } = await import('../src/rag/embedder');
    const { RoadmapService } = await import('../src/roadmap/roadmap.service');
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(Embedder)
      .useValue(fakeEmbedder)
      .compile();
    module.useLogger(false);
    app = module.createNestApplication();
    app.use(cookieParser());
    await app.init();
    db = app.get(DataSource);

    await app.get(RoadmapService).seedFromRoadmap([
      {
        name: 'Level 1',
        topics: [
          {
            name: 'Binary Search',
            description: 'Halving the search space',
            problems: [
              {
                title: 'A',
                link: 'https://codeforces.com/problemset/problem/1/A',
              },
              {
                title: 'B',
                link: 'https://codeforces.com/contest/1/problem/B',
              },
              {
                title: 'Elsewhere',
                link: 'https://example.com/not-codeforces',
              },
            ],
            resources: [
              {
                title: 'Binary search guide',
                link: 'https://www.youtube.com/watch?v=1',
              },
            ],
          },
          {
            name: 'Segment Tree',
            description: 'Range queries',
            problems: [
              {
                title: 'C',
                link: 'https://codeforces.com/problemset/problem/2/C1',
              },
            ],
            resources: [
              {
                title: 'Segment tree guide',
                link: 'https://www.youtube.com/watch?v=2',
              },
            ],
          },
        ],
      },
    ]);
  });

  afterAll(async () => {
    await app?.close();
    await Promise.all([database?.stop(), codeforces?.stop(), groq?.stop()]);
  });

  describe('auth', () => {
    it('never exposes password hashes, and requires a login to view users', async () => {
      const { id, cookie } = await signUp('alice', {
        rating: 1400,
        submissions: [],
      });

      await http().get(`/auth/${id}`).expect(401);
      const { body } = await get(`/auth/${id}`, cookie).expect(200);
      expect(body).toEqual({
        id,
        username: 'alice',
        codeforcesHandle: 'alice',
        rating: 1400,
        level: 1,
        xp: 0,
      });
      await get('/auth/999999', cookie).expect(404);
    });

    it('rejects a token signed with the old hardcoded key', async () => {
      const { JwtService } = await import('@nestjs/jwt');
      const forged = new JwtService({ secret: 'secretKey' }).sign({
        userId: 1,
      });
      await get('/roadmap', `token=${forged}`).expect(401);
    });

    it('rejects wrong passwords, duplicate names and unknown handles', async () => {
      await signUp('dup', { submissions: [] });
      await http()
        .post('/auth/login')
        .send({ username: 'dup', password: 'Wr0ng!Password' })
        .expect(404);
      const user = {
        username: 'dup',
        email: 'x@example.com',
        password: PASSWORD,
      };
      await http()
        .post('/auth/register')
        .send({ ...user, codeforcesHandle: 'dup' })
        .expect(409)
        .expect(({ body }) =>
          expect(body.message).toBe('Username or email already taken'),
        );
      await http()
        .post('/auth/register')
        .send({ ...user, username: 'new', codeforcesHandle: 'ghost' })
        .expect(400);
    });

    it.each([
      ['get', '/roadmap'],
      ['get', '/progress/summary'],
      ['post', '/progress/sync-codeforces'],
      ['get', '/recommendation'],
      ['get', '/leaderboard'],
      ['post', '/coach/chat'],
    ] as const)('%s %s requires a login', (method, path) =>
      http()[method](path).expect(401),
    );
  });

  describe('Codeforces sync', () => {
    it('awards problems, XP, topics and streak, exactly once', async () => {
      const { cookie } = await signUp('sync1', {
        rating: 1200,
        submissions: [
          { id: 10, contestId: 1, index: 'A', verdict: 'OK', daysAgo: 1 },
          { id: 11, contestId: 1, index: 'B', verdict: 'WRONG_ANSWER' },
        ],
      });
      const first = await sync(cookie).expect(201);
      expect(first.body).toMatchObject({ success: true, updatedProblems: 1 });
      const before = await get('/progress/summary', cookie);
      expect(before.body).toMatchObject({
        xp: 100,
        level: 2,
        nextLevelXp: 300,
        problemsSolved: 1,
        topicsCompleted: 0,
        studyStreak: 1,
      });

      // Solving the topic's last Codeforces problem completes the topic
      codeforces.state.users.sync1.submissions.push({
        id: 12,
        contestId: 1,
        index: 'B',
        verdict: 'OK',
      });
      expect((await sync(cookie)).body.updatedProblems).toBe(1);
      expect((await sync(cookie)).body.updatedProblems).toBe(0);

      const after = await get('/progress/summary', cookie);
      expect(after.body).toMatchObject({
        xp: 200,
        problemsSolved: 2,
        topicsCompleted: 1,
        studyStreak: 2,
      });
      const roadmap = await get('/roadmap', cookie).expect(200);
      expect(roadmap.body[0].topics.map((t) => t.isCompleted)).toEqual([
        true,
        false,
      ]);
    });

    it('reads the whole history once, then only what is new', async () => {
      const submissions = Array.from({ length: 2500 }, (_, i) => ({
        id: i + 1,
        contestId: 500,
        index: 'A',
        verdict: 'WRONG_ANSWER',
      }));
      const { id, cookie } = await signUp('heavy', { submissions });
      const pages = () =>
        codeforces.requests.filter(
          (r) => r.path === '/user.status' && r.query.get('handle') === 'heavy',
        );

      await sync(cookie).expect(201);
      expect(pages()).toHaveLength(1);
      submissions.push({ id: 3000, contestId: 1, index: 'A', verdict: 'OK' });
      await sync(cookie).expect(201);
      expect(pages()).toHaveLength(2);
      expect(pages()[1].query.get('count')).toBe('100');

      const [{ count }] = await db.query(
        'SELECT COUNT(*)::int AS count FROM user_submission WHERE "userId" = $1',
        [id],
      );
      expect(count).toBe(2501);
    });

    it('runs simultaneous requests as one sync', async () => {
      const { cookie } = await signUp('twice', {
        submissions: [{ id: 1, contestId: 1, index: 'A', verdict: 'OK' }],
      });
      await Promise.all([sync(cookie), sync(cookie), sync(cookie)]);
      const { body } = await get('/progress/summary', cookie);
      expect(body).toMatchObject({ xp: 100, problemsSolved: 1 });
    });

    it('repairs progress recorded before topics and dates were tracked properly', async () => {
      const { id, cookie } = await signUp('legacy', {
        submissions: [
          { id: 1, contestId: 2, index: 'C1', verdict: 'OK', daysAgo: 400 },
        ],
      });
      await db.query(
        `INSERT INTO user_completed_problem ("userId", "problemId")
         SELECT $1, id FROM problem WHERE "contestId" = 2`,
        [id],
      );
      expect((await sync(cookie)).body.updatedProblems).toBe(0);
      const { body } = await get('/progress/summary', cookie);
      expect(body).toMatchObject({ topicsCompleted: 1, xp: 0 });
      const [row] = await db.query(
        'SELECT "completedAt" FROM user_completed_problem WHERE "userId" = $1',
        [id],
      );
      expect(row.completedAt).toBeInstanceOf(Date);
    });

    it('reports an outage and changes nothing', async () => {
      const { cookie } = await signUp('outage', {
        submissions: [{ id: 1, contestId: 1, index: 'A', verdict: 'OK' }],
      });
      codeforces.state.down = true;
      try {
        await sync(cookie).expect(502);
      } finally {
        codeforces.state.down = false;
      }
      expect((await sync(cookie)).body.updatedProblems).toBe(1);
    });
  });

  describe('recommendations', () => {
    const problem = (
      contestId: number,
      rating: number | undefined,
      tags: string[],
    ) => ({
      contestId,
      index: 'A',
      name: `Problem ${contestId}`,
      rating,
      tags,
    });

    beforeAll(async () => {
      const { RecommendationService } = await import(
        '../src/recommendation/recommendation.service'
      );
      const service = app.get(RecommendationService);
      codeforces.state.problems = [
        problem(100, 1200, ['dp']),
        problem(101, 1200, ['greedy']),
        problem(102, 1200, ['graphs']),
        problem(103, 1400, ['dp']),
        problem(104, 1200, ['*special', 'dp']),
        problem(105, undefined, ['dp']),
        problem(106, 9999, ['dp']),
      ];
      expect(await service.syncProblems()).toBe(7);
      // A second sync updates in place
      codeforces.state.problems[6] = problem(106, 2000, ['dp']);
      await service.syncProblems();
    });

    it('updates the catalogue without duplicating it', async () => {
      const rows = await db.query(
        'SELECT "contestId", rating FROM codeforces_problem ORDER BY "contestId"',
      );
      expect(rows).toHaveLength(7);
      expect(rows[6]).toEqual({ contestId: 106, rating: 2000 });
    });

    it('puts the weakest topic first and skips solved problems', async () => {
      const wrong = (id: number, contestId: number) => ({
        id,
        contestId,
        index: 'Z',
        verdict: 'WRONG_ANSWER',
        tags: ['dp'],
      });
      const solved = (id: number, contestId: number, index = 'Z') => ({
        id,
        contestId,
        index,
        verdict: 'OK',
        tags: ['greedy'],
      });
      const { cookie } = await signUp('weakdp', {
        rating: 1200,
        submissions: [
          wrong(1, 900),
          wrong(2, 901),
          wrong(3, 902),
          solved(4, 903),
          solved(5, 904),
          solved(6, 905),
          solved(7, 102, 'A'),
          { ...wrong(8, 906), verdict: 'COMPILATION_ERROR' },
        ],
      });
      await sync(cookie).expect(201);

      const { body } = await get('/recommendation?limit=10', cookie).expect(
        200,
      );
      expect(body.problems.map((p) => p.name)).toEqual([
        '100-A: Problem 100',
        '101-A: Problem 101',
      ]);
      expect(body.problems[0].focusTags).toEqual(['dp']);
      expect(body.weakAreas).toMatchObject([
        { tag: 'dp', attempted: 3, solved: 0 },
      ]);

      const harder = await get('/recommendation?mode=challenge', cookie);
      expect(harder.body.problems.map((p) => p.rating)).toEqual([1400]);
    });

    it('still works for a user with no history, and validates input', async () => {
      const { cookie } = await signUp('newbie', {
        rating: 1200,
        submissions: [],
      });
      const { body } = await get('/recommendation', cookie).expect(200);
      expect(body.weakAreas).toEqual([]);
      expect(body.problems).toHaveLength(3);
      await get('/recommendation?mode=easy', cookie).expect(400);
      await get('/recommendation?limit=abc', cookie).expect(400);
    });
  });

  it('ranks the leaderboard by XP earned in the chosen period', async () => {
    const old = await signUp('veteran', {
      submissions: [
        { id: 1, contestId: 1, index: 'A', verdict: 'OK', daysAgo: 400 },
        { id: 2, contestId: 1, index: 'B', verdict: 'OK', daysAgo: 400 },
        { id: 3, contestId: 2, index: 'C1', verdict: 'OK', daysAgo: 400 },
      ],
    });
    const recent = await signUp('sprinter', {
      submissions: [{ id: 1, contestId: 1, index: 'A', verdict: 'OK' }],
    });
    await sync(old.cookie);
    await sync(recent.cookie);

    const board = async (timeframe: string) =>
      (await get(`/leaderboard?timeframe=${timeframe}`, old.cookie).expect(200))
        .body;
    const allTime = await board('all-time');
    expect(allTime.users[0]).toMatchObject({
      name: 'veteran',
      rank: 1,
      xp: 300,
      topicsCompleted: 2,
    });
    expect(allTime.currentUser).toMatchObject({ name: 'veteran', rank: 1 });
    expect(allTime.totals.users).toBe(allTime.users.length);
    expect(JSON.stringify(allTime)).not.toMatch(/password|salt|@example\.com/);

    const weekly = await board('weekly');
    expect(weekly.users[0].weeklyXp).toBe(100);
    expect(weekly.currentUser.weeklyXp).toBe(0);
    expect(weekly.currentUser.rank).toBeGreaterThan(1);
    await get('/leaderboard?timeframe=daily', old.cookie).expect(400);
  });

  describe('assistant', () => {
    let cookie: string;

    beforeAll(async () => {
      const { IngestionService } = await import('../src/rag/ingestion.service');
      const report = await app.get(IngestionService).ingestAll();
      expect(report).toMatchObject({ resources: 2, fullText: 0, chunks: 2 });
      ({ cookie } = await signUp('chatter', { rating: 1500, submissions: [] }));
    });

    it('gives the model the relevant source and returns only what it cites', async () => {
      say('Halve the range each step [1]. Invented claim [9].');
      const { body } = await post('/coach/chat', cookie, {
        message: 'How does binary search work?',
      }).expect(200);
      expect(body).toEqual({
        response: 'Halve the range each step [1]. Invented claim .',
        sources: [
          {
            id: 1,
            title: 'Binary search guide',
            url: 'https://www.youtube.com/watch?v=1',
            topic: 'Binary Search',
          },
        ],
      });
      const [system] = groq.requests.at(-1)!.body.messages;
      expect(system.content).toContain(
        '<source id="1" title="Binary search guide">',
      );
      expect(system.content).toContain('Codeforces rating: 1500');
    });

    it('remembers the conversation, but keeps users apart', async () => {
      say('Sure.');
      await post('/coach/chat', cookie, { message: 'And a second question' });
      const contents = groq.requests
        .at(-1)!
        .body.messages.map((m) => m.content);
      expect(contents).toContain('How does binary search work?');

      const other = await signUp('stranger', { submissions: [] });
      await post('/coach/chat', other.cookie, { message: 'Hello' });
      expect(groq.requests.at(-1)!.body.messages).toHaveLength(2);
    });

    it('returns no sources when nothing relevant is found', async () => {
      say('Answering from general knowledge [1].');
      const { body } = await post('/coach/chat', cookie, {
        message: 'Weather?',
      });
      expect(body.sources).toEqual([]);
      expect(body.response).not.toContain('[1]');
    });

    it('gives advice, rejects bad messages and reports model failures', async () => {
      say('Practise graphs.');
      await post('/coach/advice', cookie).expect(200);
      await post('/coach/chat', cookie, { message: '  ' }).expect(400);
      await post('/coach/chat', cookie, { message: 'x'.repeat(2001) }).expect(
        400,
      );
      llmReply = { status: 500, body: { error: { message: 'boom' } } };
      await post('/coach/chat', cookie, { message: 'Hi' }).expect(503);
      llmReply = { status: 429, body: {} };
      const busy = await post('/coach/chat', cookie, { message: 'Hi' });
      expect(busy.body.message).toContain('busy');
    });
  });
});
