import * as cheerio from 'cheerio';

const NOISE =
  'script, style, noscript, template, svg, iframe, form, button, nav, header, footer, aside, ' +
  '[role=navigation], [aria-hidden=true], .sidebar, .comments, .advertisement, .cookie';
const MAIN = ['article', 'main', '.ttypography', '#content', '.content'];
const BLOCKS =
  'p, li, h1, h2, h3, h4, h5, h6, pre, blockquote, tr, div, section, br';
const MIN_MAIN_LENGTH = 500;

/** Readable text of a page, one paragraph per line, without menus and scripts. */
export function htmlToText(html: string): string {
  const $ = cheerio.load(html);
  $(NOISE).remove();
  $(BLOCKS).after('\n');

  const toText = (selector: string) =>
    normalize(
      $(selector)
        .toArray()
        .map((el) => $(el).text())
        .sort((a, b) => b.length - a.length)[0] ?? '',
    );
  for (const selector of MAIN) {
    const text = toText(selector);
    if (text.length >= MIN_MAIN_LENGTH) return text;
  }
  return toText('body');
}

function normalize(text: string): string {
  return text
    .replace(/\u0000/g, '')
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n');
}

/**
 * Splits text into passages of at most `maxWords`, preferring paragraph
 * boundaries. Neighbours share `overlapWords` so that an explanation cut in
 * two is still found.
 */
export function chunkText(
  text: string,
  maxWords = 150,
  overlapWords = 30,
): string[] {
  if (overlapWords >= maxWords) {
    throw new Error('overlapWords must be smaller than maxWords');
  }
  const chunks: string[] = [];
  let current: string[] = [];
  let hasNewWords = false;

  const flush = () => {
    if (!hasNewWords) return;
    chunks.push(current.join(' '));
    current = overlapWords ? current.slice(-overlapWords) : [];
    hasNewWords = false;
  };

  for (const paragraph of text.split('\n')) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    const fitsAlone = words.length <= maxWords - overlapWords;
    if (fitsAlone && current.length + words.length > maxWords) flush();
    for (const word of words) {
      if (current.length >= maxWords) flush();
      current.push(word);
      hasNewWords = true;
    }
  }
  flush();
  return chunks;
}
