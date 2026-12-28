import { cosineSimilarity, RetrievalService } from './retrieval.service';
import { chunkText, htmlToText } from './text';

describe('htmlToText', () => {
  it('keeps the article and drops menus, scripts and styling', () => {
    const body = 'Binary search halves the range. '.repeat(20);
    const text = htmlToText(`
      <body><nav>Home</nav><script>alert(1)</script><div>Unrelated teaser</div>
      <article><h1>Binary search</h1><p>${body}</p><pre>int lo = 0;</pre></article>
      <footer>Copyright</footer></body>`);
    expect(text.split('\n')[0]).toBe('Binary search');
    expect(text).toContain('int lo = 0;');
    expect(text).not.toMatch(/Home|alert|Copyright|teaser/);
  });

  it('falls back to the body when there is no substantial article', () => {
    expect(htmlToText('<main></main><p>First</p><p>Second   line</p>')).toBe(
      'First\nSecond line',
    );
  });
});

describe('chunkText', () => {
  const words = (n: number, prefix = 'w') =>
    Array.from({ length: n }, (_, i) => `${prefix}${i}`).join(' ');

  it('covers every word, within the limit, with overlap', () => {
    const chunks = chunkText(words(400), 100, 20).map((c) => c.split(' '));
    expect(Math.max(...chunks.map((c) => c.length))).toBeLessThanOrEqual(100);
    expect(new Set(chunks.flat()).size).toBe(400);
    expect(chunks[1].slice(0, 20)).toEqual(chunks[0].slice(-20));
  });

  it('breaks between paragraphs when it can', () => {
    const [first] = chunkText(`${words(60, 'a')}\n${words(60, 'b')}`, 100, 0);
    expect(first).toBe(words(60, 'a'));
  });

  it('handles short and empty text', () => {
    expect(chunkText('one two')).toEqual(['one two']);
    expect(chunkText(' \n ')).toEqual([]);
  });

  it('rejects an overlap that would never advance', () => {
    expect(() => chunkText('a', 10, 10)).toThrow();
  });
});

describe('cosineSimilarity', () => {
  it('compares direction, not length', () => {
    expect(cosineSimilarity([1, 1], [3, 3])).toBeCloseTo(1);
    expect(cosineSimilarity([1, 0], [0, 1])).toBe(0);
    expect(cosineSimilarity([0, 0], [1, 1])).toBe(0);
  });
});

describe('RetrievalService', () => {
  const chunk = (resourceId: number, text: string, embedding: number[]) => ({
    resourceId,
    text,
    embedding,
    resource: { title: `R${resourceId}`, link: '', topic: { name: 'T' } },
  });

  it('returns the best passage of each relevant resource, and caches the index', async () => {
    let version = '1';
    const find = jest
      .fn()
      .mockResolvedValue([
        chunk(1, 'close', [0.8, 0.6]),
        chunk(1, 'closest', [1, 0]),
        chunk(2, 'related', [0.7, 0.7]),
        chunk(3, 'unrelated', [0, 1]),
      ]);
    const query = {
      select: () => query,
      getRawOne: () => Promise.resolve({ version }),
    };
    const service = new RetrievalService(
      { find, createQueryBuilder: () => query } as any,
      { embed: () => Promise.resolve([[1, 0]]) } as any,
    );

    const results = await service.search('q');
    expect(results.map((r) => r.text)).toEqual(['closest', 'related']);
    expect(await service.search('q', 1)).toHaveLength(1);
    expect(find).toHaveBeenCalledTimes(1);
    version = '2';
    await service.search('q');
    expect(find).toHaveBeenCalledTimes(2);
  });
});
