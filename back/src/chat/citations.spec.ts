import { resolveCitations } from './citations';

describe('resolveCitations', () => {
  it.each([
    ['plain', 'Use a heap [2].', 'Use a heap [2].', [2]],
    ['after punctuation', 'Use a heap.[1]', 'Use a heap.[1]', [1]],
    ['at the start', '[1] says so', '[1] says so', [1]],
    ['adjacent', 'Both [1][2]', 'Both [1][2]', [1, 2]],
    ['grouped', 'Both [1, 2]', 'Both [1][2]', [1, 2]],
    ['other style', 'A heap【1†L3】.', 'A heap[1].', [1]],
    ['linked', 'See [1](https://invented.example).', 'See [1].', [1]],
    ['spelled out', 'A heap (Source 1).', 'A heap [1].', [1]],
    ['invented number', 'Trust me [7]', 'Trust me', []],
    ['array index', 'Set dp[1] to 0', 'Set dp[1] to 0', []],
    [
      'code',
      'Try `x = [1]` or ```\n[2]\n```',
      'Try `x = [1]` or ```\n[2]\n```',
      [],
    ],
  ])('%s', (_, answer, text, cited) =>
    expect(resolveCitations(answer, 3)).toEqual({ text, cited }),
  );
});
