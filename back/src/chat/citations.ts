const CODE = /(```[\s\S]*?(?:```|$)|`[^`\n]*`)/;
const SPELLED_OUT = /[([]sources?:? (\d+(?:\s*,\s*\d+)*)[)\]]/gi;
const CITATION =
  /(?<!\w)\[(\d+(?:\s*,\s*\d+)*)\](?:\(https?:[^)\s]*\))?|【(\d+)[^】]*】/g;

/**
 * Normalises the citation styles models use ([1], [1, 2], 【1†source】) to
 * [n], and removes numbers that match no source. Array indexing is left alone:
 * anything inside code, and brackets attached to a name such as dp[1].
 */
export function resolveCitations(
  answer: string,
  sourceCount: number,
): { text: string; cited: number[] } {
  const cited = new Set<number>();

  const resolve = (prose: string) =>
    prose
      .replace(SPELLED_OUT, '[$1]')
      .replace(CITATION, (_, plain?: string, fancy?: string) => {
        const valid = (plain ?? fancy)!
          .split(',')
          .map(Number)
          .filter((n) => n >= 1 && n <= sourceCount);
        valid.forEach((n) => cited.add(n));
        return valid.map((n) => `[${n}]`).join('');
      });

  const text = answer
    .split(CODE)
    .map((part, i) => (i % 2 ? part : resolve(part)))
    .join('')
    .trim();
  return { text, cited: [...cited].sort((a, b) => a - b) };
}
