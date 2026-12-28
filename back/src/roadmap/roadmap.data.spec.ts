import { readFileSync } from 'fs';
import { join } from 'path';
import { extractContestIdAndIndex } from '../utils/codeforces';

const roadmap = JSON.parse(
  readFileSync(join(__dirname, 'roadmap.json'), 'utf8'),
);
const topics = roadmap.flatMap((level) => level.topics);

describe('roadmap.json', () => {
  it('links every problem to Codeforces, so that it can be synced', () => {
    const broken = topics
      .flatMap((t) => t.problems)
      .filter(
        (p) =>
          !p.title || extractContestIdAndIndex(p.link ?? '').contestId === 0,
      );
    expect(broken).toEqual([]);
  });

  it('gives every resource a title and a valid link', () => {
    const broken = topics
      .flatMap((t) => t.resources)
      .filter((r) => !r.title || !URL.canParse(r.link));
    expect(broken).toEqual([]);
  });
});
