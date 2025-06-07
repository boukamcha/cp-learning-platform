

export function extractContestIdAndIndex(url: string): { contestId: number, index: string  } {
  const match = url.match(/\/problemset\/problem\/(\d+)\/([A-Z]\d*)|\/contest\/(\d+)\/problem\/([A-Z]\d*)/);

  if (match?.[1] && match?.[2]) return { contestId: +match[1], index: match[2] };
  if (match?.[3] && match?.[4]) return { contestId: +match[3], index: match[4] };

  return { contestId:0, index:"A" };
}