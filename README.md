# CP Learning Platform

A competitive programming tutor: a structured roadmap that follows your
Codeforces progress, recommends problems for your weak topics, and answers
questions with links to its sources.

```mermaid
flowchart LR
  UI[Next.js] --> API[NestJS API]
  API --> DB[(PostgreSQL)]
  API --> CF[Codeforces client<br/>queue, retries, cache]
  CF --> CFAPI[Codeforces API]
  API --> R[Retrieval<br/>MiniLM embeddings]
  R --> DB
  API --> LLM[Groq LLM]
```

## How it works

**Codeforces sync** (`back/src/progress`, `back/src/codeforces`). The first sync
imports a user's history; later ones stop at the last submission already
imported. Submissions, XP, finished topics and the cursor are saved in one
transaction, so a failed sync can simply be repeated. All calls share a queue
that respects the API's limit of one request every two seconds. The full problem
catalogue is refreshed daily.

**Recommendations** (`back/src/recommendation/scoring.ts`). Each topic gets a
mastery score from the problems attempted: unsolved counts 0, solved counts less
for each failed try, and results lose half their weight every 90 days. Unsolved
problems near the user's rating are ranked 70% by weakness in their topics and
30% by how well their rating fits.

**Assistant** (`back/src/rag`, `back/src/chat`). Roadmap resources are
downloaded, cleaned, split into 150-word passages and embedded locally. The best
passages are given to the language model, and only sources it really cites are
returned. Videos, and pages that block downloads, are indexed by title only.
Search is exact over an in-memory index, which is enough at this size (about
1,700 passages, 9 ms per question).

## Run it

Needs Node 22 and PostgreSQL.

```bash
cd back
cp .env.example .env        # then fill it in
npm install
npm run seed:roadmap        # load the roadmap
npm run ingest:resources    # build the assistant's index, about 2 minutes
npm run start:dev           # http://localhost:3000

cd ../front
npm install
npm run dev -- -p 3001      # http://localhost:3001
```

Or with Docker, after putting `JWT_SECRET` and `GROQ_API_KEY` in `.env` at the
root:

```bash
docker compose up --build -d
docker compose exec back node dist/roadmap/roadmap.seed
docker compose exec back node dist/rag/ingest
```

## Test it

```bash
cd back
npm test                    # unit tests
npm run test:e2e            # whole API, on an embedded PostgreSQL
npm run eval:retrieval      # retrieval quality, needs an ingested database
```

Tests never touch your database or call Codeforces and Groq.

Retrieval on 50 hand-written questions, where a result is correct if it belongs
to a roadmap topic that answers the question:

| hit@1 | hit@3 | hit@5 | MRR@5 |
| ----- | ----- | ----- | ----- |
| 70%   | 86%   | 88%   | 0.78  |
